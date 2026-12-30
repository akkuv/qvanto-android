import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, fonts, shadow } from '../theme';
import { useStore } from '../store/StoreContext';
import { EmptyState, LoadingView, PageHeader, PrimaryButton } from '../components/ui';

export function OffersScreen() {
  const navigation = useNavigation<any>();
  const { user, fetchOffers, toast } = useStore();
  const [offers, setOffers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let alive = true;
    if (!user) { setLoading(false); return; }
    fetchOffers().then((d: any) => {
      if (!alive) return;
      setOffers(Array.isArray(d?.offers) ? d.offers : []);
      setNotice(d?.notice || '');
    }).catch(() => { if (alive) setOffers([]); }).finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [fetchOffers, user]);

  if (!user) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <PageHeader title="Offers" subtitle="MEMBER PRIVILEGES" onBack={() => navigation.goBack()} />
        <EmptyState icon="pricetag-outline" title="Member-only offers" subtitle="Sign in to unlock personalised offers, coupons and rewards." actionLabel="Sign in" onAction={() => navigation.navigate('Auth', { redirect: 'Home' })} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <PageHeader title="Offers" subtitle="MEMBER PRIVILEGES" onBack={() => navigation.goBack()} />
      {loading ? <LoadingView label="Loading offers…" /> : (
        <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 50 }}>
          <View style={styles.hero}>
            <Text style={styles.eyebrow}>QVANTO PRIVILEGES</Text>
            <Text style={styles.heroTitle}>Thoughtful offers, just for you.</Text>
            <Text style={styles.heroSub}>Coupons and member rewards are applied automatically at checkout when eligible.</Text>
          </View>
          {offers.length === 0 ? (
            <EmptyState icon="pricetag-outline" title="No active offers right now" subtitle={notice || 'Check back soon for new member-only savings.'} actionLabel="Continue shopping" onAction={() => navigation.navigate('Home', { screen: 'HomeTab' })} />
          ) : offers.map((o, idx) => (
            <View key={idx} style={styles.card}>
              <View style={styles.icon}><Ionicons name="gift-outline" size={20} color={colors.goldDark} /></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>{o.title || 'Special offer'}</Text>
                <Text style={styles.desc}>{o.message || o.description || ''}</Text>
                {o.couponCode ? <Text style={styles.code}>{o.couponCode}</Text> : null}
              </View>
            </View>
          ))}
          <PrimaryButton label="Browse products" variant="dark" onPress={() => navigation.navigate('Home', { screen: 'ExploreTab' })} style={{ marginTop: 16 }} />
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.dark, borderRadius: 24, padding: 20, marginBottom: 16, ...shadow.card },
  eyebrow: { color: colors.goldLight, fontSize: 9.5, letterSpacing: 1.6, fontFamily: fonts.medium, fontWeight: '800', marginBottom: 7 },
  heroTitle: { color: '#fff', fontFamily: fonts.display, fontSize: 24, fontWeight: '700', lineHeight: 29 },
  heroSub: { color: 'rgba(255,255,255,0.65)', fontSize: 12, lineHeight: 18, marginTop: 8, fontFamily: fonts.sans },
  card: { flexDirection: 'row', gap: 12, backgroundColor: colors.surface, borderRadius: 20, borderWidth: 1, borderColor: colors.line, padding: 15, marginBottom: 10, ...shadow.soft },
  icon: { width: 42, height: 42, borderRadius: 14, backgroundColor: colors.goldSoft, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 13.5, color: colors.ink, fontFamily: fonts.medium, fontWeight: '700' },
  desc: { fontSize: 11.5, color: colors.muted, lineHeight: 17, marginTop: 3, fontFamily: fonts.sans },
  code: { alignSelf: 'flex-start', marginTop: 7, backgroundColor: colors.goldSoft, color: colors.goldDark, fontSize: 10.5, letterSpacing: 1, fontFamily: fonts.medium, fontWeight: '800', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
});
