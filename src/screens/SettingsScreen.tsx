import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, fonts, shadow } from '../theme';
import { useStore } from '../store/StoreContext';
import { Logo, PageHeader, PrimaryButton } from '../components/ui';

const APP_VERSION = '1.0.2';

export function SettingsScreen() {
  const navigation = useNavigation<any>();
  const { user, orders, addresses, unreadCount, compareIds, logout, toast } = useStore();

  const Row = ({ icon, title, subtitle, onPress, badge, danger = false }: { icon: string; title: string; subtitle?: string; onPress: () => void; badge?: string | number; danger?: boolean }) => (
    <Pressable style={({ pressed }) => [styles.row, { opacity: pressed ? 0.72 : 1 }]} onPress={onPress}>
      <View style={[styles.rowIcon, danger && { backgroundColor: colors.dangerSoft }]}>
        <Ionicons name={icon as any} size={18} color={danger ? colors.danger : colors.goldDark} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.rowTitle, danger && { color: colors.danger }]}>{title}</Text>
        {subtitle ? <Text style={styles.rowSub}>{subtitle}</Text> : null}
      </View>
      {badge ? <View style={styles.badge}><Text style={styles.badgeText}>{badge}</Text></View> : null}
      <Ionicons name="chevron-forward" size={16} color={colors.faint} />
    </Pressable>
  );

  const signOut = async () => {
    await logout();
    toast('Signed out');
    navigation.reset({ index: 0, routes: [{ name: 'Home' }] });
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <PageHeader title="Settings" subtitle="PREFERENCES & ACCOUNT" onBack={() => navigation.goBack()} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 60 }}>
        <View style={styles.hero}>
          <View style={styles.heroGlow} />
          {user ? (
            <>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View style={styles.avatar}><Text style={styles.avatarText}>{String(user.name || 'Q').slice(0, 1).toUpperCase()}</Text></View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.heroName}>{user.name || 'Qvanto member'}</Text>
                  <Text style={styles.heroEmail} numberOfLines={1}>{user.email}</Text>
                </View>
              </View>
              <Pressable onPress={() => navigation.navigate('Profile')} style={styles.heroBtn}>
                <Ionicons name="person-outline" size={14} color={colors.goldLight} />
                <Text style={styles.heroBtnText}>Edit profile & security</Text>
              </Pressable>
            </>
          ) : (
            <>
              <Text style={styles.heroTitle}>Your Qvanto, your way.</Text>
              <Text style={styles.heroSub}>Sign in or create a separate account to unlock orders, rewards, saved addresses and personalised settings.</Text>
              <View style={{ flexDirection: 'row', gap: 9, marginTop: 14 }}>
                <PrimaryButton label="Sign in" small onPress={() => navigation.navigate('Login')} style={{ flex: 1 }} />
                <PrimaryButton label="Create account" variant="outline" small onPress={() => navigation.navigate('Register')} style={{ flex: 1 }} textStyle={{ color: '#fff' }} />
              </View>
            </>
          )}
        </View>

        <Text style={styles.sectionLabel}>DISCOVER</Text>
        <View style={styles.card}>
          <Row icon="sparkles-outline" title="Discover stories" subtitle="Curated edits, creators and trending picks" onPress={() => navigation.navigate('Discover')} />
          <View style={styles.divider} />
          <Row icon="albums-outline" title="Collections" subtitle="Shop curated categories & sections" onPress={() => navigation.navigate('Collections')} />
          <View style={styles.divider} />
          <Row icon="storefront-outline" title="Verified vendors" subtitle="Browse trusted marketplace partners" onPress={() => navigation.navigate('Vendors')} />
          <View style={styles.divider} />
          <Row icon="git-compare-outline" title="Compare products" subtitle={compareIds.length ? `${compareIds.length} product${compareIds.length === 1 ? '' : 's'} selected` : 'Compare up to 4 products side by side'} onPress={() => navigation.navigate('Compare')} />
        </View>

        <Text style={styles.sectionLabel}>ACCOUNT</Text>
        <View style={styles.card}>
          <Row icon="person-outline" title="Profile & security" subtitle={user ? 'Name, email, mobile, password, sessions' : 'Sign in to manage your profile'} onPress={() => navigation.navigate(user ? 'Profile' : 'Login', user ? undefined : { redirect: 'Profile' })} />
          <View style={styles.divider} />
          <Row icon="receipt-outline" title="My orders" subtitle={user ? `${orders.length} order${orders.length === 1 ? '' : 's'} placed` : 'Sign in to view orders'} onPress={() => navigation.navigate(user ? 'Orders' : 'Login', user ? undefined : { redirect: 'Orders' })} />
          <View style={styles.divider} />
          <Row icon="location-outline" title="Saved addresses" subtitle={user ? `${addresses.length} saved address${addresses.length === 1 ? '' : 'es'}` : 'Manage delivery addresses'} onPress={() => navigation.navigate(user ? 'Addresses' : 'Login', user ? undefined : { redirect: 'Addresses' })} />
          <View style={styles.divider} />
          <Row icon="refresh-circle-outline" title="Returns & refunds" subtitle="Request returns and track status" onPress={() => navigation.navigate(user ? 'Returns' : 'Login', user ? undefined : { redirect: 'Returns' })} />
          <View style={styles.divider} />
          <Row icon="gift-outline" title="Rewards & Wallet" subtitle="Points, vouchers, gift cards, membership" onPress={() => navigation.navigate(user ? 'Rewards' : 'Login', user ? undefined : { redirect: 'Rewards' })} />
          <View style={styles.divider} />
          <Row icon="notifications-outline" title="Notifications & preferences" subtitle="Updates, channel preferences and offers" badge={unreadCount > 0 ? unreadCount : undefined} onPress={() => navigation.navigate('Notifications')} />
        </View>

        <Text style={styles.sectionLabel}>HELP & POLICIES</Text>
        <View style={styles.card}>
          <Row icon="headset-outline" title="Help & support" subtitle="Tickets, conversations and help centre" onPress={() => navigation.navigate(user ? 'Support' : 'Login', user ? undefined : { redirect: 'Support' })} />
          <View style={styles.divider} />
          <Row icon="pricetag-outline" title="Offers & privileges" subtitle="Member-only offers and coupons" onPress={() => navigation.navigate('Offers')} />
          <View style={styles.divider} />
          <Row icon="shield-checkmark-outline" title="Privacy Policy" subtitle="How Qvanto protects your data" onPress={() => navigation.navigate('Legal', { slug: 'privacy', title: 'Privacy Policy' })} />
          <View style={styles.divider} />
          <Row icon="document-text-outline" title="Terms of Service" subtitle="Marketplace terms and conditions" onPress={() => navigation.navigate('Legal', { slug: 'terms', title: 'Terms of Service' })} />
          <View style={styles.divider} />
          <Row icon="cube-outline" title="Shipping Policy" subtitle="Delivery timelines and charges" onPress={() => navigation.navigate('Legal', { slug: 'shipping', title: 'Shipping Policy' })} />
          <View style={styles.divider} />
          <Row icon="return-down-back-outline" title="Returns & Refund Policy" subtitle="7-day easy returns and refunds" onPress={() => navigation.navigate('Legal', { slug: 'refunds', title: 'Returns & Refund Policy' })} />
        </View>

        {user ? (
          <View style={{ marginTop: 20 }}>
            <PrimaryButton label="Sign out" variant="ghost" icon="log-out-outline" onPress={signOut} style={{ borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface }} textStyle={{ color: colors.danger }} />
          </View>
        ) : null}

        <View style={styles.footer}>
          <Logo compact />
          <Text style={styles.footerText}>Qvanto Customer App · v{APP_VERSION}</Text>
          <Text style={styles.footerSub}>Curated marketplace · Secure payments · Verified sellers</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.dark, borderRadius: 24, padding: 18, overflow: 'hidden', ...shadow.card },
  heroGlow: { position: 'absolute', width: 170, height: 170, borderRadius: 85, backgroundColor: 'rgba(183,139,95,0.22)', top: -70, right: -40 },
  avatar: { width: 46, height: 46, borderRadius: 23, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontFamily: fonts.display, fontSize: 20, fontWeight: '700' },
  heroName: { color: '#fff', fontFamily: fonts.display, fontSize: 20, fontWeight: '700' },
  heroEmail: { color: 'rgba(255,255,255,0.6)', fontSize: 11.5, marginTop: 3, fontFamily: fonts.sans },
  heroBtn: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,255,255,0.10)', borderRadius: 999, paddingHorizontal: 11, paddingVertical: 7, marginTop: 13 },
  heroBtnText: { color: colors.goldLight, fontSize: 11, fontFamily: fonts.medium, fontWeight: '700' },
  heroTitle: { color: '#fff', fontFamily: fonts.display, fontSize: 25, fontWeight: '700', lineHeight: 30 },
  heroSub: { color: 'rgba(255,255,255,0.66)', fontSize: 11.5, lineHeight: 17, marginTop: 6, fontFamily: fonts.sans },
  sectionLabel: { fontSize: 10, letterSpacing: 1.6, color: colors.goldDark, fontFamily: fonts.medium, fontWeight: '800', marginTop: 22, marginBottom: 9, marginLeft: 3 },
  card: { backgroundColor: colors.surface, borderRadius: 22, borderWidth: 1, borderColor: colors.line, overflow: 'hidden', ...shadow.soft },
  row: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingHorizontal: 14, paddingVertical: 13 },
  rowIcon: { width: 36, height: 36, borderRadius: 12, backgroundColor: colors.goldSoft, alignItems: 'center', justifyContent: 'center' },
  rowTitle: { fontSize: 13, color: colors.ink, fontFamily: fonts.medium, fontWeight: '700' },
  rowSub: { fontSize: 10.5, color: colors.muted, marginTop: 2, lineHeight: 15, fontFamily: fonts.sans },
  divider: { height: 1, backgroundColor: colors.line, marginLeft: 61 },
  badge: { backgroundColor: colors.gold, borderRadius: 999, minWidth: 19, height: 19, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5 },
  badgeText: { color: '#fff', fontSize: 9.5, fontFamily: fonts.medium, fontWeight: '800' },
  footer: { alignItems: 'center', marginTop: 28, paddingBottom: 8 },
  footerText: { fontSize: 11, color: colors.muted, marginTop: 7, fontFamily: fonts.sans },
  footerSub: { fontSize: 10, color: colors.faint, marginTop: 3, fontFamily: fonts.sans },
});
