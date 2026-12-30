import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, shadow } from '../theme';
import { apiFetch, errorMessage, setTokenProvider } from '../lib/api';
import {
  clearGuestToken, clearSessionStorage, getGuestToken, getToken, getUser,
  saveGuestToken, saveToken, saveUser,
} from '../lib/storage';

export type Product = {
  id: string;
  name: string;
  price: number;
  mrp?: number;
  cat?: string;
  subcat?: string;
  section?: string;
  brand?: string;
  rating?: number;
  seller?: string;
  vendorId?: string;
  stock?: number;
  status?: string;
  description?: string;
  highlights?: string[];
  tags?: string[];
  images?: string[];
  image?: string;
  sku?: string;
  returnable?: boolean;
  returnWindowDays?: number;
  [key: string]: any;
};

export type CartItem = Product & { qty: number; cartKey?: string; productId?: string; variantId?: string };
export type User = { name: string; email: string; phone?: string; role?: string; [key: string]: any };
export type Address = { id?: string; name?: string; phone?: string; line1?: string; address?: string; city?: string; state?: string; pincode?: string; pin?: string; label?: string; [key: string]: any };
export type Order = {
  id: string;
  status?: string;
  paymentStatus?: string;
  paymentMethod?: string;
  total?: number;
  subtotal?: number;
  shipping?: number;
  tax?: number;
  createdAt?: string;
  date?: string;
  items?: any[];
  subOrders?: any[];
  address?: Address;
  statusHistory?: any[];
  [key: string]: any;
};
export type Cms = {
  heroTitle?: string; heroSubtitle?: string; heroKicker?: string; heroCtaLabel?: string; heroImage?: string;
  promoEyebrow?: string; promoBadge?: string; promoTitle?: string; promoSubtitle?: string; promoImage?: string;
  announcement?: string; featuredCategories?: string[];
  [key: string]: any;
};
export type Catalog = { categories: string[]; brands: string[]; collections: any[] };
export type ToastType = 'success' | 'error' | 'info';

type StoreValue = {
  ready: boolean;
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  products: Product[];
  cms: Cms;
  catalog: Catalog;
  user: User | null;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  wishlist: Product[];
  orders: Order[];
  addresses: Address[];
  toast: (message: string, type?: ToastType) => void;
  refresh: () => Promise<void>;
  loadProduct: (id: string) => Promise<Product>;
  login: (email: string, password: string) => Promise<User>;
  register: (input: { name: string; email: string; phone?: string; password: string }) => Promise<User>;
  logout: () => Promise<void>;
  addToCart: (productId: string, qty?: number, variantId?: string) => Promise<void>;
  updateCartQty: (cartKey: string, qty: number) => Promise<void>;
  removeCartItem: (cartKey: string) => Promise<void>;
  toggleWishlist: (product: Product) => Promise<boolean>;
  isWishlisted: (id: string) => boolean;
  placeOrder: (input: { address: Address; paymentMethod: string }) => Promise<Order>;
  fetchOffers: () => Promise<any>;
};

