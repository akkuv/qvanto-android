import React from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, fonts, radius, shadow, inr, discountPercent } from '../theme';
import { useStore } from '../store/StoreContext';
import { RatingPill, RemoteImage } from './ui';
import { assetUrl } from '../lib/api';
import { categoryImage } from '../theme';

export function ProductCard({ product, width, horizontal = false }: { product: any; width?: number; horizontal?: boolean }) {
  const navigation = useNavigation<any>();
  const { isWishlisted, toggleWishlist, addToCart, toast } = useStore();
  const win = useWindowDimensions();
  const cardWidth = width ?? (win.width - 40 - 14) / 2;
  const saved = isWishlisted(product.id);
  const off = discountPercent(product);
  const imgPath = product.images?.[0] || product.image || categoryImage(product.cat);

  const onWish = async (e: any) => {
    e?.stopPropagation?.();
    try {
      const added = await toggleWishlist(product);
      toast(added ? 'Saved to wishlist' : 'Removed from wishlist');
    } catch (err: any) {
      if (err?.code === 'LOGIN_REQUIRED') {
        toast('Sign in to save favourites', 'info');
        navigation.navigate('Auth', { redirect: 'Home' });
      } else {
        toast('Could not update wishlist', 'error');
      }
    }
  };

  const onQuickAdd = async (e: any) => {
    e?.stopPropagation?.();
    if (Number(product.stock ?? 1) <= 0) { toast('Out of stock', 'error'); return; }
    try {
      await addToCart(product.id, 1);
      toast(`${product.name} added to bag`);
    } catch (err: any) {
      toast(err?.message || 'Could not add to bag', 'error');
    }
  };

  return (
    <Pressable
      onPress={() => navigation.navigate('Product', { id: product.id })}
      style={({ pressed }) => [{ width: cardWidth, opacity: pressed ? 0.92 : 1 }]}
      accessibilityRole="button"
      accessibilityLabel={product.name}
    >
      <View style={[styles.imageWrap, horizontal ? { height: 170 } : { aspectRatio: 0.95 }]}>
        <RemoteImage path={imgPath} style={StyleSheet.absoluteFill} radiusValue={radius.lg} />
        {off > 0 ? (
          <View style={styles.offBadge}><Text style={styles.offText}>{off}% OFF</Text></View>
        ) : null}
        <Pressable onPress={onWish} style={styles.heart} hitSlop={6} accessibilityLabel="Wishlist">
          <Ionicons name={saved ? 'heart' : 'heart-outline'} size={18} color={saved ? colors.danger : colors.ink} />
        </Pressable>
        {Number(product.stock ?? 1) <= 0 ? (
          <View style={styles.soldOut}><Text style={styles.soldOutText}>SOLD OUT</Text></View>
        ) : (
          <Pressable onPress={onQuickAdd} style={styles.quickAdd} hitSlop={6} accessibilityLabel={`Add ${product.name} to cart`}>
            <Ionicons name="add" size={18} color="#fff" />
          </Pressable>
        )}
      </View>
      <View style={{ paddingTop: 10, paddingHorizontal: 2 }}>
        <Text style={styles.brand} numberOfLines={1}>{String(product.brand || product.seller || product.cat || 'QVANTO').toUpperCase()}</Text>
        <Text style={styles.name} numberOfLines={2}>{product.name}</Text>
        <View style={styles.metaRow}>
          <RatingPill rating={product.rating} small />
          <Text style={styles.cat} numberOfLines={1}>{product.cat}</Text>
        </View>
        <View style={styles.priceRow}>
          <Text style={styles.price}>{inr(product.price)}</Text>
          {product.mrp && Number(product.mrp) > Number(product.price) ? (
            <Text style={styles.mrp}>{inr(product.mrp)}</Text>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  imageWrap: { borderRadius: radius.lg, overflow: 'hidden', backgroundColor: colors.sand, ...shadow.soft },
  offBadge: {
    position: 'absolute', top: 10, left: 10, backgroundColor: colors.ink, borderRadius: 999,
    paddingHorizontal: 8, paddingVertical: 4,
  },
  offText: { color: colors.goldLight, fontSize: 9.5, fontFamily: fonts.medium, fontWeight: '800', letterSpacing: 0.4 },
  heart: {
    position: 'absolute', top: 9, right: 9, width: 34, height: 34, borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.94)', alignItems: 'center', justifyContent: 'center',
  },
  quickAdd: {
    position: 'absolute', bottom: 10, right: 10, width: 36, height: 36, borderRadius: 18,
    backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)',
  },
  soldOut: { position: 'absolute', bottom: 10, left: 10, backgroundColor: colors.danger, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  soldOutText: { color: '#fff', fontSize: 9, fontWeight: '800', letterSpacing: 0.5 },
  brand: { fontSize: 9.5, color: colors.goldDark, letterSpacing: 1.2, fontFamily: fonts.medium, fontWeight: '700', marginBottom: 3 },
  name: { fontSize: 14, lineHeight: 18.5, color: colors.ink, fontFamily: fonts.medium, fontWeight: '600' },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 6 },
  cat: { fontSize: 10.5, color: colors.muted, fontFamily: fonts.sans, flexShrink: 1 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', marginTop: 5 },
  price: { fontSize: 15.5, fontFamily: fonts.medium, fontWeight: '800', color: colors.ink },
  mrp: { fontSize: 11.5, color: colors.faint, textDecorationLine: 'line-through', marginLeft: 6, fontFamily: fonts.sans },
});
