import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { colors, fonts, shadow, inr } from '../theme';
import { useStore } from '../store/StoreContext';
import { apiFetch, errorMessage } from '../lib/api';
import { EmptyState, Field, LoadingView, PageHeader, PrimaryButton } from '../components/ui';
import { StatusPill } from './OrdersScreen';

export function ReturnsScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { user, orders, toast } = useStore();
  const [returns, setReturns] = useState<any[]>([]);
  const [policy, setPolicy] = useState<any>({ windowDays: 7 });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [orderId, setOrderId] = useState(String(route.params?.orderId || ''));
  const [reason, setReason] = useState('');
  const [amount, setAmount] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user) { setLoading(false); return; }
    try {
      const [r, p] = await Promise.all([
        apiFetch<any[]>('/api/returns').catch(() => []),
        apiFetch<any>('/api/returns/policy').catch(() => null),
      ]);
      setReturns(Array.isArray(r) ? r : []);
      if (p) setPolicy(p);
    } finally { setLoading(false); }
  }, [user]);

  useEffect(() => { load(); }, [load]);

  const selectedOrder = useMemo(() => orders.find(o => String(o.id) === orderId), [orders, orderId]);
  const eligibleOrders = useMemo(() => orders.filter(o => !['CANCELLED'].includes(String(o.status || '').toUpperCase())), [orders]);

  if (!user) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <PageHeader title="Returns & refunds" subtitle="EASY RETURNS" onBack={() => navigation.goBack()} />
        <EmptyState icon="refresh-circle-outline" title="Sign in to request a return" subtitle="Raise return requests and track QC, refund and replacement status." actionLabel="Sign in" onAction={() => navigation.navigate('Login')} />
      </View>
    );
  }
  if (loading) return <View style={{ flex: 1, backgroundColor: colors.bg }}><PageHeader title="Returns & refunds" subtitle="EASY RETURNS" onBack={() => navigation.goBack()} /><LoadingView label="Loading returns…" /></View>;

  const refresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  const submit = async () => {
    setError(null);
    if (!orderId.trim()) { setError('Select an order to return.'); return; }
    if (!reason.trim()) { setError('Tell us why you are returning this order.'); return; }
    const amt = amount.trim() ? Number(amount) : 0;
    if (Number.isNaN(amt) || amt < 0) { setError('Enter a valid refund amount or leave it blank.'); return; }
    setBusy(true);
    try {
      await apiFetch('/api/returns', { method: 'POST', body: JSON.stringify({ orderId: orderId.trim(), reason: reason.trim(), amount: amt }) });
      setReason(''); setAmount(''); setOrderId('');
      toast('Return request submitted');
      await load();
    } catch (e) { setError(errorMessage(e, 'Could not submit return request')); }
    finally { setBusy(false); }
  };

  const sorted = [...returns].sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <PageHeader title="Returns & refunds" subtitle="EASY RETURNS" onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 64 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.gold} colors={[colors.gold]} />}
        >
          <View style={styles.hero}>
            <View style={styles.heroGlow} />
            <Text style={styles.heroKicker}>QVANTO CARE</Text>
            <Text style={styles.heroTitle}>Easy returns, thoughtfully handled.</Text>
            <Text style={styles.heroSub}>Return eligible orders within {Number(policy?.windowDays || 7)} days of delivery. Quality check is required before refund or replacement.</Text>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 13 }}>
              <Pressable onPress={() => navigation.navigate('Support', selectedOrder ? { orderId: selectedOrder.id } : undefined)} style={styles.heroBtn}><Ionicons name="headset-outline" size={14} color={colors.goldLight} /><Text style={styles.heroBtnText}>Need help?</Text></Pressable>
              <View style={styles.heroStat}><Text style={styles.heroStatValue}>{returns.length}</Text><Text style={styles.heroStatLabel}>Return{returns.length === 1 ? '' : 's'}</Text></View>
            </View>
          </View>

          <Text style={styles.sectionLabel}>REQUEST A RETURN</Text>
          <View style={styles.card}>
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <Text style={styles.fieldLabel}>SELECT ORDER</Text>
            {eligibleOrders.length === 0 ? (
              <Text style={styles.muted}>You have no eligible orders yet. Place an order first to request a return.</Text>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 12 }}>
                {eligibleOrders.map(o => (
                  <Pressable key={o.id} onPress={() => { setOrderId(String(o.id)); const ms = o.items?.[0]; if (ms) setAmount(String(o.total || '')); }} style={[styles.orderChip, orderId === String(o.id) && styles.orderChipOn]}>
                    <Text style={[styles.orderChipTitle, orderId === String(o.id) && { color: '#fff' }]}>{o.id}</Text>
                    <Text style={[styles.orderChipSub, orderId === String(o.id) && { color: 'rgba(255,255,255,0.7)' }]}>{inr(o.total || 0)} · {o.status || 'CONFIRMED'}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            )}
            <Field label="Order ID" value={orderId} onChangeText={setOrderId} placeholder="e.g. QV-100006" autoCapitalize="characters" autoCorrect={false} />
            {selectedOrder ? <Text style={styles.orderHint}>Returning order {selectedOrder.id} · Total {inr(selectedOrder.total || 0)}</Text> : null}
            <Field label="Reason for return" value={reason} onChangeText={setReason} placeholder="Damaged / wrong item / not as described" />
            <Field label="Refund amount (optional)" value={amount} onChangeText={v => setAmount(v.replace(/[^\d.]/g, ''))} placeholder="e.g. 4999" keyboardType="decimal-pad" />
            <PrimaryButton label="Submit return request" icon="return-down-back-outline" onPress={submit} loading={busy} disabled={eligibleOrders.length === 0} />
            <Text style={styles.note}>Orders that are cancelled, outside the return window or already have an open return are not eligible. Return requests are reviewed by our support team.</Text>
          </View>

          <Text style={styles.sectionLabel}>YOUR RETURNS</Text>
          {sorted.length === 0 ? (
            <View style={styles.emptyCard}>
              <Ionicons name="refresh-circle-outline" size={25} color={colors.goldDark} />
              <Text style={styles.emptyTitle}>No returns yet</Text>
              <Text style={styles.emptySub}>When you request a return, its QC status, disposition and refund timeline will appear here.</Text>
            </View>
          ) : sorted.map(r => (
            <View key={String(r.id)} style={styles.card}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.returnId}>{r.id}</Text>
                  <Text style={styles.returnOrder}>Order {r.orderId} · {String(r.createdAt || '').slice(0, 16)}</Text>
                </View>
                <StatusPill status={r.status || 'REQUESTED'} />
              </View>
              <Text style={styles.returnReason}>{r.reason || 'Return request'}</Text>
              <View style={styles.metaRow}>
                <Text style={styles.metaText}>Refund {inr(Number(r.amount || 0))}</Text>
                {r.qcStatus ? <Text style={styles.metaText}>QC {String(r.qcStatus).replace(/_/g, ' ')}</Text> : null}
                {r.disposition ? <Text style={styles.metaText}>Disposition {String(r.disposition).replace(/_/g, ' ')}</Text> : null}
              </View>
              {r.qcNotes ? <Text style={styles.note}>QC notes: {r.qcNotes}</Text> : null}
              {Array.isArray(r.history) && r.history.length > 0 ? (
                <View style={styles.timeline}>
                  {r.history.map((h: any, idx: number) => (
                    <View key={idx} style={styles.tlRow}>
                      <View style={styles.tlDot} />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.tlTitle}>{String(h.status || '').replace(/_/g, ' ')}</Text>
                        <Text style={styles.tlSub}>{String(h.at || '').slice(0, 16)}{h.by ? ` · ${h.by}` : ''}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              ) : null}
            </View>
          ))}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.dark, borderRadius: 24, padding: 20, overflow: 'hidden', marginBottom: 4, ...shadow.card },
  heroGlow: { position: 'absolute', width: 180, height: 180, borderRadius: 90, backgroundColor: 'rgba(183,139,95,0.22)', top: -75, right: -50 },
  heroKicker: { color: colors.goldLight, fontSize: 9.5, letterSpacing: 1.6, fontFamily: fonts.medium, fontWeight: '800', marginBottom: 7 },
  heroTitle: { color: '#fff', fontFamily: fonts.display, fontSize: 24, lineHeight: 29, fontWeight: '700' },
  heroSub: { color: 'rgba(255,255,255,0.68)', fontSize: 12, lineHeight: 18, marginTop: 7, fontFamily: fonts.sans },
  heroBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(255,255,255,0.10)', borderRadius: 999, paddingHorizontal: 11, paddingVertical: 7 },
  heroBtnText: { color: colors.goldLight, fontSize: 10.5, fontFamily: fonts.medium, fontWeight: '700' },
  heroStat: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(255,255,255,0.10)', borderRadius: 999, paddingHorizontal: 11, paddingVertical: 7 },
  heroStatValue: { color: '#fff', fontSize: 11.5, fontFamily: fonts.medium, fontWeight: '800' },
  heroStatLabel: { color: 'rgba(255,255,255,0.65)', fontSize: 10, fontFamily: fonts.sans },
  sectionLabel: { fontSize: 10, letterSpacing: 1.6, color: colors.goldDark, fontFamily: fonts.medium, fontWeight: '800', marginTop: 22, marginBottom: 9, marginLeft: 3 },
  card: { backgroundColor: colors.surface, borderRadius: 22, borderWidth: 1, borderColor: colors.line, padding: 16, marginBottom: 12, ...shadow.soft },
  fieldLabel: { fontSize: 11.5, letterSpacing: 0.6, color: colors.muted, fontFamily: fonts.medium, fontWeight: '700', marginBottom: 7 },
  error: { color: colors.danger, fontSize: 11.5, lineHeight: 16, backgroundColor: colors.dangerSoft, borderRadius: 10, padding: 9, marginBottom: 10, fontFamily: fonts.sans },
  muted: { fontSize: 12, color: colors.muted, lineHeight: 18, fontFamily: fonts.sans },
  orderChip: { backgroundColor: colors.goldSoft, borderRadius: 14, paddingHorizontal: 11, paddingVertical: 8, minWidth: 105 },
  orderChipOn: { backgroundColor: colors.ink },
  orderChipTitle: { fontSize: 11.5, color: colors.goldDark, fontFamily: fonts.medium, fontWeight: '800' },
  orderChipSub: { fontSize: 9.5, color: colors.muted, marginTop: 2, fontFamily: fonts.sans },
  orderHint: { fontSize: 11, color: colors.goldDark, marginTop: -7, marginBottom: 12, fontFamily: fonts.medium, fontWeight: '600' },
  note: { fontSize: 10.5, color: colors.muted, lineHeight: 16, marginTop: 10, fontFamily: fonts.sans },
  emptyCard: { alignItems: 'center', backgroundColor: colors.surface, borderRadius: 22, borderWidth: 1, borderColor: colors.line, padding: 24 },
  emptyTitle: { fontFamily: fonts.display, fontSize: 19, fontWeight: '700', color: colors.ink, marginTop: 9 },
  emptySub: { fontSize: 12, color: colors.muted, textAlign: 'center', lineHeight: 18, marginTop: 5, fontFamily: fonts.sans },
  returnId: { fontFamily: fonts.medium, fontSize: 14, fontWeight: '800', color: colors.ink },
  returnOrder: { fontSize: 10.5, color: colors.muted, marginTop: 2, fontFamily: fonts.sans },
  returnReason: { fontSize: 12.5, color: colors.inkSoft, lineHeight: 18, marginTop: 10, fontFamily: fonts.sans },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  metaText: { fontSize: 10, color: colors.inkSoft, backgroundColor: colors.surfaceWarm, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 4, fontFamily: fonts.medium, fontWeight: '600' },
  timeline: { marginTop: 12, borderTopWidth: 1, borderColor: colors.line, paddingTop: 10, gap: 8 },
  tlRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  tlDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.gold, marginTop: 4 },
  tlTitle: { fontSize: 11, color: colors.ink, fontFamily: fonts.medium, fontWeight: '700' },
  tlSub: { fontSize: 9.5, color: colors.muted, marginTop: 1, fontFamily: fonts.sans },
});