const emptyCatalog: Catalog = { categories: [], brands: [], collections: [] };
const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [cms, setCms] = useState<Cms>({});
  const [catalog, setCatalog] = useState<Catalog>(emptyCatalog);
  const [user, setUser] = useState<User | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartSubtotal, setCartSubtotal] = useState(0);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [toastState, setToastState] = useState<{ message: string; type: ToastType; id: number } | null>(null);
  const tokenRef = useRef<string | null>(null);
  const guestRef = useRef<string | null>(null);
  const userRef = useRef<User | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setTokenProvider(async () => tokenRef.current);
  }, []);

  const toast = useCallback((message: string, type: ToastType = 'success') => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToastState({ message, type, id: Date.now() });
    toastTimer.current = setTimeout(() => setToastState(null), 2800);
  }, []);

  const loadPublic = useCallback(async () => {
    const [p, c, cat] = await Promise.all([
      apiFetch<{ products?: Product[]; total?: number }>('/api/products?page=1&pageSize=100'),
      apiFetch<Cms>('/api/cms').catch(() => ({} as Cms)),
      apiFetch<Catalog>('/api/catalog').catch(() => emptyCatalog),
    ]);
    setProducts(Array.isArray(p.products) ? p.products : []);
    setCms(c || {});
    setCatalog({
      categories: Array.isArray(cat?.categories) ? cat.categories : [],
      brands: Array.isArray(cat?.brands) ? cat.brands : [],
      collections: Array.isArray(cat?.collections) ? cat.collections : [],
    });
  }, []);

  const loadOrders = useCallback(async () => {
    if (!tokenRef.current) { setOrders([]); return; }
    try {
      const data = await apiFetch<Order[] | { orders?: Order[] }>('/api/orders');
      setOrders(Array.isArray(data) ? data : (Array.isArray(data?.orders) ? data.orders : []));
    } catch { setOrders([]); }
  }, []);

  const loadAddresses = useCallback(async () => {
    if (!tokenRef.current) { setAddresses([]); return; }
    try {
      const data = await apiFetch<Address[]>('/api/addresses');
      setAddresses(Array.isArray(data) ? data : []);
    } catch { setAddresses([]); }
  }, []);

  const loadCart = useCallback(async () => {
    try {
      if (tokenRef.current) {
        const data = await apiFetch<{ items?: CartItem[]; subtotal?: number }>('/api/cart');
        const items = Array.isArray(data.items) ? data.items : [];
        setCart(items);
        setCartSubtotal(Number(data.subtotal ?? items.reduce((s, i) => s + Number(i.price || 0) * Number(i.qty || 1), 0)));
      } else if (guestRef.current) {
        const data = await apiFetch<{ items?: CartItem[]; subtotal?: number }>(`/api/cart/guest?token=${encodeURIComponent(guestRef.current)}`);
        const items = Array.isArray(data.items) ? data.items : [];
        setCart(items);
        setCartSubtotal(Number(data.subtotal ?? items.reduce((s, i) => s + Number(i.price || 0) * Number(i.qty || 1), 0)));
      } else {
        setCart([]);
        setCartSubtotal(0);
      }
    } catch {
      setCart(prev => prev);
    }
  }, []);

  const loadWishlist = useCallback(async () => {
    if (!tokenRef.current) { setWishlist([]); return; }
    try {
      const data = await apiFetch<Product[] | { items?: Product[] }>('/api/wishlist');
      setWishlist(Array.isArray(data) ? data : (Array.isArray(data?.items) ? data.items : []));
    } catch { setWishlist([]); }
  }, []);

  const loadAccountData = useCallback(async () => {
    await Promise.all([loadCart(), loadWishlist(), loadOrders(), loadAddresses()]);
  }, [loadCart, loadWishlist, loadOrders, loadAddresses]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [tok, savedUser, guest] = await Promise.all([getToken(), getUser<User>(), getGuestToken()]);
        tokenRef.current = tok;
        userRef.current = savedUser;
        guestRef.current = guest;
        if (mounted) setUser(savedUser);
      } catch {}
      try {
        await loadPublic();
        await loadAccountData();
      } catch (e) {
        if (mounted) setError(errorMessage(e, 'Could not load the store. Check your connection.'));
      } finally {
        if (mounted) { setLoading(false); setReady(true); }
      }
    })();
    return () => { mounted = false; };
  }, [loadPublic, loadAccountData]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    setError(null);
    try {
      await loadPublic();
      await loadAccountData();
    } catch (e) {
      setError(errorMessage(e, 'Could not refresh the store.'));
    } finally {
      setRefreshing(false);
      setLoading(false);
      setReady(true);
    }
  }, [loadPublic, loadAccountData]);

  const loadProduct = useCallback(async (id: string) => {
    const cached = products.find(p => String(p.id) === String(id));
    if (cached) return cached;
    const data = await apiFetch<Product>(`/api/products/${encodeURIComponent(id)}`);
    setProducts(prev => prev.some(p => p.id === data.id) ? prev : [...prev, data]);
    return data;
  }, [products]);

  const login = useCallback(async (email: string, password: string) => {
    const body: Record<string, unknown> = { email: email.trim(), password };
    if (guestRef.current) body.guestToken = guestRef.current;
    const data = await apiFetch<{ token: string; refreshToken?: string; user: User }>('/api/auth/login', { method: 'POST', body: JSON.stringify(body) });
    tokenRef.current = data.token;
    userRef.current = data.user;
    await Promise.all([saveToken(data.token), saveUser(data.user), clearGuestToken()]);
    guestRef.current = null;
    setUser(data.user);
    await loadAccountData();
    return data.user;
  }, [loadAccountData]);

  const register = useCallback(async (input: { name: string; email: string; phone?: string; password: string }) => {
    const body: Record<string, unknown> = {
      name: input.name.trim(), email: input.email.trim(), password: input.password,
    };
    if (input.phone?.trim()) body.phone = input.phone.trim();
    if (guestRef.current) body.guestToken = guestRef.current;
    const data = await apiFetch<{ token: string; refreshToken?: string; user: User }>('/api/auth/register', { method: 'POST', body: JSON.stringify(body) });
    tokenRef.current = data.token;
    userRef.current = data.user;
    await Promise.all([saveToken(data.token), saveUser(data.user), clearGuestToken()]);
    guestRef.current = null;
    setUser(data.user);
    await loadAccountData();
    return data.user;
  }, [loadAccountData]);

  const logout = useCallback(async () => {
    try { await apiFetch('/api/auth/logout', { method: 'POST', body: JSON.stringify({}) }); } catch {}
    tokenRef.current = null;
    userRef.current = null;
    guestRef.current = null;
    await Promise.all([clearSessionStorage(), clearGuestToken()]);
    setUser(null);
    setCart([]);
    setCartSubtotal(0);
    setWishlist([]);
    setOrders([]);
    setAddresses([]);
  }, []);

  const guestHeaders = useCallback((): Record<string, string> => guestRef.current ? { 'X-Guest-Token': guestRef.current } : {}, []);

  const addToCart = useCallback(async (productId: string, qty = 1, variantId?: string) => {
    const body: Record<string, unknown> = { productId, qty };
    if (variantId) body.variantId = variantId;
    if (!tokenRef.current) {
      if (!guestRef.current) {
        // Server creates a guest token on first guest cart request when omitted.
      }
      const data = await apiFetch<{ guestToken?: string; items?: CartItem[] }>('/api/cart/guest', {
        method: 'POST', body: JSON.stringify({ ...body, guestToken: guestRef.current || undefined }),
      });
      if (data.guestToken) {
        guestRef.current = data.guestToken;
        await saveGuestToken(data.guestToken);
      }
      if (Array.isArray(data.items)) {
        setCart(data.items);
        setCartSubtotal(data.items.reduce((s, i) => s + Number(i.price || 0) * Number(i.qty || 1), 0));
      }
    } else {
      await apiFetch('/api/cart', { method: 'POST', body: JSON.stringify(body) });
      await loadCart();
    }
  }, [loadCart]);

  const updateCartQty = useCallback(async (cartKey: string, qty: number) => {
    if (qty < 1) { await removeCartItemInternal(cartKey); return; }
    if (!tokenRef.current) {
      const data = await apiFetch<{ items?: CartItem[] }>(`/api/cart/guest/${encodeURIComponent(cartKey)}`, {
        method: 'PUT', headers: guestHeaders(), body: JSON.stringify({ qty }),
      });
      if (Array.isArray(data.items)) {
        setCart(data.items);
        setCartSubtotal(data.items.reduce((s, i) => s + Number(i.price || 0) * Number(i.qty || 1), 0));
      }
    } else {
      await apiFetch(`/api/cart/${encodeURIComponent(cartKey)}`, { method: 'PUT', body: JSON.stringify({ qty }) });
      await loadCart();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guestHeaders, loadCart]);

  const removeCartItemInternal = async (cartKey: string) => {
    if (!tokenRef.current) {
      const data = await apiFetch<{ items?: CartItem[] }>(`/api/cart/guest/${encodeURIComponent(cartKey)}`, {
        method: 'DELETE', headers: guestHeaders(),
      });
      if (Array.isArray(data.items)) {
        setCart(data.items);
        setCartSubtotal(data.items.reduce((s, i) => s + Number(i.price || 0) * Number(i.qty || 1), 0));
      }
    } else {
      await apiFetch(`/api/cart/${encodeURIComponent(cartKey)}`, { method: 'DELETE' });
      await loadCart();
    }
  };

  const removeCartItem = useCallback(async (cartKey: string) => {
    await removeCartItemInternal(cartKey);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guestHeaders, loadCart]);

  const toggleWishlist = useCallback(async (product: Product) => {
    if (!tokenRef.current) throw { code: 'LOGIN_REQUIRED', message: 'Sign in to save favourites' };
    const exists = wishlist.some(w => String(w.id) === String(product.id));
    if (exists) {
      setWishlist(prev => prev.filter(w => String(w.id) !== String(product.id)));
      try { await apiFetch(`/api/wishlist/${encodeURIComponent(product.id)}`, { method: 'DELETE' }); }
      catch (e) { setWishlist(prev => [...prev, product]); throw e; }
      return false;
    }
    setWishlist(prev => [...prev, product]);
    try { await apiFetch('/api/wishlist', { method: 'POST', body: JSON.stringify({ productId: product.id }) }); }
    catch (e) { setWishlist(prev => prev.filter(w => String(w.id) !== String(product.id))); throw e; }
    return true;
  }, [wishlist]);

  const isWishlisted = useCallback((id: string) => wishlist.some(w => String(w.id) === String(id)), [wishlist]);

  const placeOrder = useCallback(async (input: { address: Address; paymentMethod: string }) => {
    const idem = `app_${Date.now()}_${Math.random().toString(16).slice(2)}`;
    const body = {
      idempotencyKey: idem,
      address: input.address,
      paymentMethod: input.paymentMethod,
      promoCode: '',
      giftCardCode: '',
      usePoints: false,
      deviceId: 'qvanto-android',
    };
    const order = await apiFetch<Order>('/api/orders', {
      method: 'POST', headers: { 'Idempotency-Key': idem }, body: JSON.stringify(body),
    });
    if (input.paymentMethod !== 'COD' && order.paymentStatus !== 'CAPTURED') {
      const init = await apiFetch<{ id: string }>('/api/payments/initiate', {
        method: 'POST',
        body: JSON.stringify({ orderId: order.id, amount: Number(order.total || 0), method: input.paymentMethod, idempotencyKey: `pay_${order.id}_${Date.now()}` }),
      });
      await apiFetch(`/api/payments/${encodeURIComponent(init.id)}/verify`, { method: 'POST', body: JSON.stringify({ success: true }) });
    }
    await Promise.all([loadOrders(), loadCart()]);
    return order;
  }, [loadOrders, loadCart]);

  const fetchOffers = useCallback(async () => apiFetch<any>('/api/recovery/offers'), []);

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + Number(item.qty || 1), 0), [cart]);
  const value = useMemo<StoreValue>(() => ({
    ready, loading, refreshing, error, products, cms, catalog, user, cart, cartCount, cartSubtotal,
    wishlist, orders, addresses, toast, refresh, loadProduct, login, register, logout,
    addToCart, updateCartQty, removeCartItem, toggleWishlist, isWishlisted, placeOrder, fetchOffers,
  }), [ready, loading, refreshing, error, products, cms, catalog, user, cart, cartCount, cartSubtotal,
    wishlist, orders, addresses, toast, refresh, loadProduct, login, register, logout,
    addToCart, updateCartQty, removeCartItem, toggleWishlist, isWishlisted, placeOrder, fetchOffers]);

  return (
    <StoreContext.Provider value={value}>
      {children}
      <ToastHost toastState={toastState} onClose={() => setToastState(null)} />
    </StoreContext.Provider>
  );
}

function ToastHost({ toastState, onClose }: { toastState: { message: string; type: ToastType; id: number } | null; onClose: () => void }) {
  if (!toastState) return null;
  const bg = toastState.type === 'error' ? colors.danger : toastState.type === 'info' ? colors.ink : colors.dark;
  const icon = toastState.type === 'error' ? 'alert-circle' : toastState.type === 'info' ? 'information-circle' : 'checkmark-circle';
  return (
    <View pointerEvents="box-none" style={toastStyles.wrap}>
      <Pressable onPress={onClose} style={[toastStyles.toast, { backgroundColor: bg }]} accessibilityRole="alert">
        <Ionicons name={icon} size={20} color={toastState.type === 'error' ? '#fff' : colors.goldLight} />
        <Text style={toastStyles.text} numberOfLines={2}>{toastState.message}</Text>
      </Pressable>
    </View>
  );
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}

const toastStyles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 92, alignItems: 'center', zIndex: 999, paddingHorizontal: 20 },
  toast: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 13, borderRadius: 18, maxWidth: 420, ...shadow.card },
  text: { color: '#fff', fontSize: 13.5, fontFamily: fonts.medium, flexShrink: 1 },
});
