function queryParams(u) {
  const params = {};
  for (const [key, value] of u.searchParams.entries()) {
    if (key === 'recovery' || key === 'resume' || key === 'coupon' || key === 'offer') params[key] = value;
  }
  return params;
}

function parseDeepLink(url) {
  try {
    const u = new URL(url);
    const isAppScheme = u.protocol === 'qvanto:';
    const host = (u.host || '').toLowerCase();
    const rawParts = (u.pathname || '').split('/').filter(Boolean);
    const target = isAppScheme ? host : (rawParts[0] || '').toLowerCase();
    const id = isAppScheme ? (rawParts[0] || '') : (rawParts[1] || '');
    const query = queryParams(u);
    if (target === 'product') return { screen: 'Product', params: { id, ...query } };
    if (target === 'order') return { screen: 'Order', params: { id, ...query } };
    if (target === 'category') return { screen: 'Category', params: { slug: id, ...query } };
    if (target === 'cart') return { screen: 'Cart', params: { ...query } };
    if (target === 'offers') return { screen: 'Offers', params: { ...query } };
    if (target === 'account') {
      const sub = id.toLowerCase();
      if (sub === 'offers') return { screen: 'Offers', params: { ...query } };
      if (id) return { screen: 'Order', params: { id, ...query } };
      return { screen: 'Offers', params: { ...query } };
    }
    return { screen: 'Home', params: {} };
  } catch { return { screen: 'Home', params: {} }; }
}

function routeFromNotification(data) {
  if (!data) return 'qvanto://';
  if (data.type === 'order' && data.orderId) return 'qvanto://order/' + data.orderId;
  if (data.type === 'product' && data.productId) return 'qvanto://product/' + data.productId;
  if (data.type === 'offers') return 'qvanto://offers';
  const type = String(data.type || '').toLowerCase();
  if (type === 'recovery' || type === 'cart_recovery' || type === 'cart') {
    const target = String(data.target || data.screen || '').toUpperCase();
    if (target === 'ORDER_PAYMENT' && data.orderId) return 'qvanto://order/' + data.orderId + '?resume=1';
    if (target === 'ACCOUNT_OFFERS' || target === 'OFFERS') return 'qvanto://offers';
    if (target === 'CART' || type === 'cart_recovery' || type === 'cart') return 'qvanto://cart?recovery=1';
  }
  return 'qvanto://';
}

module.exports = { parseDeepLink, routeFromNotification };
