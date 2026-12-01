// Private backend module: never export a client-callable payment-fulfillment method.
import wixData from 'wix-data';
import wixPayBackend from 'wix-pay-backend';
import { currentMember } from 'wix-members-backend';
import { secrets } from 'wix-secrets-backend.v2';
import { elevate } from 'wix-auth';
import { fetch } from 'wix-fetch';
import { createHmac } from 'crypto';
import { CATALOG } from 'backend/ncm-catalog';

const COLLECTION = 'NcmOrders';
const DATA = { suppressAuth: true, consistentRead: true };
const elevatedGetSecretValue = elevate(secrets.getSecretValue);
// Secrets v2 returns GetSecretValueResponse, not the secret string itself.
/** @param {string} name */
async function readSecret(name) {
  const response = await elevatedGetSecretValue(name);
  const value = response && response.value;
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error('Missing or empty Wix secret: ' + name + '.');
  }
  return value;
}
const sign = (secret, body) => createHmac('sha256', secret).update(body).digest('hex');
async function member() {
  const m = await currentMember.getMember();
  if (!m || !m._id) throw new Error('Sign in to your Wix member account first.');
  return m._id;
}
async function signedPost(path, data) {
  const [secret, base] = await Promise.all([readSecret('NCA_SECRET'), readSecret('NCA_SERVER_HTTP')]);
  if (!/^https:\/\//.test(base)) throw new Error('NCA_SERVER_HTTP must be your HTTPS game server URL.');
  const body = JSON.stringify(data);
  const res = await fetch(base.replace(/\/$/, '') + path, {
    method: 'post', headers: { 'Content-Type': 'application/json', 'x-signature': sign(secret, body) }, body
  });
  const result = await res.json();
  if (!res.ok || !result.ok) throw new Error(result.error || 'Game server delivery failed; retry later.');
  return result;
}
async function bind(memberId, gameToken) {
  if (!/^[a-f0-9]{16,64}$/i.test(String(gameToken || ''))) throw new Error('Sign in to Multiplayer in the game before purchasing.');
  return signedPost('/wix/link', { memberId, token: gameToken, ts: Date.now() });
}
export async function memberSession() {
  try { const m = await currentMember.getMember(); return { loggedIn: !!(m && m._id) }; }
  catch (e) { return { loggedIn: false }; }
}
export async function identity(gameToken) {
  const id = await member();
  await bind(id, gameToken);
  const secret = await readSecret('NCA_SECRET'), ts = Date.now();
  return { id, ts, sig: sign(secret, id + '|' + ts) };
}
export async function createOrder(sku, gameToken) {
  const product = Object.prototype.hasOwnProperty.call(CATALOG, sku) && CATALOG[sku];
  if (!product) throw new Error('Unknown shop item.');
  const memberId = await member();
  const linked = await bind(memberId, gameToken);
  const recent = await wixData.query(COLLECTION).eq('memberId', memberId).ge('_createdDate', new Date(Date.now() - 60000)).count(DATA);
  if (recent >= 8) throw new Error('Please wait a minute before opening another checkout.');
  // PaymentInfo comes entirely from this backend-owned catalog.
  const payment = await wixPayBackend.createPayment({
    items: [{ name: 'Neon Codex Massive — ' + product.name, price: product.price, quantity: 1 }],
    amount: product.price, currency: product.currency
  });
  await wixData.insert(COLLECTION, {
    _id: payment.id, memberId, playerId: linked.playerId, sku, amount: product.price,
    currency: product.currency, stars: product.stars || 0,
    status: 'Created', paid: false, delivered: false, attempts: 0
  }, { suppressAuth: true });
  return { paymentId: payment.id, sku, name: product.name, amount: product.price, currency: product.currency };
}
export async function orderStatus(paymentId) {
  const memberId = await member();
  const row = await wixData.get(COLLECTION, String(paymentId || ''), DATA);
  if (!row || row.memberId !== memberId) throw new Error('Order not found.');
  // A member may retry delivery of an already server-confirmed payment; no way to mark it paid here.
  if (row.paid && !row.delivered) await deliver(row);
  const latest = await wixData.get(COLLECTION, row._id, DATA);
  return { paymentId: row._id, status: latest.status, paid: !!latest.paid, delivered: !!latest.delivered };
}
async function deliver(row) {
  if (!row.paid || row.delivered) return;
  const product = CATALOG[row.sku];
  if (!product) throw new Error('Order SKU is no longer in catalog.');
  try {
    await signedPost('/wix/credit', { memberId: row.memberId, orderId: row._id, sku: row.sku, ...(product.stars ? { stars: product.stars } : {}) });
    row.delivered = true; row.deliveredAt = new Date(); row.lastError = ''; row.status = 'Delivered';
  } catch (e) {
    row.lastError = String(e.message || e).slice(0, 400); row.attempts = (row.attempts || 0) + 1;
    await wixData.update(COLLECTION, row, { suppressAuth: true });
    throw e;
  }
  await wixData.update(COLLECTION, row, { suppressAuth: true });
}
export async function paymentUpdate(event) {
  if (!event || event.status !== 'Successful' || !event.payment || !event.payment.id) return;
  // Ignore payments created by other games/site features. A backend event is the only authority for paid=true.
  const row = await wixData.get(COLLECTION, event.payment.id, DATA).catch(() => null);
  if (!row || row.delivered) return;
  if (Math.round(Number(event.payment.amount) * 100) !== Math.round(row.amount * 100) || event.payment.currency !== row.currency) {
    throw new Error('NCM payment amount/currency mismatch: ' + event.payment.id);
  }
  row.paid = true; row.status = 'Successful'; row.transactionId = event.transactionId || ''; row.paidAt = new Date();
  await wixData.update(COLLECTION, row, { suppressAuth: true });
  await deliver(row);
}
export async function retryPaidOrders() {
  // Safe for an optional scheduled backend job or an admin-only web method.
  let page = await wixData.query(COLLECTION).eq('paid', true).eq('delivered', false).limit(100).find(DATA);
  let delivered = 0, failed = 0;
  for (let batches = 0; batches < 10; batches++) {
    for (const row of page.items) { try { await deliver(row); delivered++; } catch (e) { failed++; } }
    if (!page.hasNext()) break;
    page = await page.next();
  }
  return { delivered, failed };
}
