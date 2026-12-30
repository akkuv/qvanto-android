import React, { useEffect, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, fonts, radius, shadow, inr, categoryImage } from '../theme';
import { useStore } from '../store/StoreContext';
import { EmptyState, Field, PageHeader, PrimaryButton, RemoteImage } from '../components/ui';

type PayMethod = 'COD' | 'UPI' | 'CARD';

export function CheckoutScreen() {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { user, cart, cartSubtotal, addresses, placeOrder, toast } = useStore();
  const saved = addresses[0];
  const [form, setForm] = useState({
    name: saved?.name || user?.name || '',
    phone: saved?.phone || user?.phone || '',
    line1: saved?.line1 || saved?.address || '',
    city: saved?.city || '',
    state: saved?.state || '',
    pincode: saved?.pincode || saved?.pin || '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [method, setMethod] = useState<PayMethod>('COD');
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!form.line1 && !form.city && !form.state && !form.pincode) {
      // Convenient demo defaults; user can edit every field.
      setForm(f => ({ ...f, city: f.city || 'Mumbai', state: f.state || 'Maharashtra', pincode: f.pincode || '400001' }));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const subtotal = cartSubtotal || cart.reduce((s, i) => s + Number(i.price || 0) * Number(i.qty || 1), 0);
  const total = subtotal;
  const count = useMemo(() => cart.reduce((s, i) => s + Number(i.qty || 1), 0), [cart]);

  const set = (k: keyof typeof form, v: string) => {
    setForm(f => ({ ...f, [k]: v }));
    if (errors[k]) setErrors(e => ({ ...e, [k]: '' }));
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'Enter your full name';
    if (!/^\d{10}$/.test(form.phone.replace(/\D/g, ''))) e.phone = 'Enter a 10-digit mobile number';
    if (!form.line1.trim()) e.line1 = 'Enter your street address';
    if (!form.city.trim()) e.city = 'Enter city';
    if (!form.state.trim()) e.state = 'Enter state';
    if (!/^\d{6}$/.test(form.pincode.trim())) e.pincode = 'Enter 6-digit PIN';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async () => {
    setFormError(null);
    if (!user) { navigation.navigate('Auth', { redirect: 'Checkout' }); return; }
    if (!cart.length) { setFormError('Your bag is empty.'); return; }
    if (!validate()) return;
    setBusy(true);
    try {
      const order = await placeOrder({
        address: {
          name: form.name.trim(), phone: form.phone.replace(/\D/g, ''), line1: form.line1.trim(),
          city: form.city.trim(), state: form.state.trim(), pincode: form.pincode.trim(),
        },
        paymentMethod: method,
      });
      toast('Order placed successfully');
      navigation.replace('Order', { id: order.id, justPlaced: '1' });
    } catch (e: any) {
      const msg = e?.message || e?.error || 'Could not place order. Please try again.';
      setFormError(msg);
      toast(msg, 'error');
    } finally { setBusy(false); }
  };

  if (!user) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <PageHeader title="Checkout" subtitle="SECURE CHECKOUT" onBack={() => navigation.goBack()} />
        <EmptyState
          icon="lock-closed-outline"
          title="Sign in to continue"
          subtitle="Sign in or create your Qvanto account to place an order and track it easily."
          actionLabel="Sign in / Register"
          onAction={() => navigation.navigate('Auth', { redirect: 'Checkout' })}
        />
      </View>
    );
  }

  if (!cart.length) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <PageHeader title="Checkout" subtitle="SECURE CHECKOUT" onBack={() => navigation.goBack()} />
        <EmptyState icon="bag-handle-outline" title="Your bag is empty" subtitle="Add a product before checking out." actionLabel="Explore products" onAction={() => navigation.navigate('Home', { screen: 'ExploreTab' })} />
      </View>
    );
  }

  const payOptions: { key: PayMethod; icon: string; title: string; sub: string; badge?: string }[] = [
    { key: 'COD', icon: 'cash-outline', title: 'Cash on Delivery', sub: 'Pay when your order arrives' },
    { key: 'UPI', icon: 'phone-portrait-outline', title: 'UPI', sub: 'Instant UPI payment', badge: 'TEST MODE' },
    { key: 'CARD', icon: 'card-outline', title: 'Credit / Debit Card', sub: 'Visa, Mastercard, RuPay', badge: 'TEST MODE' },
  ];

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: colors.bg }}>
      <PageHeader title="Checkout" subtitle={`${count} ${count === 1 ? 'ITEM' : 'ITEMS'} · SECURE CHECKOUT`} onBack={() => navigation.goBack()} />
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 140 }}>
        {formError ? (
          <View style={styles.errorCard}>
            <Ionicons name="alert-circle-outline" size={18} color={colors.danger} />
            <Text style={{ flex: 1, color: colors.danger, fontSize: 12.5, fontFamily: fonts.sans }}>{formError}</Text>
          </View>
        ) : null}

        <View style={styles.card}>
          <View style={styles.cardHead}>
            <View style={styles.stepBadge}><Text style={styles.stepText}>1</Text></View>
            <Text style={styles.cardTitle}>Delivery address</Text>
          </View>
          <Field label="Full name" value={form.name} onChangeText={v => set('name', v)} placeholder="Your name" error={errors.name} autoCapitalize="words" />
          <Field label="Mobile number" value={form.phone} onChangeText={v => set('phone', v)} placeholder="10-digit mobile number" keyboardType="phone-pad" maxLength={10} error={errors.phone} />
          <Field label="Address" value={form.line1} onChangeText={v => set('line1', v)} placeholder="House / flat, street, area" error={errors.line1} />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Field label="City" value={form.city} onChangeText={v => set('city', v)} placeholder="Mumbai" style={{ flex: 1 }} error={errors.city} />
            <Field label="State" value={form.state} onChangeText={v => set('state', v)} placeholder="Maharashtra" style={{ flex: 1 }} error={errors.state} />
          </View>
          <Field label="PIN code" value={form.pincode} onChangeText={v => set('pincode', v.replace(/\D/g, ''))} placeholder="400001" keyboardType="number-pad" maxLength={6} error={errors.pincode} style={{ marginBottom: 0 }} />
        </View>

        <View style={styles.card}>
          <View style={styles.cardHead}>
            <View style={styles.stepBadge}><Text style={styles.stepText}>2</Text></View>
            <Text style={styles.cardTitle}>Payment method</Text>
          </View>
          {payOptions.map(opt => {
            const active = method === opt.key;
            return (
              <Pressable key={opt.key} onPress={() => setMethod(opt.key)} style={[styles.payRow, active && styles.payRowActive]}>
                <View style={[styles.payIcon, active && { backgroundColor: colors.ink }]}>
                  <Ionicons name={opt.icon as any} size={19} color={active ? colors.goldLight : colors.goldDark} />
                </View>
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
                    <Text style={styles.payTitle}>{opt.title}</Text>
                    {opt.badge ? <View style={styles.testBadge}><Text style={styles.testBadgeText}>{opt.badge}</Text></View> : null}
                  </View>
                  <Text style={styles.paySub}>{opt.sub}</Text>
                </View>
                <View style={[styles.radio, active && styles.radioActive]}>{active ? <View style={styles.radioDot} /> : null}</View>
              </Pressable>
            );
          })}
          <Text style={styles.payNote}>Payments are encrypted and processed securely. Online methods are in test mode for this demo build.</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHead}>
            <View style={styles.stepBadge}><Text style={styles.stepText}>3</Text></View>
            <Text style={styles.cardTitle}>Order summary</Text>
          </View>
          {cart.map(item => {
            const key = String(item.cartKey || item.productId || item.id);
            const img = item.images?.[0] || item.image || categoryImage(item.cat);
            return (
              <View key={key} style={styles.summaryItem}>
                <RemoteImage path={img} style={styles.summaryImg} radiusValue={12} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.summaryName} numberOfLines={2}>{item.name}</Text>
                  <Text style={styles.summaryQty}>Qty {item.qty || 1}</Text>
                </View>
                <Text style={styles.summaryPrice}>{inr(Number(item.price) * Number(item.qty || 1))}</Text>
              </View>
            );
          })}
          <View style={styles.divider} />
          <View style={styles.rowBetween}><Text style={styles.label}>Subtotal</Text><Text style={styles.val}>{inr(subtotal)}</Text></View>
          <View style={styles.rowBetween}><Text style={styles.label}>Delivery</Text><Text style={[styles.val, { color: colors.success }]}>Free</Text></View>
          <View style={styles.rowBetween}><Text style={styles.label}>Taxes</Text><Text style={styles.val}>Included</Text></View>
          <View style={styles.divider} />
          <View style={styles.rowBetween}><Text style={styles.totalLabel}>Total payable</Text><Text style={styles.totalVal}>{inr(total)}</Text></View>
        </View>
      </ScrollView>

      <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.barLabel}>TOTAL</Text>
          <Text style={styles.barPrice}>{inr(total)}</Text>
        </View>
        <PrimaryButton label={method === 'COD' ? 'Place order' : 'Pay & place order'} icon="shield-checkmark-outline" onPress={submit} loading={busy} style={{ flex: 1.35 }} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: 24, borderWidth: 1, borderColor: colors.line, padding: 18, marginBottom: 14, ...shadow.soft },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 },
  stepBadge: { width: 26, height: 26, borderRadius: 13, backgroundColor: colors.goldSoft, alignItems: 'center', justifyContent: 'center' },
  stepText: { fontSize: 12, color: colors.goldDark, fontFamily: fonts.medium, fontWeight: '800' },
  cardTitle: { fontFamily: fonts.display, fontSize: 20, fontWeight: '700', color: colors.ink },
  errorCard: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.dangerSoft, borderRadius: 14, padding: 12, marginBottom: 14 },
  payRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 18, borderWidth: 1, borderColor: colors.line, marginBottom: 10 },
  payRowActive: { borderColor: colors.gold, backgroundColor: colors.goldSoft },
  payIcon: { width: 40, height: 40, borderRadius: 13, backgroundColor: colors.goldSoft, alignItems: 'center', justifyContent: 'center' },
  payTitle: { fontSize: 13.5, color: colors.ink, fontFamily: fonts.medium, fontWeight: '700' },
  paySub: { fontSize: 11, color: colors.muted, marginTop: 2, fontFamily: fonts.sans },
  testBadge: { backgroundColor: colors.sandDark, borderRadius: 999, paddingHorizontal: 6, paddingVertical: 2 },
  testBadgeText: { fontSize: 8, color: colors.inkSoft, letterSpacing: 0.6, fontFamily: fonts.medium, fontWeight: '800' },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: colors.faint, alignItems: 'center', justifyContent: 'center' },
  radioActive: { borderColor: colors.goldDark },
  radioDot: { width: 11, height: 11, borderRadius: 6, backgroundColor: colors.goldDark },
  payNote: { fontSize: 10.5, lineHeight: 15, color: colors.muted, marginTop: 4, fontFamily: fonts.sans },
  summaryItem: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  summaryImg: { width: 46, height: 46, borderRadius: 12 },
  summaryName: { fontSize: 12.5, color: colors.ink, fontFamily: fonts.medium, fontWeight: '600' },
  summaryQty: { fontSize: 10.5, color: colors.muted, marginTop: 2, fontFamily: fonts.sans },
  summaryPrice: { fontSize: 12.5, color: colors.ink, fontFamily: fonts.medium, fontWeight: '700' },
  divider: { height: 1, backgroundColor: colors.line, marginVertical: 10 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 4 },
  label: { fontSize: 12.5, color: colors.muted, fontFamily: fonts.sans },
  val: { fontSize: 12.5, color: colors.ink, fontFamily: fonts.medium, fontWeight: '600' },
  totalLabel: { fontSize: 14, color: colors.ink, fontFamily: fonts.medium, fontWeight: '700' },
  totalVal: { fontSize: 20, color: colors.ink, fontFamily: fonts.medium, fontWeight: '800' },
  bottomBar: {
    position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: colors.surface, borderTopWidth: 1, borderColor: colors.line,
    paddingHorizontal: 20, paddingTop: 12, flexDirection: 'row', alignItems: 'center', gap: 12, ...shadow.card,
  },
  barLabel: { fontSize: 9.5, letterSpacing: 1.2, color: colors.muted, fontFamily: fonts.medium, fontWeight: '700' },
  barPrice: { fontSize: 18, fontFamily: fonts.medium, fontWeight: '800', color: colors.ink, marginTop: 2 },
});
