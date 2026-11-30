// Wix page containing the HTML component whose ID is #game.
import wixPayFrontend from 'wix-pay-frontend';
import wixLocationFrontend from 'wix-location-frontend';
import { authentication } from 'wix-members-frontend';
import { getIdentity, getMemberSession, createOrder, getOrderStatus } from 'backend/ncm.web';

$w.onReady(() => {
  let busy = false, focusSent = false;
  const focusSku = wixLocationFrontend.query.sku;
  const reply = data => $w('#game').postMessage({ source: 'wix', ...data });
  async function ensureLogin() {
    if (!(await getMemberSession()).loggedIn) await authentication.promptLogin();
  }
  $w('#game').onMessage(async event => {
    const m = event.data;
    if (!m || m.source !== 'nca') return;
    if (m.type === 'ready') {
      // Initial ready may precede game login. The game retries after welcome.
      if (!m.gameToken) { reply({ type: 'shopReady', linked: false }); return; }
      try {
        if (!(await getMemberSession()).loggedIn) { reply({ type: 'shopReady', linked: false }); return; }
        const id = await getIdentity(m.gameToken);
        reply({ type: 'identity', ...id }); reply({ type: 'shopReady', linked: true });
        if (focusSku && !focusSent) { focusSent = true; reply({ type: 'focusSku', sku: focusSku }); }
      } catch (e) { reply({ type: 'shopReady', linked: false, error: String(e.message || e) }); }
      return;
    }
    if (m.type !== 'buy' || typeof m.requestId !== 'string' || typeof m.sku !== 'string') return;
    if (busy) { reply({ type: 'buyResult', requestId: m.requestId, ok: false, error: 'Finish your current checkout first.' }); return; }
    busy = true;
    try {
      await ensureLogin();
      const id = await getIdentity(m.gameToken); reply({ type: 'identity', ...id });
      const order = await createOrder(m.sku, m.gameToken);
      const displayResult = await wixPayFrontend.startPayment(order.paymentId);
      // Browser payment results only affect UI. They NEVER trigger a credit or an unlock.
      let status = await getOrderStatus(order.paymentId);
      for (let n = 0; !status.delivered && n < 20 && ['Successful', 'Pending'].includes(displayResult.status); n++) {
        await new Promise(resolve => setTimeout(resolve, 1500));
        status = await getOrderStatus(order.paymentId);
      }
      const pending = status.paid || ['Successful', 'Pending'].includes(displayResult.status);
      reply({ type: 'buyResult', requestId: m.requestId, paymentId: order.paymentId,
        ok: status.delivered || pending, pending: !status.delivered && pending, delivered: status.delivered,
        error: pending ? '' : 'Payment was cancelled or was not completed.' });
    } catch (e) { reply({ type: 'buyResult', requestId: m.requestId, ok: false, error: String(e.message || e) }); }
    finally { busy = false; }
  });
});
