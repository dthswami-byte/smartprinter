const live = process.env.CASHFREE_ENV === 'production';
module.exports = {
  mode: live ? 'production' : 'sandbox',
  ready: () => process.env.CASHFREE_APP_ID && process.env.CASHFREE_SECRET_KEY,
  call: (path, options = {}) => fetch((live ? 'https://api.cashfree.com/pg' : 'https://sandbox.cashfree.com/pg') + path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'x-api-version': '2025-01-01',
      'x-client-id': process.env.CASHFREE_APP_ID,
      'x-client-secret': process.env.CASHFREE_SECRET_KEY,
    },
  }),
};
