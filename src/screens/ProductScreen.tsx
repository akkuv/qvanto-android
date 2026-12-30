import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Dimensions, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions, ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { colors, fonts, radius, shadow, inr, discountPercent, categoryImage } from '../theme';
import { useStore, Product } from '../store/StoreContext';
import { apiFetch } from '../lib/api';
import { IconButton, PrimaryButton, QtyStepper, RemoteImage, RatingPill, LoadingView, ErrorView } from '../components/ui';

export function ProductScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { products, loadProduct, addToCart, isWishlisted, toggleWishlist, toast } = useStore();
  const id = String(route.params?.id || '');
  const cached = products.find(p => String(p.id) === id) || null;
  const [product, setProduct] = useState<Product | null>(cached);
  const [loading, setLoading] = useState(!cached);
  const [error, setError] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [photo, setPhoto] = useState(0);
  const [adding, setAdding] = useState(false);
  const [reviews, setReviews] = useState<any[]>([]);
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    loadProduct(id)
      .then(p => { if (alive) { setProduct(p); setError(null); } })
      .catch((e: any) => { if (alive) setError(e?.message || 'Product not found'); })
      .finally(() => { if (alive) setLoading(false); });
    apiFetch<any[]>(`/api/products/${encodeURIComponent(id)}/reviews`).then(r => { if (alive) setReviews(Array.isArray(r) ? r : []); }).catch(() => {});
    return () => { alive = false; };
  }, [id, loadProduct]);

  const images = useMemo(() => {
    const list = product?.images?.length ? product.images.slice() : [];
    if (product?.image) list.unshift(product.image);
    if (!list.length && product) list.push(categoryImage(product.cat));
    return list;
  }, [product]);

  if (loading && !product) return <LoadingView label="Opening product…" />;
  if (error && !product) return <ErrorView message={error} onRetry={() => { setError(null); loadProduct(id).then(setProduct).catch((e: any) => setError(e?.message || 'Product not found')); }} />;
  if (!product) return <ErrorView message="Product not found" onRetry={() => navigation.goBack()} />;

  const saved = isWishlisted(product.id);
  const off = discountPercent(product);
  const inStock = Number(product.stock ?? 1) > 0;

  const onWish = async () => {
    try {
      const added = await toggleWishlist(product);
      toast(added ? 'Saved to wishlist' : 'Removed from wishlist');
    } catch (e: any) {
      if (e?.code === 'LOGIN_REQUIRED') {
        toast('Sign in to save favourites', 'info');
        navigation.navigate('Auth', { redirect: 'Home' });
      } else toast(e?.message || 'Could not update wishlist', 'error');
    }
  };

  const doAdd = async (buyNow = false) => {
    if (!inStock) { toast('This product is out of stock', 'error'); return; }
    setAdding(true);
    try {
      await addToCart(product.id, qty);
      toast(buyNow ? 'Taking you to your bag…' : `${product.name} added to bag`);
      if (buyNow) navigation.navigate('Cart');
    } catch (e: any) {
      toast(e?.message || 'Could not add to bag', 'error');
    } finally { setAdding(false); }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView ref={scrollRef} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 128 }}>
        {/* Gallery */}
        <View style={{ width, height: Math.min(430, width * 1.08), backgroundColor: colors.sand }}>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={e => setPhoto(Math.round(e.nativeEvent.contentOffset.x / width))}
          >
            {images.map((img, idx) => (
              <RemoteImage key={`${img}-${idx}`} path={img} style={{ width, height: '100%' }} contentFit="cover" />
            ))}
          </ScrollView>
          <View style={styles.photoTop}>
            <IconButton name="chevron-back" onPress={() => navigation.goBack()} bg="rgba(255,255,255,0.94)" bordered={false} />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <IconButton name="share-social-outline" onPress={() => toast('Link copied to share', 'info')} bg="rgba(255,255,255,0.94)" bordered={false} />
              <IconButton name={saved ? 'heart' : 'heart-outline'} color={saved ? colors.danger : colors.ink} onPress={onWish} bg="rgba(255,255,255,0.94)" bordered={false} />
            </View>
          </View>
          {images.length > 1 ? (
            <View style={styles.dots}>
              {images.map((_, i) => (
                <View key={i} style={[styles.dot, i === photo && styles.dotActive]} />
              ))}
            </View>
          ) : null}
          {off > 0 ? <View style={styles.saveBadge}><Text style={styles.saveText}>SAVE {off}%</Text></View> : null}
        </View>

        {/* Sheet */}
        <View style={styles.sheet}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={styles.brand}>{`${product.brand || product.seller || 'QVANTO'} · ${product.cat || 'MARKETPLACE'}`.toUpperCase()}</Text>
            <RatingPill rating={product.rating} />
          </View>
          <Text style={styles.name}>{product.name}</Text>
          <Text style={styles.seller}>Sold by {product.seller || 'Verified Qvanto seller'}</Text>

          <View style={styles.priceBlock}>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
                <Text style={styles.price}>{inr(product.price)}</Text>
                {product.mrp && Number(product.mrp) > Number(product.price) ? (
                  <Text style={styles.mrp}>{inr(product.mrp)}</Text>
                ) : null}
              </View>
              <Text style={styles.taxNote}>Inclusive of all taxes</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={[styles.stock, { color: inStock ? colors.success : colors.danger }]}>{inStock ? (Number(product.stock) <= 5 ? `Only ${product.stock} left` : 'In stock') : 'Out of stock'}</Text>
              <Text style={styles.sku}>{product.sku || `SKU-${product.id}`}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={styles.sectionLabel}>Quantity</Text>
            <QtyStepper qty={qty} onChange={n => setQty(Math.max(1, Math.min(Number(product.stock || 10), n)))} />
          </View>

          <View style={styles.divider} />
          <Text style={styles.sectionLabel}>About this product</Text>
          <Text style={styles.description}>{product.description || 'A carefully curated product from a verified Qvanto seller.'}</Text>

          {Array.isArray(product.highlights) && product.highlights.length > 0 ? (
            <View style={{ marginTop: 14, gap: 9 }}>
              {product.highlights.map((h, i) => (
                <View key={i} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 9 }}>
                  <View style={styles.check}><Ionicons name="checkmark" size={12} color="#fff" /></View>
                  <Text style={styles.highlight}>{h}</Text>
                </View>
              ))}
            </View>
          ) : null}

          <View style={styles.deliveryCard}>
            <View style={styles.deliveryIcon}><Ionicons name="cube-outline" size={20} color={colors.goldDark} /></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.deliveryTitle}>Free delivery on this order</Text>
              <Text style={styles.deliverySub}>Delivered in 2–4 business days · Easy 7-day returns</Text>
            </View>
          </View>

          <View style={styles.divider} />
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <Text style={styles.sectionLabel}>Reviews</Text>
            <Text style={styles.reviewCount}>{reviews.length ? `${reviews.length} verified review${reviews.length > 1 ? 's' : ''}` : 'Be the first to review'}</Text>
          </View>
          {reviews.length === 0 ? (
            <Text style={styles.description}>No reviews yet. Share your experience after your order arrives.</Text>
          ) : reviews.slice(0, 3).map((r, idx) => (
            <View key={idx} style={{ paddingVertical: 10, borderTopWidth: idx ? 1 : 0, borderColor: colors.line }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={styles.reviewName}>{r.userName || r.user || 'Qvanto customer'}</Text>
                <RatingPill rating={Number(r.rating) || 5} small />
              </View>
              <Text style={styles.reviewText}>{r.comment || r.text || ''}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Sticky action bar */}
      <View style={[styles.actionBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.barLabel}>TOTAL</Text>
          <Text style={styles.barPrice}>{inr(Number(product.price) * qty)}</Text>
        </View>
        <PrimaryButton label="Add to bag" variant="outline" onPress={() => doAdd(false)} loading={adding} style={{ flex: 1, height: 50 }} textStyle={{ fontSize: 13.5 }} />
        <PrimaryButton label="Buy now" onPress={() => doAdd(true)} disabled={!inStock || adding} style={{ flex: 1, height: 50 }} textStyle={{ fontSize: 13.5 }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  photoTop: { position: 'absolute', top: 46, left: 20, right: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  dots: { position: 'absolute', bottom: 50, alignSelf: 'center', flexDirection: 'row', gap: 6, backgroundColor: 'rgba(20,16,12,0.34)', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 7 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.45)' },
  dotActive: { width: 18, backgroundColor: '#fff' },
  saveBadge: { position: 'absolute', left: 20, bottom: 50, backgroundColor: colors.gold, borderRadius: 999, paddingHorizontal: 11, paddingVertical: 6 },
  saveText: { color: '#fff', fontSize: 10, letterSpacing: 1, fontFamily: fonts.medium, fontWeight: '800' },
  sheet: {
    marginTop: -26, backgroundColor: colors.bg, borderTopLeftRadius: 30, borderTopRightRadius: 30,
    paddingHorizontal: 20, paddingTop: 24, paddingBottom: 20,
  },
  brand: { fontSize: 10, letterSpacing: 1.4, color: colors.goldDark, fontFamily: fonts.medium, fontWeight: '800', flex: 1, marginRight: 10 },
  name: { fontFamily: fonts.display, fontSize: 28, lineHeight: 33, fontWeight: '700', color: colors.ink, marginTop: 10, letterSpacing: -0.5 },
  seller: { color: colors.muted, fontSize: 12, marginTop: 6, fontFamily: fonts.sans },
  priceBlock: { flexDirection: 'row', alignItems: 'center', marginTop: 18 },
  price: { fontFamily: fonts.medium, fontSize: 25, fontWeight: '800', color: colors.ink },
  mrp: { fontSize: 14, color: colors.faint, textDecorationLine: 'line-through', marginLeft: 9, fontFamily: fonts.sans },
  taxNote: { fontSize: 10.5, color: colors.muted, marginTop: 2, fontFamily: fonts.sans },
  stock: { fontSize: 11.5, fontFamily: fonts.medium, fontWeight: '700' },
  sku: { fontSize: 9.5, color: colors.faint, marginTop: 3, fontFamily: fonts.sans },
  divider: { height: 1, backgroundColor: colors.line, marginVertical: 18 },
  sectionLabel: { fontSize: 11, letterSpacing: 1.4, color: colors.goldDark, fontFamily: fonts.medium, fontWeight: '800', textTransform: 'uppercase' },
  description: { color: colors.inkSoft, fontSize: 13.5, lineHeight: 21, marginTop: 10, fontFamily: fonts.sans },
  check: { width: 18, height: 18, borderRadius: 9, backgroundColor: colors.success, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  highlight: { flex: 1, fontSize: 13, lineHeight: 19, color: colors.inkSoft, fontFamily: fonts.sans },
  deliveryCard: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.surface, borderRadius: 18, borderWidth: 1, borderColor: colors.line, padding: 14, marginTop: 20 },
  deliveryIcon: { width: 40, height: 40, borderRadius: 14, backgroundColor: colors.goldSoft, alignItems: 'center', justifyContent: 'center' },
  deliveryTitle: { fontSize: 13, color: colors.ink, fontFamily: fonts.medium, fontWeight: '700' },
  deliverySub: { fontSize: 11.5, color: colors.muted, marginTop: 3, fontFamily: fonts.sans },
  reviewCount: { fontSize: 11.5, color: colors.muted, fontFamily: fonts.sans },
  reviewName: { fontSize: 12.5, color: colors.ink, fontFamily: fonts.medium, fontWeight: '700' },
  reviewText: { fontSize: 12.5, color: colors.muted, marginTop: 4, lineHeight: 18, fontFamily: fonts.sans },
  actionBar: {
    position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: colors.surface, borderTopWidth: 1, borderColor: colors.line,
    paddingHorizontal: 20, paddingTop: 12, flexDirection: 'row', alignItems: 'center', gap: 10, ...shadow.card,
  },
  barLabel: { fontSize: 9.5, letterSpacing: 1.2, color: colors.muted, fontFamily: fonts.medium, fontWeight: '700' },
  barPrice: { fontSize: 17, fontFamily: fonts.medium, fontWeight: '800', color: colors.ink, marginTop: 2 },
});
