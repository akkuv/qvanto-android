import { Platform } from 'react-native';

export const colors = {
  bg: '#F7F3EC',
  surface: '#FFFFFF',
  surfaceWarm: '#FBF8F3',
  sand: '#EFE7DB',
  sandDark: '#E4D8C8',
  ink: '#17130E',
  inkSoft: '#2B241C',
  dark: '#14110D',
  darkCard: '#211B15',
  muted: '#7C7368',
  faint: '#A59B8D',
  line: '#E8DFD3',
  gold: '#B78B5F',
  goldDark: '#916A44',
  goldLight: '#D7B48F',
  goldSoft: '#F2E8DC',
  success: '#2E7D5B',
  successSoft: '#E6F2EC',
  danger: '#B4483E',
  dangerSoft: '#FAE9E6',
  warning: '#C68A2C',
  warningSoft: '#FBF1DD',
  star: '#D89B2C',
  white: '#FFFFFF',
};

export const fonts = {
  display: Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' }) as string,
  sans: Platform.select({ ios: 'System', android: 'sans-serif', default: 'System' }) as string,
  medium: Platform.select({ ios: 'System', android: 'sans-serif-medium', default: 'System' }) as string,
};

export const radius = { sm: 10, md: 16, lg: 22, xl: 28, pill: 999 };

export const shadow = {
  card: Platform.select({
    ios: { shadowColor: '#2A2117', shadowOpacity: 0.08, shadowRadius: 16, shadowOffset: { width: 0, height: 8 } },
    android: { elevation: 4 },
    default: {},
  }) as object,
  soft: Platform.select({
    ios: { shadowColor: '#2A2117', shadowOpacity: 0.05, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
    android: { elevation: 2 },
    default: {},
  }) as object,
};

export function inr(n: number | string | undefined | null): string {
  const value = Math.round(Number(n) || 0);
  const sign = value < 0 ? '-' : '';
  const str = String(Math.abs(value));
  const last3 = str.slice(-3);
  const rest = str.slice(0, -3);
  return `${sign}₹${rest ? rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' : ''}${last3}`;
}

export function discountPercent(p: { price?: number; mrp?: number }): number {
  const price = Number(p.price) || 0;
  const mrp = Number(p.mrp) || 0;
  if (mrp <= price || mrp <= 0) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}

export const CATEGORY_IMAGES: Record<string, string> = {
  Electronics: '/assets/img/categories/electronics.webp',
  Fashion: '/assets/img/categories/fashion.webp',
  Beauty: '/assets/img/categories/beauty.webp',
  'Home & Living': '/assets/img/categories/home-living.webp',
  Furniture: '/assets/img/categories/furniture.webp',
  Groceries: '/assets/img/categories/groceries.webp',
  Sports: '/assets/img/categories/sports.webp',
  'Toys & Baby': '/assets/img/categories/toys-baby.webp',
  'Books & Stationery': '/assets/img/categories/books-stationery.webp',
  Jewellery: '/assets/img/categories/jewellery.webp',
  Appliances: '/assets/img/categories/appliances.webp',
  'Health & Wellness': '/assets/img/categories/health-wellness.webp',
  Automotive: '/assets/img/categories/automotive.webp',
};

export const CATEGORY_ICONS: Record<string, string> = {
  Electronics: 'headset-outline',
  Fashion: 'shirt-outline',
  Beauty: 'sparkles-outline',
  'Home & Living': 'home-outline',
  Furniture: 'bed-outline',
  Groceries: 'basket-outline',
  Sports: 'football-outline',
  'Toys & Baby': 'happy-outline',
  'Books & Stationery': 'book-outline',
  Jewellery: 'diamond-outline',
  Appliances: 'tv-outline',
  'Health & Wellness': 'fitness-outline',
  Automotive: 'car-sport-outline',
};

export function categoryImage(cat?: string): string {
  return (cat && CATEGORY_IMAGES[cat]) || CATEGORY_IMAGES['Home & Living'];
}
