const cf = require('./_cashfree');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const id = String((req.body || {}).order_id || '');
  if (!cf.ready() || !/^[\w-]{3,45}$/.test(id)) return res.status(400).json({ verified: false });
  try {
    const r = await cf.call('/orders/' + id);
    const o = await r.json();
    const verified = r.ok && o.order_status === 'PAID';
    res.status(verified ? 200 : 400).json({ verified });
  } catch {
    res.status(502).json({ verified: false });
  }
};
