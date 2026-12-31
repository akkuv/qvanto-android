import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, fonts, shadow, inr } from '../theme';
import { useStore } from '../store/StoreContext';
import { apiFetch, API_BASE, errorMessage } from '../lib/api';
import { EmptyState, Field, LoadingView, PageHeader, PrimaryButton, SectionHeading } from '../components/ui';
import { StatusPill } from './OrdersScreen';

export function RewardsScreen() {
  const navigation = useNavigation<any>();
  const { user, toast } = useStore();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [account, setAccount] = useState<any>({ pointsBalance: 0, lifetimePoints: 0, tier: 'BRONZE' });
  const [history, setHistory] = useState<any[]>([]);
  const [rewards, setRewards] = useState<any[]>([]);
  const [plans, setPlans] = useState<any[]>([]);
  const [subs, setSubs] = useState<any[]>([]);
  const [billing, setBilling] = useState<any[]>([]);
  const [affiliate, setAffiliate] = useState<any>({ registered: false });
  const [working, setWorking] = useState<string | null>(null);

  const [giftCode, setGiftCode] = useState('');
  const [giftResult, setGiftResult] = useState<any>(null);
  const [giftError, setGiftError] = useState<string | null>(null);
  const [couponCode, setCouponCode] = useState('');
  const [couponSubtotal, setCouponSubtotal] = useState('1000');
  const [couponResult, setCouponResult] = useState<any>(null);
  const [couponError, setCouponError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user) { setLoading(false); return; }
    const safe = async (path: string) => { try { return await apiFetch<any>(path); } catch { return null; } };
    const [acc, hist, rw, pl, sb, bl, af] = await Promise.all([
      safe('/api/loyalty/account'), safe('/api/loyalty/history'), safe('/api/loyalty/rewards'),
      safe('/api/subscriptions/plans'), safe('/api/subscriptions/me'), safe('/api/subscriptions/billing'), safe('/api/affiliates/me'),
    ]);
    if (acc) setAccount(acc);
    setHistory(Array.isArray(hist) ? hist : []);
    setRewards(Array.isArray(rw) ? rw : []);
    setPlans(Array.isArray(pl) ? pl : []);
    setSubs(Array.isArray(sb) ? sb : []);
    setBilling(Array.isArray(bl) ? bl : []);
    setAffiliate(af && typeof af === 'object' ? af : { registered: false });
    if (acc) setLoading(false);
  }, [user]);

  useEffect(() => { load().finally(() => setLoading(false)); }, [load]);

  const refresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  const redeem = async (rw: any) => {
    setWorking('reward:' + rw.id);
    try {
      const res = await apiFetch<any>('/api/loyalty/redeem', { method: 'POST', body: JSON.stringify({ points: Number(rw.pointsCost), rewardId: rw.id }) });
      toast(res?.message || `Redeemed ${rw.name}`);
      await load();
    } catch (e) { toast(errorMessage(e, 'Could not redeem reward'), 'error'); }
    finally { setWorking(null); }
  };

  const checkGift = async () => {
    setGiftError(null); setGiftResult(null);
    if (!giftCode.trim()) { setGiftError('Enter a gift card code.'); return; }
    setWorking('gift');
    try {
      const res = await apiFetch<any>(`/api/gift-cards/balance?code=${encodeURIComponent(giftCode.trim().toUpperCase())}`);
      setGiftResult(res);
    } catch (e) { setGiftError(errorMessage(e, 'Could not check gift card')); }
    finally { setWorking(null); }
  };

  const checkCoupon = async () => {
    setCouponError(null); setCouponResult(null);
    if (!couponCode.trim()) { setCouponError('Enter a coupon code.'); return; }
    setWorking('coupon');
    try {
      const res = await apiFetch<any>('/api/marketing/coupons/validate', { method: 'POST', body: JSON.stringify({ code: couponCode.trim().toUpperCase(), subtotal: Number(couponSubtotal) || 0 }) });
      setCouponResult(res);
    } catch (e) { setCouponError(errorMessage(e, 'Coupon is not valid')); }
    finally { setWorking(null); }
  };

  const subscribe = async (planId: string) => {
    setWorking('plan:' + planId);
    try { await apiFetch('/api/subscriptions', { method: 'POST', body: JSON.stringify({ planId }) }); toast('Membership activated'); await load(); }
    catch (e) { toast(errorMessage(e, 'Could not activate membership'), 'error'); }
    finally { setWorking(null); }
  };

  const toggleAutoRenew = async (sub: any) => {
    setWorking('auto:' + sub.id);
    try { await apiFetch(`/api/subscriptions/${encodeURIComponent(sub.id)}/auto-renew`, { method: 'PUT', body: JSON.stringify({ autoRenew: !sub.autoRenew }) }); toast(!sub.autoRenew ? 'Auto-renew enabled in demo mode' : 'Auto-renew disabled'); await load(); }
    catch (e) { toast(errorMessage(e, 'Could not update auto-renew'), 'error'); }
    finally { setWorking(null); }
  };

  const renew = async (sub: any) => {
    setWorking('renew:' + sub.id);
    try { await apiFetch(`/api/subscriptions/${encodeURIComponent(sub.id)}/renew`, { method: 'POST', body: JSON.stringify({ paymentSuccess: true }) }); toast('Membership renewed'); await load(); }
    catch (e) { toast(errorMessage(e, 'Could not renew membership'), 'error'); }
    finally { setWorking(null); }
  };

  const cancelSub = async (sub: any) => {
    setWorking('cancel:' + sub.id);
    try { await apiFetch(`/api/subscriptions/${encodeURIComponent(sub.id)}/cancel`, { method: 'POST', body: JSON.stringify({}) }); toast('Membership cancelled'); await load(); }
    catch (e) { toast(errorMessage(e, 'Could not cancel membership'), 'error'); }
    finally { setWorking(null); }
  };

  const joinAffiliate = async () => {
    setWorking('affiliate');
    try { await apiFetch('/api/affiliates/register', { method: 'POST', body: JSON.stringify({}) }); toast('Joined referral program'); await load(); }
    catch (e) { toast(errorMessage(e, 'Could not join referral program'), 'error'); }
    finally { setWorking(null); }
  };

  const hotHistory = useMemo(() => [...history].reverse(), [history]);
  const historyEntries = useMemo(() => {
    const mine: Record<string, any> = {};
    subs.forEach(s => { mine[String(s.id)] = s; });
    return [...billing].reverse();
  }, [billing, subs]);
  const pointsValue = Number(account?.pointsBalance || 0) / 10;
  const referralCode = affiliate?.referralCode ? String(affiliate.referralCode) : '';
  const referralLink = referralCode ? `${API_BASE}/register/?ref=${encodeURIComponent(referralCode)}` : '';

  if (!user) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <PageHeader title="Rewards & Wallet" subtitle="POINTS, OFFERS & MEMBERSHIP" onBack={() => navigation.goBack()} />
        <EmptyState icon="gift-outline" title="Sign in to unlock rewards" subtitle="Earn 1 point per ₹1, redeem vouchers, check gift cards and manage your membership." actionLabel="Sign in" onAction={() => navigation.navigate('Login')} />
      </View>
    );
  }
  if (loading) return <View style={{ flex: 1, backgroundColor: colors.bg }}><PageHeader title="Rewards & Wallet" subtitle="POINTS, OFFERS & MEMBERSHIP" onBack={() => navigation.goBack()} /><LoadingView label="Loading rewards…" /></View>;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <PageHeader title="Rewards & Wallet" subtitle="POINTS, OFFERS & MEMBERSHIP" onBack={() => navigation.goBack()} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 64 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.gold} colors={[colors.gold]} />}
      >
        <View style={styles.hero}>
          <View style={styles.heroGlow} />
          <Text style={styles.heroKicker}>QVANTO REWARDS</Text>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 10 }}>
            <Text style={styles.points}>{Number(account?.pointsBalance || 0).toLocaleString('en-IN')}</Text>
            <Text style={styles.pointsLabel}>points</Text>
          </View>
          <Text style={styles.worth}>Worth {inr(pointsValue)} · 10 points = ₹1</Text>
          <View style={styles.statsRow}>
            <View style={styles.heroStat}><Text style={styles.heroStatValue}>{account?.tier || 'BRONZE'}</Text><Text style={styles.heroStatLabel}>Tier</Text></View>
            <View style={styles.heroStat}><Text style={styles.heroStatValue}>{Number(account?.lifetimePoints || 0).toLocaleString('en-IN')}</Text><Text style={styles.heroStatLabel}>Lifetime points</Text></View>
            <View style={styles.heroStat}><Text style={styles.heroStatValue}>{rewards.length}</Text><Text style={styles.heroStatLabel}>Rewards</Text></View>
          </View>
        </View>

        <SectionHeading title="Redeem rewards" eyebrow="Turn points into vouchers" />
        {rewards.length === 0 ? <Text style={styles.muted}>No rewards available right now.</Text> : (
          <View style={{ gap: 10 }}>
            {rewards.filter(r => r.active !== false).map(rw => {
              const can = Number(account?.pointsBalance || 0) >= Number(rw.pointsCost || 0);
              return (
                <View key={rw.id} style={styles.rowCard}>
                  <View style={styles.rowIcon}><Ionicons name="gift-outline" size={19} color={colors.goldDark} /></View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rowTitle}>{rw.name}</Text>
                    <Text style={styles.rowSub}>{Number(rw.pointsCost || 0).toLocaleString('en-IN')} points</Text>
                  </View>
                  <PrimaryButton label="Redeem" small variant={can ? 'gold' : 'outline'} disabled={!can} loading={working === 'reward:' + rw.id} onPress={() => redeem(rw)} style={{ minWidth: 86 }} />
                </View>
              );
            })}
          </View>
        )}

        <SectionHeading title="Points history" eyebrow="Your rewards activity" />
        {hotHistory.length === 0 ? (
          <View style={styles.infoCard}><Text style={styles.muted}>No points activity yet. Earn 1 point for every ₹1 spent on orders.</Text></View>
        ) : (
          <View style={styles.infoCard}>
            {hotHistory.slice(0, 20).map((e, i) => {
              const pts = Number(e.points || 0);
              return (
                <View key={String(e.id || i)} style={[styles.historyRow, i > 0 && { borderTopWidth: 1, borderColor: colors.line }]}>
                  <View style={styles.historyIcon}><Ionicons name={pts >= 0 ? 'arrow-up-outline' : 'arrow-down-outline'} size={14} color={pts >= 0 ? colors.success : colors.danger} /></View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.historyTitle}>{e.entryType || 'ENTRY'} · {e.sourceType || 'ORDER'}</Text>
                    <Text style={styles.historySub}>{String(e.createdAt || '').slice(0, 16)} {e.sourceId ? `· ${e.sourceId}` : ''}</Text>
                  </View>
                  <Text style={[styles.historyPts, { color: pts >= 0 ? colors.success : colors.danger }]}>{pts >= 0 ? '+' : ''}{pts.toLocaleString('en-IN')}</Text>
                </View>
              );
            })}
          </View>
        )}

        <SectionHeading title="Gift cards & coupons" eyebrow="Check balances & savings" />
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Check gift card balance</Text>
          <Field label="Gift card code" value={giftCode} onChangeText={setGiftCode} placeholder="e.g. QVANTO500" autoCapitalize="characters" autoCorrect={false} />
          <PrimaryButton label="Check balance" variant="outline" small onPress={checkGift} loading={working === 'gift'} />
          {giftError ? <Text style={styles.error}>{giftError}</Text> : null}
          {giftResult ? (
            <View style={styles.successBox}>
              <Text style={styles.successTitle}>{giftResult.code} · {giftResult.name}</Text>
              <Text style={styles.successText}>Balance {inr(Number(giftResult.balance || 0))} · {giftResult.active ? 'Active' : 'Inactive'}</Text>
            </View>
          ) : null}
          <Text style={styles.smallNote}>Apply a gift card code at checkout to reduce your payable amount.</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Check coupon</Text>
          <Field label="Coupon code" value={couponCode} onChangeText={setCouponCode} placeholder="e.g. SAVE10" autoCapitalize="characters" autoCorrect={false} />
          <Field label="Order subtotal (₹)" value={couponSubtotal} onChangeText={v => setCouponSubtotal(v.replace(/[^\d]/g, ''))} placeholder="1000" keyboardType="number-pad" />
          <PrimaryButton label="Validate coupon" variant="outline" small onPress={checkCoupon} loading={working === 'coupon'} />
          {couponError ? <Text style={styles.error}>{couponError}</Text> : null}
          {couponResult ? (
            <View style={styles.successBox}>
              <Text style={styles.successTitle}>{couponResult.code || couponCode.toUpperCase()} · Valid</Text>
              <Text style={styles.successText}>{couponResult.message || `Discount ${inr(Number(couponResult.discount || 0))} on eligible orders.`}</Text>
            </View>
          ) : null}
        </View>

        <SectionHeading title="Qvanto Membership" eyebrow="Plans & billing" />
        {plans.length === 0 ? (
          <View style={styles.infoCard}><Text style={styles.muted}>No membership plans are configured yet. Admin can create plans in Admin → Marketing → Subscriptions.</Text></View>
        ) : (
          <View style={{ gap: 10 }}>
            {plans.map(pl => {
              const active = subs.find(s => String(s.planId) === String(pl.id) && ['ACTIVE', 'PAST_DUE'].includes(String(s.status)));
              return (
                <View key={pl.id} style={styles.planCard}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rowTitle}>{pl.name}</Text>
                    <Text style={styles.rowSub}>{inr(Number(pl.monthlyPrice || 0))} / month · {pl.code || pl.id}</Text>
                  </View>
                  {active ? <View style={styles.activePill}><Text style={styles.activeText}>{String(active.status).replace(/_/g, ' ')}</Text></View> : (
                    <PrimaryButton label="Choose plan" small onPress={() => subscribe(String(pl.id))} loading={working === 'plan:' + pl.id} />
                  )}
                </View>
              );
            })}
          </View>
        )}
        {subs.map(sub => (
          <View key={sub.id} style={styles.card}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <Text style={styles.cardTitle}>{sub.id}</Text>
              <StatusPill status={sub.status} />
            </View>
            <Text style={styles.smallNote}>Next billing {String(sub.nextBillingAt || '').slice(0, 16)} · Auto-renew {sub.autoRenew ? 'enabled (demo mandate)' : 'off'}</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
              <PrimaryButton label={sub.autoRenew ? 'Turn off auto-renew' : 'Turn on auto-renew'} variant="outline" small onPress={() => toggleAutoRenew(sub)} loading={working === 'auto:' + sub.id} />
              {String(sub.status) !== 'CANCELLED' ? (
                <>
                  <PrimaryButton label="Renew now" variant="dark" small onPress={() => renew(sub)} loading={working === 'renew:' + sub.id} />
                  <PrimaryButton label="Cancel" variant="ghost" small onPress={() => cancelSub(sub)} loading={working === 'cancel:' + sub.id} />
                </>
              ) : null}
            </View>
          </View>
        ))}
        {historyEntries.length > 0 ? (
          <View style={styles.infoCard}>
            <Text style={styles.cardTitle}>Billing history</Text>
            {historyEntries.map((b, i) => (
              <View key={String(b.id || i)} style={[styles.historyRow, i > 0 && { borderTopWidth: 1, borderColor: colors.line }]}>
                <View style={{ flex: 1 }}><Text style={styles.historyTitle}>{b.id}</Text><Text style={styles.historySub}>{String(b.createdAt || '').slice(0, 16)}</Text></View>
                <Text style={styles.historyTitle}>{inr(Number(b.amount || 0))}</Text>
                <StatusPill status={b.status} />
              </View>
            ))}
          </View>
        ) : null}

        <SectionHeading title="Referral & Reseller Program" eyebrow="Share & earn 5% commission" />
        <View style={styles.card}>
          {affiliate?.registered ? (
            <>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <Text style={styles.cardTitle}>Your referral code</Text>
                <View style={styles.codePill}><Text style={styles.codeText}>{referralCode}</Text></View>
              </View>
              <Text style={styles.refLink} numberOfLines={2}>{referralLink}</Text>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
                <PrimaryButton label="Share referral link" icon="share-social-outline" small onPress={() => Share.share({ message: `Shop curated finds on Qvanto with my referral link: ${referralLink}` }).catch(() => {})} style={{ flex: 1 }} />
              </View>
              <View style={styles.miniStats}>
                <View style={styles.miniStat}><Text style={styles.miniVal}>{inr(Number(affiliate.totalEarnings || 0))}</Text><Text style={styles.miniLabel}>Total earned</Text></View>
                <View style={styles.miniStat}><Text style={styles.miniVal}>{inr(Number(affiliate.paidEarnings || 0))}</Text><Text style={styles.miniLabel}>Paid</Text></View>
                <View style={styles.miniStat}><Text style={styles.miniVal}>{inr(Number(affiliate.pendingEarnings || 0))}</Text><Text style={styles.miniLabel}>Pending</Text></View>
                <View style={styles.miniStat}><Text style={styles.miniVal}>{Number(affiliate.signups || 0)}</Text><Text style={styles.miniLabel}>Signups</Text></View>
              </View>
              {Array.isArray(affiliate.earnings) && affiliate.earnings.length > 0 ? (
                <View style={{ marginTop: 12 }}>
                  {[...affiliate.earnings].reverse().slice(0, 8).map((e: any) => (
                    <View key={String(e.id)} style={styles.historyRow}>
                      <View style={{ flex: 1 }}><Text style={styles.historyTitle}>Order {e.orderId || '—'}</Text><Text style={styles.historySub}>{String(e.createdAt || '').slice(0, 16)}</Text></View>
                      <Text style={styles.historyTitle}>{inr(Number(e.commission || 0))}</Text>
                      <StatusPill status={e.status} />
                    </View>
                  ))}
                </View>
              ) : <Text style={[styles.smallNote, { marginTop: 10 }]}>No referral commissions yet. Share your link to start earning.</Text>}
            </>
          ) : (
            <>
              <Text style={styles.smallNote}>Join to get your unique referral link and track commissions on referred orders.</Text>
              <PrimaryButton label="Join referral program" icon="people-outline" onPress={joinAffiliate} loading={working === 'affiliate'} style={{ marginTop: 12 }} />
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.dark, borderRadius: 26, padding: 20, overflow: 'hidden', marginBottom: 4, ...shadow.card },
  heroGlow: { position: 'absolute', width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(183,139,95,0.24)', top: -90, right: -60 },
  heroKicker: { color: colors.goldLight, fontSize: 9.5, letterSpacing: 1.6, fontFamily: fonts.medium, fontWeight: '800', marginBottom: 6 },
  points: { color: '#fff', fontFamily: fonts.display, fontSize: 44, fontWeight: '700', lineHeight: 48 },
  pointsLabel: { color: 'rgba(255,255,255,0.65)', fontSize: 13, marginBottom: 6, fontFamily: fonts.sans },
  worth: { color: colors.goldLight, fontSize: 12, marginTop: 2, fontFamily: fonts.medium, fontWeight: '600' },
  statsRow: { flexDirection: 'row', gap: 8, marginTop: 16 },
  heroStat: { flex: 1, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 14, paddingVertical: 9, alignItems: 'center' },
  heroStatValue: { color: '#fff', fontSize: 12.5, fontFamily: fonts.medium, fontWeight: '800' },
  heroStatLabel: { color: 'rgba(255,255,255,0.55)', fontSize: 8.5, marginTop: 2, fontFamily: fonts.sans },
  muted: { fontSize: 12, color: colors.muted, lineHeight: 18, fontFamily: fonts.sans },
  rowCard: { flexDirection: 'row', alignItems: 'center', gap: 11, backgroundColor: colors.surface, borderRadius: 20, borderWidth: 1, borderColor: colors.line, padding: 13, ...shadow.soft },
  rowIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: colors.goldSoft, alignItems: 'center', justifyContent: 'center' },
  rowTitle: { fontSize: 13.5, color: colors.ink, fontFamily: fonts.medium, fontWeight: '700' },
  rowSub: { fontSize: 11, color: colors.muted, marginTop: 2, fontFamily: fonts.sans },
  infoCard: { backgroundColor: colors.surface, borderRadius: 22, borderWidth: 1, borderColor: colors.line, padding: 15, ...shadow.soft },
  historyRow: { flexDirection: 'row', alignItems: 'center', gap: 9, paddingVertical: 10 },
  historyIcon: { width: 30, height: 30, borderRadius: 10, backgroundColor: colors.surfaceWarm, alignItems: 'center', justifyContent: 'center' },
  historyTitle: { fontSize: 11.5, color: colors.ink, fontFamily: fonts.medium, fontWeight: '700' },
  historySub: { fontSize: 9.5, color: colors.muted, marginTop: 2, fontFamily: fonts.sans },
  historyPts: { fontSize: 12.5, fontFamily: fonts.medium, fontWeight: '800' },
  card: { backgroundColor: colors.surface, borderRadius: 22, borderWidth: 1, borderColor: colors.line, padding: 16, marginBottom: 12, ...shadow.soft },
  cardTitle: { fontFamily: fonts.display, fontSize: 19, fontWeight: '700', color: colors.ink, marginBottom: 10 },
  smallNote: { fontSize: 10.5, color: colors.muted, lineHeight: 16, marginTop: 8, fontFamily: fonts.sans },
  error: { color: colors.danger, fontSize: 11.5, backgroundColor: colors.dangerSoft, borderRadius: 10, padding: 9, marginTop: 9, fontFamily: fonts.sans },
  successBox: { backgroundColor: colors.successSoft, borderRadius: 13, padding: 11, marginTop: 10 },
  successTitle: { fontSize: 12.5, color: colors.ink, fontFamily: fonts.medium, fontWeight: '700' },
  successText: { fontSize: 11, color: colors.muted, marginTop: 3, fontFamily: fonts.sans },
  planCard: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.surface, borderRadius: 20, borderWidth: 1, borderColor: colors.line, padding: 14, ...shadow.soft },
  activePill: { backgroundColor: colors.successSoft, borderRadius: 999, paddingHorizontal: 9, paddingVertical: 5 },
  activeText: { color: colors.success, fontSize: 9, fontFamily: fonts.medium, fontWeight: '800', letterSpacing: 0.6 },
  codePill: { backgroundColor: colors.goldSoft, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  codeText: { color: colors.goldDark, fontSize: 10.5, fontFamily: fonts.medium, fontWeight: '800', letterSpacing: 0.6 },
  refLink: { fontSize: 11, color: colors.muted, marginTop: 9, lineHeight: 16, fontFamily: fonts.sans },
  miniStats: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  miniStat: { flexBasis: '47%', flexGrow: 1, backgroundColor: colors.surfaceWarm, borderRadius: 14, borderWidth: 1, borderColor: colors.line, padding: 10 },
  miniVal: { fontSize: 13.5, color: colors.ink, fontFamily: fonts.medium, fontWeight: '800' },
  miniLabel: { fontSize: 9.5, color: colors.muted, marginTop: 2, fontFamily: fonts.sans },
});
