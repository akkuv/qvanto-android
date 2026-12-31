import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { colors, fonts, radius, shadow, inr, categoryImage } from '../theme';
import { useStore } from '../store/StoreContext';
import { EmptyState, IconButton, PageHeader, PrimaryButton, QtyStepper, RemoteImage } from '../components/ui';

export function CartScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const isTab = route.name === 'CartTab';
  const { cart, cartSubtotal, cartCount, user, updateCartQty, removeCartItem, toast } = useStore();
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const subtotal = cartSubtotal || cart.reduce((s, i) => s + Number(i.price || 0) * Number(i.qty || 1), 0);

  const changeQty = async (key: string, qty: number) => {
    setBusyKey(key);
    try { await updateCartQty(key, qty); }
    catch (e: any) { toast(e?.message || 'Could not update bag', 'error'); }
    finally { setBusyKey(null); }
  };
  const remove = async (key: string) => {
    setBusyKey(key);
    try { await removeCartItem(key); toast('Removed from bag'); }
    catch (e: any) { toast(e?.message || 'Could not remove item', 'error'); }
    finally { setBusyKey(null); }
  };

  const goCheckout = () => {
    if (!user) { navigation.navigate('Login', { redirect: 'Checkout' }); return; }
    navigation.navigate('Checkout');
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: isTab ? insets.top + 10 : 0 }}>
      {isTab ? (
        <View style={styles.tabHead}>
          <View>
            <Text style={styles.eyebrow}>YOUR SELECTION</Text>
            <Text style={styles.title}>Shopping bag</Text>
          </View>
          <View style={styles.countPill}><Text style={styles.countText}>{cartCount} {cartCount === 1 ? 'item' : 'items'}</Text></View>
        </View>
      ) : (
        <PageHeader title="Shopping bag" subtitle={`${cartCount} ${cartCount === 1 ? 'ITEM' : 'ITEMS'}`} onBack={() => navigation.goBack()} />
      )}

      {cart.length === 0 ? (
        <EmptyState
          icon="bag-handle-outline"
          title="Your bag is empty"
          subtitle="Explore curated products from verified sellers and add something you love."
          actionLabel="Start shopping"
          onAction={() => navigation.navigate(isTab ? 'HomeTab' : 'Home')}
        />
      ) : (
        <>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 150 }}>
            <View style={{ gap: 12, marginTop: isTab ? 6 : 4 }}>
              {cart.map(item => {
                const key = String(item.cartKey || item.productId || item.id);
                const img = item.images?.[0] || item.image || categoryImage(item.cat);
                return (
                  <View key={key} style={styles.itemCard}>
                    <Pressable onPress={() => navigation.navigate('Product', { id: item.productId || item.id })}>
                      <RemoteImage path={img} style={styles.itemImg} radiusValue={16} />
                    </Pressable>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemBrand}>{String(item.brand || item.seller || item.cat || 'QVANTO').toUpperCase()}</Text>
                      <Text style={styles.itemName} numberOfLines={2}>{item.name}</Text>
                      <Text style={styles.itemSeller} numberOfLines={1}>{item.seller || 'Verified seller'}</Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 9 }}>
                        <Text style={styles.itemPrice}>{inr(Number(item.price) * Number(item.qty || 1))}</Text>
                        <QtyStepper qty={Number(item.qty || 1)} compact onChange={q => changeQty(key, q)} />
                      </View>
                    </View>
                    <Pressable onPress={() => remove(key)} style={styles.removeBtn} hitSlop={8} disabled={busyKey === key}>
                      <Ionicons name="trash-outline" size={16} color={colors.muted} />
                    </Pressable>
                  </View>
                );
              })}
            </View>

            <View style={styles.couponHint}>
              <Ionicons name="pricetag-outline" size={16} color={colors.goldDark} />
              <Text style={{ flex: 1, fontSize: 12, color: colors.inkSoft, fontFamily: fonts.sans }}>Free delivery on eligible orders above ₹999</Text>
            </View>

            <View style={styles.summary}>
              <Text style={styles.summaryTitle}>Order summary</Text>
              <View style={styles.sumRow}><Text style={styles.sumLabel}>Subtotal</Text><Text style={styles.sumVal}>{inr(subtotal)}</Text></View>
              <View style={styles.sumRow}><Text style={styles.sumLabel}>Delivery</Text><Text style={[styles.sumVal, { color: colors.success }]}>Free</Text></View>
              <View style={styles.sumRow}><Text style={styles.sumLabel}>Taxes</Text><Text style={styles.sumVal}>Included</Text></View>
              <View style={styles.sumDivider} />
              <View style={styles.sumRow}><Text style={styles.totalLabel}>Total</Text><Text style={styles.totalVal}>{inr(subtotal)}</Text></View>
            </View>
          </ScrollView>

          <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 12) + (isTab ? 72 : 0) }]}>
            <PrimaryButton
              label={user ? `Checkout · ${inr(subtotal)}` : 'Sign in to checkout'}
              icon={user ? 'lock-closed-outline' : 'log-in-outline'}
              onPress={goCheckout}
              style={{ flex: 1 }}
            />
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  tabHead: { paddingHorizontal: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 14 },
  eyebrow: { fontSize: 10, letterSpacing: 1.8, color: colors.goldDark, fontFamily: fonts.medium, fontWeight: '800', marginBottom: 3 },
  title: { fontFamily: fonts.display, fontSize: 28, fontWeight: '700', color: colors.ink, letterSpacing: -0.4 },
  countPill: { backgroundColor: colors.goldSoft, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999 },
  countText: { fontSize: 11.5, color: colors.goldDark, fontFamily: fonts.medium, fontWeight: '700' },
  itemCard: {
    flexDirection: 'row', backgroundColor: colors.surface, borderRadius: 22, borderWidth: 1, borderColor: colors.line,
    padding: 10, gap: 12, ...shadow.soft,
  },
  itemImg: { width: 88, height: 100, borderRadius: 16 },
  itemBrand: { fontSize: 9, letterSpacing: 1.2, color: colors.goldDark, fontFamily: fonts.medium, fontWeight: '800' },
  itemName: { fontSize: 14, color: colors.ink, fontFamily: fonts.medium, fontWeight: '700', marginTop: 4, lineHeight: 18 },
  itemSeller: { fontSize: 10.5, color: colors.muted, marginTop: 3, fontFamily: fonts.sans },
  itemPrice: { fontSize: 15, color: colors.ink, fontFamily: fonts.medium, fontWeight: '800' },
  removeBtn: { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.sand, alignItems: 'center', justifyContent: 'center' },
  couponHint: { flexDirection: 'row', alignItems: 'center', gap: 9, backgroundColor: colors.goldSoft, borderRadius: 16, padding: 13, marginTop: 16 },
  summary: { backgroundColor: colors.surface, borderRadius: 22, borderWidth: 1, borderColor: colors.line, padding: 18, marginTop: 14, ...shadow.soft },
  summaryTitle: { fontFamily: fonts.display, fontSize: 19, fontWeight: '700', color: colors.ink, marginBottom: 12 },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 5 },
  sumLabel: { fontSize: 13, color: colors.muted, fontFamily: fonts.sans },
  sumVal: { fontSize: 13, color: colors.ink, fontFamily: fonts.medium, fontWeight: '600' },
  sumDivider: { height: 1, backgroundColor: colors.line, marginVertical: 10 },
  totalLabel: { fontSize: 14, color: colors.ink, fontFamily: fonts.medium, fontWeight: '700' },
  totalVal: { fontSize: 20, color: colors.ink, fontFamily: fonts.medium, fontWeight: '800' },
  bottomBar: {
    position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: colors.surface, borderTopWidth: 1, borderColor: colors.line,
    paddingHorizontal: 20, paddingTop: 12, ...shadow.card,
  },
});
