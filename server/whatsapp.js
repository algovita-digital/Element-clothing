export const OWNER = '917559979713';
export const message = o => [
  'Hi Element, I want to order:', `Product: ${o.title}`, `SKU: ${o.sku}`, `Size: ${o.size}`,
  `Colour: ${o.color}`, `Quantity: ${o.quantity}`, `Price: ₹${o.price} each (total ₹${o.price*o.quantity})`,
  o.note && `Note: ${o.note}`, `Image: ${o.image}`].filter(Boolean).join('\n');
export const link = o => `https://wa.me/${OWNER}?text=${encodeURIComponent(message(o))}`;
// Meta Cloud API: no-op unless configured
export async function sendMedia(o) {
  const { WHATSAPP_TOKEN:t, WHATSAPP_PHONE_ID:id, WHATSAPP_API_VERSION:v } = process.env;
  if (!t || !id || !v) return;
  const r = await fetch(`https://graph.facebook.com/${v}/${id}/messages`, { method:'POST',
    headers:{Authorization:`Bearer ${t}`,'Content-Type':'application/json'},
    body:JSON.stringify({messaging_product:'whatsapp',to:OWNER,type:'image',image:{link:o.image,caption:message(o)}})});
  if (!r.ok) console.error('WhatsApp API', await r.text());
}
