const cf = require('./_cashfree');
// Prices in rupees per page. Change them here; the browser is never trusted for amounts.
const RATES = { bw: 2, color: 10 };

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  if (!cf.ready()) return res.status(500).json({ error: 'Cashfree keys are not set' });
  const { pages, copies, type, phone } = req.body || {};
  const ok = (n, max) => Number.isInteger(n) && n >= 1 && n <= max;
  if (!ok(pages, 500) || !ok(copies, 100) || !['bw', 'color'].includes(type) || !/^[6-9]\d{9}$/.test(phone))
    return res.status(400).json({ error: 'Check the order details and mobile number' });

  try {
    const id = 'sp_' + Date.now() + '_' + Math.floor(Math.random() * 1e6);
    const r = await cf.call('/orders', {
      method: 'POST',
      body: JSON.stringify({
        order_id: id,
        order_amount: pages * copies * RATES[type], // rupees
        order_currency: 'INR',
        customer_details: { customer_id: 'c_' + phone, customer_phone: phone },
        order_tags: { pages: String(pages), copies: String(copies), type },
      }),
    });
    const o = await r.json();
    if (!r.ok) return res.status(502).json({ error: 'Cashfree rejected the order' });
    res.status(200).json({ id, amount: o.order_amount, session: o.payment_session_id, mode: cf.mode });
  } catch {
    res.status(502).json({ error: 'Could not reach Cashfree' });
  }
};
