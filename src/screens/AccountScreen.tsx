import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, fonts, radius, shadow } from '../theme';
import { useStore } from '../store/StoreContext';
import { Logo, PrimaryButton } from '../components/ui';

export function AccountScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const { user, orders, wishlist, cartCount, addresses, logout, toast } = useStore();
  const initials = user?.name ? user.name.split(/\s+/).slice(0, 2).map(s => s[0]).join('').toUpperCase() : 'Q';

  const signOut = async () => {
    await logout();
    toast('Signed out');
    navigation.navigate('HomeTab');
  };

  const MenuRow = ({ icon, title, subtitle, onPress, danger = false }: { icon: string; title: string; subtitle?: string; onPress: () => void; danger?: boolean }) => (
    <Pressable style={({ pressed }) => [styles.menuRow, { opacity: pressed ? 0.7 : 1 }]} onPress={onPress}>
      <View style={[styles.menuIcon, danger && { backgroundColor: colors.dangerSoft }]}>
        <Ionicons name={icon as any} size={19} color={danger ? colors.danger : colors.goldDark} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.menuTitle, danger && { color: colors.danger }]}>{title}</Text>
        {subtitle ? <Text style={styles.menuSub}>{subtitle}</Text> : null}
      </View>
      <Ionicons name="chevron-forward" size={17} color={colors.faint} />
    </Pressable>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top + 10 }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 124 }}>
        <View style={styles.head}>
          <View>
            <Text style={styles.eyebrow}>YOUR SPACE</Text>
            <Text style={styles.title}>Account</Text>
          </View>
          <Logo compact />
        </View>

        <View style={styles.heroCard}>
          <View style={styles.heroGlow} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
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
                    <Text style={styles.memberText}>QVANTO MEMBER</Text>
                  </View>
                </>
              ) : (
                <>
                  <Text style={styles.userName}>Welcome to Qvanto</Text>
                  <Text style={styles.userEmail}>Sign in for orders, offers and faster checkout.</Text>
                </>
              )}
            </View>
          </View>
          {!user ? (
            <PrimaryButton label="Sign in / Create account" icon="log-in-outline" onPress={() => navigation.navigate('Auth', { redirect: 'Home' })} style={{ marginTop: 18 }} />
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
          </View>
        ) : null}

        <Text style={styles.sectionLabel}>SHOPPING</Text>
        <View style={styles.menuCard}>
          <MenuRow icon="receipt-outline" title="My orders" subtitle={user ? `${orders.length} order${orders.length === 1 ? '' : 's'} placed` : 'Sign in to view'} onPress={() => navigation.navigate(user ? 'Orders' : 'Auth', user ? undefined : { redirect: 'Orders' })} />
          <View style={styles.menuDivider} />
          <MenuRow icon="heart-outline" title="Wishlist" subtitle={user ? `${wishlist.length} saved item${wishlist.length === 1 ? '' : 's'}` : 'Your favourites'} onPress={() => navigation.navigate('WishlistTab')} />
          <View style={styles.menuDivider} />
          <MenuRow icon="location-outline" title="Saved addresses" subtitle={user ? `${addresses.length} saved address${addresses.length === 1 ? '' : 'es'}` : 'Add one at checkout'} onPress={() => toast(user ? 'Manage your address during checkout' : 'Sign in to save addresses', 'info')} />
          <View style={styles.menuDivider} />
          <MenuRow icon="pricetag-outline" title="Offers & rewards" subtitle="Exclusive member benefits" onPress={() => navigation.navigate('Offers')} />
        </View>

        <Text style={styles.sectionLabel}>SUPPORT</Text>
        <View style={styles.menuCard}>
          <MenuRow icon="headset-outline" title="Help & support" subtitle="Tickets, replies & help centre" onPress={() => navigation.navigate(user ? 'Support' : 'Auth', user ? undefined : { redirect: 'Support' })} />
          <View style={styles.menuDivider} />
          <MenuRow icon="shield-checkmark-outline" title="Privacy & security" subtitle="Your data, protected" onPress={() => toast('Your account data is secure with Qvanto', 'info')} />
          {user ? (
            <>
              <View style={styles.menuDivider} />
              <MenuRow icon="log-out-outline" title="Sign out" onPress={signOut} danger />
            </>
          ) : null}
        </View>

        <View style={styles.footer}>
          <Logo compact />
          <Text style={styles.footerText}>Qvanto Customer App · v1.0.1</Text>
          <Text style={styles.footerSub}>Verified sellers · GST invoices · Easy returns</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 16 },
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
  statsRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  statCard: { flex: 1, backgroundColor: colors.surface, borderRadius: 18, borderWidth: 1, borderColor: colors.line, alignItems: 'center', paddingVertical: 14, ...shadow.soft },
  statNum: { fontFamily: fonts.medium, fontSize: 18, fontWeight: '800', color: colors.ink, marginTop: 6 },
  statLabel: { fontSize: 10.5, color: colors.muted, marginTop: 2, fontFamily: fonts.sans },
  sectionLabel: { fontSize: 10, letterSpacing: 1.6, color: colors.goldDark, fontFamily: fonts.medium, fontWeight: '800', marginTop: 24, marginBottom: 9, marginLeft: 4 },
  menuCard: { backgroundColor: colors.surface, borderRadius: 22, borderWidth: 1, borderColor: colors.line, overflow: 'hidden', ...shadow.soft },
  menuRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 14 },
  menuIcon: { width: 38, height: 38, borderRadius: 13, backgroundColor: colors.goldSoft, alignItems: 'center', justifyContent: 'center' },
  menuTitle: { fontSize: 13.5, color: colors.ink, fontFamily: fonts.medium, fontWeight: '700' },
  menuSub: { fontSize: 10.5, color: colors.muted, marginTop: 2, fontFamily: fonts.sans },
  menuDivider: { height: 1, backgroundColor: colors.line, marginLeft: 66 },
  footer: { alignItems: 'center', marginTop: 30, paddingBottom: 8 },
  footerText: { fontSize: 11, color: colors.muted, marginTop: 7, fontFamily: fonts.sans },
  footerSub: { fontSize: 10, color: colors.faint, marginTop: 3, fontFamily: fonts.sans },
});
