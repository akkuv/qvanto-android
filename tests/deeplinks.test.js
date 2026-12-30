const test = require('node:test');
const assert = require('node:assert');
const { parseDeepLink, routeFromNotification } = require('../src/lib/deeplinks.js');

test('deep link product', () => {
  assert.deepStrictEqual(parseDeepLink('qvanto://product/earbuds'), { screen: 'Product', params: { id: 'earbuds' } });
});
test('deep link order', () => {
  assert.deepStrictEqual(parseDeepLink('qvanto://order/QV-100001'), { screen: 'Order', params: { id: 'QV-100001' } });
});
test('universal link category', () => {
  assert.deepStrictEqual(parseDeepLink('https://qvanto.app/category/electronics'), { screen: 'Category', params: { slug: 'electronics' } });
});
test('universal link product', () => {
  assert.deepStrictEqual(parseDeepLink('https://qvanto.app/product/watch'), { screen: 'Product', params: { id: 'watch' } });
});
test('unknown link falls back home', () => {
  assert.deepStrictEqual(parseDeepLink('qvanto://something/weird'), { screen: 'Home', params: {} });
});
test('invalid url falls back home', () => {
  assert.deepStrictEqual(parseDeepLink('not a url'), { screen: 'Home', params: {} });
});
test('notification route order', () => {
  assert.strictEqual(routeFromNotification({ type: 'order', orderId: 'QV-1' }), 'qvanto://order/QV-1');
});
test('notification route product', () => {
  assert.strictEqual(routeFromNotification({ type: 'product', productId: 'earbuds' }), 'qvanto://product/earbuds');
});
test('notification route fallback', () => {
  assert.strictEqual(routeFromNotification({ type: 'promo' }), 'qvanto://');
});
test('deep link cart', () => {
  assert.deepStrictEqual(parseDeepLink('qvanto://cart'), { screen: 'Cart', params: {} });
});
test('deep link cart recovery flag', () => {
  assert.deepStrictEqual(parseDeepLink('qvanto://cart?recovery=1'), { screen: 'Cart', params: { recovery: '1' } });
});
test('universal link cart', () => {
  assert.deepStrictEqual(parseDeepLink('https://qvanto.app/cart?recovery=1'), { screen: 'Cart', params: { recovery: '1' } });
});
test('deep link order payment resume', () => {
  assert.deepStrictEqual(parseDeepLink('qvanto://order/QV-200001?resume=1'), { screen: 'Order', params: { id: 'QV-200001', resume: '1' } });
});
test('deep link offers scheme', () => {
  assert.deepStrictEqual(parseDeepLink('qvanto://offers'), { screen: 'Offers', params: {} });
});
test('universal link account offers', () => {
  assert.deepStrictEqual(parseDeepLink('https://qvanto.app/account/offers'), { screen: 'Offers', params: {} });
});
test('universal link account order', () => {
  assert.deepStrictEqual(parseDeepLink('https://qvanto.app/account/QV-200001'), { screen: 'Order', params: { id: 'QV-200001' } });
});
test('notification route recovery cart', () => {
  assert.strictEqual(routeFromNotification({ type: 'recovery', target: 'CART' }), 'qvanto://cart?recovery=1');
});
test('notification route recovery order payment', () => {
  assert.strictEqual(routeFromNotification({ type: 'recovery', target: 'ORDER_PAYMENT', orderId: 'QV-9' }), 'qvanto://order/QV-9?resume=1');
});
test('notification route recovery offers', () => {
  assert.strictEqual(routeFromNotification({ type: 'recovery', target: 'ACCOUNT_OFFERS' }), 'qvanto://offers');
});
