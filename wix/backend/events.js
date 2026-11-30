// MERGE with your existing events.js. If this handler already exists, call
// paymentUpdate(event) from it; do not define wixPay_onPaymentUpdate twice.
import { paymentUpdate } from 'backend/ncm-service';
export async function wixPay_onPaymentUpdate(event) {
  await paymentUpdate(event);
}
