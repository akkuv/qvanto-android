import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, fonts, shadow } from '../theme';
import { useStore } from '../store/StoreContext';
import { Logo, PrimaryButton } from '../components/ui';

export function AccountScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const { user, orders, wishlist, cartCount, addresses, notifications, unreadCount, compareIds, logout, toast } = useStore();
  const initials = user?.name ? user.name.split(/\s+/).slice(0, 2).map(s => s[0]).join('').toUpperCase() : 'Q';

  const signOut = async () => {
    await logout();
    toast('Signed out');
    navigation.navigate('HomeTab');
  };

  const MenuRow = ({ icon, title, subtitle, onPress, danger = false, badge }: { icon: string; title: string; subtitle?: string; onPress: () => void; danger?: boolean; badge?: string | number }) => (
    <Pressable style={({ pressed }) => [styles.menuRow, { opacity: pressed ? 0.7 : 1 }]} onPress={onPress}>
      <View style={[styles.menuIcon, danger && { backgroundColor: colors.dangerSoft }]}>
        <Ionicons name={icon as any} size={19} color={danger ? colors.danger : colors.goldDark} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.menuTitle, danger && { color: colors.danger }]}>{title}</Text>
        {subtitle ? <Text style={styles.menuSub}>{subtitle}</Text> : null}
      </View>
      {badge ? <View style={styles.rowBadge}><Text style={styles.rowBadgeText}>{badge}</Text></View> : null}
      <Ionicons name="chevron-forward" size={17} color={colors.faint} />
    </Pressable>
  );

  const quick = [
    { icon: 'sparkles-outline', label: 'Discover', color: '#B78B5F', onPress: () => navigation.navigate('Discover') },
    { icon: 'albums-outline', label: 'Collections', color: '#7E5B3C', onPress: () => navigation.navigate('Collections') },
    { icon: 'gift-outline', label: 'Rewards', color: '#2E7D5B', onPress: () => navigation.navigate(user ? 'Rewards' : 'Login', user ? undefined : { redirect: 'Rewards' }) },
    { icon: 'git-compare-outline', label: 'Compare', color: '#315F9B', onPress: () => navigation.navigate('Compare') },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top + 10 }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 124 }}>
        <View style={styles.head}>
          <View>
            <Text style={styles.eyebrow}>YOUR SPACE</Text>
            <Text style={styles.title}>Account</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Pressable onPress={() => navigation.navigate('Settings')} style={styles.settingsBtn} accessibilityLabel="Settings">
              <Ionicons name="settings-outline" size={19} color={colors.ink} />
            </Pressable>
            <Logo compact />
          </View>
        </View>

        <View style={styles.heroCard}>
          <View style={styles.heroGlow} />
          <Pressable style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }} onPress={() => navigation.navigate(user ? 'Profile' : 'Login', user ? undefined : { redirect: 'Home' })}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <View style={{ flex: 1 }}>
              {user ? (
                <>
                  <Text style={styles.userName}>{user.name}</Text>
                  <Text style={styles.userEmail} numberOfLines={1}>{user.email}</Text>
                  <View style={styles.memberPill}>
                    <Ionicons name="sparkles" size={11} color={colors.goldLight} />
                    <Text style={styles.memberText}>QVANTO MEMBER {user.phoneVerified ? '· VERIFIED' : ''}</Text>
                  </View>
                </>
              ) : (
                <>
                  <Text style={styles.userName}>Welcome to Qvanto</Text>
                  <Text style={styles.userEmail}>Sign in or create an account for orders, offers and faster checkout.</Text>
                </>
              )}
            </View>
            <Ionicons name="chevron-forward" size={18} color="rgba(255,255,255,0.55)" />
          </Pressable>
          {!user ? (
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
              <PrimaryButton label="Sign in" icon="log-in-outline" onPress={() => navigation.navigate('Login', { redirect: 'Home' })} style={{ flex: 1 }} small />
              <PrimaryButton label="Create account" variant="outline" icon="person-add-outline" onPress={() => navigation.navigate('Register', { redirect: 'Home' })} style={{ flex: 1, borderColor: 'rgba(255,255,255,0.35)' }} textStyle={{ color: '#fff' }} small />
            </View>
          ) : user.phone ? (
            <Text style={styles.phone}>+91 {user.phone}</Text>
          ) : null}
        </View>

        {user ? (
          <View style={styles.statsRow}>
            <Pressable style={styles.statCard} onPress={() => navigation.navigate('Orders')}>
              <Ionicons name="receipt-outline" size={20} color={colors.goldDark} />
              <Text style={styles.statNum}>{orders.length}</Text>
              <Text style={styles.statLabel}>Orders</Text>
            </Pressable>
            <Pressable style={styles.statCard} onPress={() => navigation.navigate('WishlistTab')}>
              <Ionicons name="heart-outline" size={20} color={colors.goldDark} />
              <Text style={styles.statNum}>{wishlist.length}</Text>
              <Text style={styles.statLabel}>Wishlist</Text>
            </Pressable>
            <Pressable style={styles.statCard} onPress={() => navigation.navigate('CartTab')}>
              <Ionicons name="bag-handle-outline" size={20} color={colors.goldDark} />
              <Text style={styles.statNum}>{cartCount}</Text>
              <Text style={styles.statLabel}>In bag</Text>
            </Pressable>
            <Pressable style={styles.statCard} onPress={() => navigation.navigate('Notifications')}>
              <Ionicons name="notifications-outline" size={20} color={colors.goldDark} />
              <Text style={styles.statNum}>{unreadCount}</Text>
              <Text style={styles.statLabel}>Alerts</Text>
            </Pressable>
          </View>
        ) : null}

        <View style={styles.quickRow}>
          {quick.map(q => (
            <Pressable key={q.label} style={styles.quickCard} onPress={q.onPress}>
              <View style={[styles.quickIcon, { backgroundColor: q.color + '18' }]}>
                <Ionicons name={q.icon as any} size={20} color={q.color} />
              </View>
              <Text style={styles.quickLabel}>{q.label}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.sectionLabel}>SHOPPING</Text>
        <View style={styles.menuCard}>
          <MenuRow icon="receipt-outline" title="My orders" subtitle={user ? `${orders.length} order${orders.length === 1 ? '' : 's'} placed` : 'Sign in to view'} onPress={() => navigation.navigate(user ? 'Orders' : 'Login', user ? undefined : { redirect: 'Orders' })} />
          <View style={styles.menuDivider} />
          <MenuRow icon="heart-outline" title="Wishlist" subtitle={user ? `${wishlist.length} saved item${wishlist.length === 1 ? '' : 's'}` : 'Your favourites'} onPress={() => navigation.navigate('WishlistTab')} />
          <View style={styles.menuDivider} />
          <MenuRow icon="location-outline" title="Saved addresses" subtitle={user ? `${addresses.length} saved address${addresses.length === 1 ? '' : 'es'}` : 'Sign in to manage addresses'} onPress={() => navigation.navigate(user ? 'Addresses' : 'Login', user ? undefined : { redirect: 'Addresses' })} />
          <View style={styles.menuDivider} />
          <MenuRow icon="pricetag-outline" title="Offers & privileges" subtitle="Exclusive member benefits" onPress={() => navigation.navigate('Offers')} />
          <View style={styles.menuDivider} />
          <MenuRow icon="gift-outline" title="Rewards & Wallet" subtitle="Points, vouchers, gift cards & membership" onPress={() => navigation.navigate(user ? 'Rewards' : 'Login', user ? undefined : { redirect: 'Rewards' })} />
          <View style={styles.menuDivider} />
          <MenuRow icon="git-compare-outline" title="Compare products" subtitle={compareIds.length ? `${compareIds.length} product${compareIds.length === 1 ? '' : 's'} selected` : 'Compare up to 4 products'} onPress={() => navigation.navigate('Compare')} />
        </View>

        <Text style={styles.sectionLabel}>SERVICES & SUPPORT</Text>
        <View style={styles.menuCard}>
          <MenuRow icon="refresh-circle-outline" title="Returns & refunds" subtitle="Request returns and track refund status" onPress={() => navigation.navigate(user ? 'Returns' : 'Login', user ? undefined : { redirect: 'Returns' })} />
          <View style={styles.menuDivider} />
          <MenuRow icon="notifications-outline" title="Notifications" subtitle={unreadCount ? `${unreadCount} unread update${unreadCount === 1 ? '' : 's'}` : 'Order updates, alerts & preferences'} badge={unreadCount > 0 ? unreadCount : undefined} onPress={() => navigation.navigate('Notifications')} />
          <View style={styles.menuDivider} />
          <MenuRow icon="headset-outline" title="Help & support" subtitle="Tickets, replies & help centre" onPress={() => navigation.navigate(user ? 'Support' : 'Login', user ? undefined : { redirect: 'Support' })} />
          <View style={styles.menuDivider} />
          <MenuRow icon="person-circle-outline" title="Profile & security" subtitle="Personal details, password, sessions, data" onPress={() => navigation.navigate(user ? 'Profile' : 'Login', user ? undefined : { redirect: 'Profile' })} />
        </View>

        <Text style={styles.sectionLabel}>EXPLORE & SETTINGS</Text>
        <View style={styles.menuCard}>
          <MenuRow icon="sparkles-outline" title="Discover" subtitle="Stories, curated edits & trending picks" onPress={() => navigation.navigate('Discover')} />
          <View style={styles.menuDivider} />
          <MenuRow icon="albums-outline" title="Collections" subtitle="Shop curated collections & sections" onPress={() => navigation.navigate('Collections')} />
          <View style={styles.menuDivider} />
          <MenuRow icon="storefront-outline" title="Verified vendors" subtitle="Explore trusted marketplace partners" onPress={() => navigation.navigate('Vendors')} />
          <View style={styles.menuDivider} />
          <MenuRow icon="settings-outline" title="Settings" subtitle="Preferences, policies, app info & more" onPress={() => navigation.navigate('Settings')} />
          {user ? (
            <>
              <View style={styles.menuDivider} />
              <MenuRow icon="log-out-outline" title="Sign out" onPress={signOut} danger />
            </>
          ) : null}
        </View>

        <View style={styles.footer}>
          <Logo compact />
          <Text style={styles.footerText}>Qvanto Customer App · v1.0.3</Text>
          <Text style={styles.footerSub}>Verified sellers · GST invoices · Easy returns</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 16 },
  settingsBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  eyebrow: { fontSize: 10, letterSpacing: 1.8, color: colors.goldDark, fontFamily: fonts.medium, fontWeight: '800', marginBottom: 3 },
  title: { fontFamily: fonts.display, fontSize: 28, fontWeight: '700', color: colors.ink, letterSpacing: -0.4 },
  heroCard: { backgroundColor: colors.dark, borderRadius: 26, padding: 20, overflow: 'hidden', ...shadow.card },
  heroGlow: { position: 'absolute', width: 180, height: 180, borderRadius: 90, backgroundColor: 'rgba(183,139,95,0.22)', top: -70, right: -40 },
  avatar: { width: 58, height: 58, borderRadius: 29, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'rgba(255,255,255,0.18)' },
  avatarText: { fontFamily: fonts.display, fontSize: 22, fontWeight: '700', color: '#fff' },
  userName: { color: '#fff', fontFamily: fonts.display, fontSize: 22, fontWeight: '700', lineHeight: 26 },
  userEmail: { color: 'rgba(255,255,255,0.62)', fontSize: 12, marginTop: 3, fontFamily: fonts.sans },
  memberPill: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.10)', borderRadius: 999, paddingHorizontal: 8, paddingVertical: 4, marginTop: 8 },
  memberText: { color: colors.goldLight, fontSize: 8.5, letterSpacing: 1.1, fontFamily: fonts.medium, fontWeight: '800' },
  phone: { color: 'rgba(255,255,255,0.55)', fontSize: 11.5, marginTop: 14, fontFamily: fonts.sans },
  statsRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  statCard: { flex: 1, backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.line, alignItems: 'center', paddingVertical: 11, ...shadow.soft },
  statNum: { fontFamily: fonts.medium, fontSize: 16, fontWeight: '800', color: colors.ink, marginTop: 4 },
  statLabel: { fontSize: 9.5, color: colors.muted, marginTop: 1, fontFamily: fonts.sans },
  quickRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  quickCard: { flex: 1, alignItems: 'center', backgroundColor: colors.surface, borderRadius: 18, borderWidth: 1, borderColor: colors.line, paddingVertical: 12, ...shadow.soft },
  quickIcon: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  quickLabel: { fontSize: 10.5, color: colors.ink, fontFamily: fonts.medium, fontWeight: '700', marginTop: 7 },
  sectionLabel: { fontSize: 10, letterSpacing: 1.6, color: colors.goldDark, fontFamily: fonts.medium, fontWeight: '800', marginTop: 24, marginBottom: 9, marginLeft: 4 },
  menuCard: { backgroundColor: colors.surface, borderRadius: 22, borderWidth: 1, borderColor: colors.line, overflow: 'hidden', ...shadow.soft },
  menuRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 14 },
  menuIcon: { width: 38, height: 38, borderRadius: 13, backgroundColor: colors.goldSoft, alignItems: 'center', justifyContent: 'center' },
  menuTitle: { fontSize: 13.5, color: colors.ink, fontFamily: fonts.medium, fontWeight: '700' },
  menuSub: { fontSize: 10.5, color: colors.muted, marginTop: 2, fontFamily: fonts.sans },
  menuDivider: { height: 1, backgroundColor: colors.line, marginLeft: 66 },
  rowBadge: { backgroundColor: colors.gold, borderRadius: 999, minWidth: 20, height: 20, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  rowBadgeText: { color: '#fff', fontSize: 9.5, fontFamily: fonts.medium, fontWeight: '800' },
  footer: { alignItems: 'center', marginTop: 30, paddingBottom: 8 },
  footerText: { fontSize: 11, color: colors.muted, marginTop: 7, fontFamily: fonts.sans },
  footerSub: { fontSize: 10, color: colors.faint, marginTop: 3, fontFamily: fonts.sans },
});
