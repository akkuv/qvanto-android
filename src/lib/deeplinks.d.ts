export type DeepLink = {
  screen: 'Product' | 'Order' | 'Category' | 'Cart' | 'Offers' | 'Home';
  params: Record<string, string>;
};
export function parseDeepLink(url: string): DeepLink;
export function routeFromNotification(data: Record<string, string> | undefined): string;
