import React, { useMemo, useState } from 'react';
import {
  Pressable, RefreshControl, ScrollView, StyleSheet, Text, View, useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, fonts, radius, shadow, categoryImage, discountPercent } from '../theme';
import { useStore } from '../store/StoreContext';
import { Logo, SectionHeading, IconButton, RemoteImage, LoadingView, ErrorView } from '../components/ui';
import { ProductCard } from '../components/ProductCard';

export function HomeScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const { width } = useWindowDimensions();
  const { products, cms, catalog, user, unreadCount, loading, error, refresh, refreshing } = useStore();
  const [showAllDeals, setShowAllDeals] = useState(false);

  const categories = useMemo(() => {
    const list = catalog.categories?.length ? catalog.categories : ['Electronics', 'Fashion', 'Beauty', 'Furniture'];
    return list.slice(0, 8);
  }, [catalog.categories]);

  const deals = useMemo(
    () => [...products].filter(p => discountPercent(p) > 0).sort((a, b) => discountPercent(b) - discountPercent(a)).slice(0, 8),
    [products],
  );
  const trending = useMemo(
    () => [...products].sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0)).slice(0, 6),
    [products],
  );
  const curated = useMemo(() => products.slice(0, 4), [products]);
  const collections = useMemo(() => (catalog.collections || []).slice(0, 6), [catalog.collections]);

  if (loading && !products.length) return <LoadingView label="Curating your store…" />;
  if (error && !products.length) return <ErrorView message={error} onRetry={refresh} />;

  const heroImage = cms.heroImage || '/assets/img/hero/hero-banner.webp';
  const promoImage = cms.promoImage || '/assets/img/hero/promo-banner.webp';
  const gridWidth = (width - 40 - 14) / 2;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 124 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.gold} colors={[colors.gold]} />}
      >
        <View style={[styles.topBar, { paddingTop: insets.top + 12 }]}>
          <View>
            <Logo />
            <View style={styles.locationRow}>
              <Ionicons name="location-outline" size={12} color={colors.goldDark} />
              <Text style={styles.locationText}>Deliver to Mumbai · 400001</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <IconButton name="sparkles-outline" onPress={() => navigation.navigate('Discover')} />
            <View>
              <IconButton name="notifications-outline" onPress={() => navigation.navigate('Notifications')} />
              {unreadCount > 0 ? <View style={styles.bellDot}><Text style={styles.bellDotText}>{unreadCount > 9 ? '9+' : unreadCount}</Text></View> : null}
            </View>
            <Pressable onPress={() => navigation.navigate('AccountTab')} style={styles.avatar}>
              {user?.name ? <Text style={styles.avatarText}>{user.name.trim().slice(0, 1).toUpperCase()}</Text> : <Ionicons name="person-outline" size={18} color={colors.ink} />}
            </Pressable>
          </View>
        </View>

        {/* Editorial hero */}
        <View style={[styles.hero, { height: Math.min(330, width * 0.9) }]}>
          <RemoteImage path={heroImage} style={StyleSheet.absoluteFill} />
          <View style={styles.heroOverlay} />
          <View style={styles.heroContent}>
            <View style={styles.heroBadge}><Text style={styles.heroBadgeText}>{String(cms.heroKicker || 'QVANTO EDIT').toUpperCase()}</Text></View>
            <Text style={styles.heroTitle}>{String(cms.heroTitle || 'More Than Shopping.\nIt’s a Lifestyle.').replace(/\\n/g, '\n')}</Text>
            <Text style={styles.heroSub} numberOfLines={2}>{cms.heroSubtitle || 'Discover handpicked products from trusted sellers across India.'}</Text>
            <Pressable style={styles.heroCta} onPress={() => navigation.navigate('ExploreTab')}>
              <Text style={styles.heroCtaText}>{cms.heroCtaLabel || 'Explore collection'}</Text>
              <Ionicons name="arrow-forward" size={14} color={colors.ink} />
            </Pressable>
          </View>
        </View>

        {/* Search pill */}
        <Pressable style={styles.searchPill} onPress={() => navigation.navigate('ExploreTab')}>
          <Ionicons name="search" size={19} color={colors.muted} />
          <Text style={styles.searchText}>Search products, brands & categories</Text>
          <View style={styles.filterDot}><Ionicons name="options-outline" size={17} color={colors.goldDark} /></View>
        </Pressable>

        {/* Quick access */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 9, paddingTop: 14 }}>
          {[
            { icon: 'sparkles-outline', label: 'Discover', onPress: () => navigation.navigate('Discover') },
            { icon: 'albums-outline', label: 'Collections', onPress: () => navigation.navigate('Collections') },
            { icon: 'storefront-outline', label: 'Vendors', onPress: () => navigation.navigate('Vendors') },
            { icon: 'git-compare-outline', label: 'Compare', onPress: () => navigation.navigate('Compare') },
            { icon: 'gift-outline', label: 'Rewards', onPress: () => navigation.navigate(user ? 'Rewards' : 'Login', user ? undefined : { redirect: 'Rewards' }) },
            { icon: 'headset-outline', label: 'Support', onPress: () => navigation.navigate(user ? 'Support' : 'Login', user ? undefined : { redirect: 'Support' }) },
          ].map(item => (
            <Pressable key={item.label} style={styles.quickPill} onPress={item.onPress}>
              <View style={styles.quickIcon}><Ionicons name={item.icon as any} size={16} color={colors.goldDark} /></View>
              <Text style={styles.quickLabel}>{item.label}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Categories */}
        <SectionHeading title="Shop by category" eyebrow="Curated departments" action="All" onAction={() => navigation.navigate('ExploreTab')} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}>
          {categories.map(cat => (
            <Pressable
              key={cat}
              style={styles.catItem}
              onPress={() => navigation.navigate('Category', { slug: cat.toLowerCase().replace(/[^a-z0-9]+/g, '-') })}
            >
              <View style={styles.catImageWrap}>
                <RemoteImage path={categoryImage(cat)} style={StyleSheet.absoluteFill} />
                <View style={styles.catImageOverlay} />
                <Text style={styles.catInitial}>{cat.slice(0, 1)}</Text>
              </View>
              <Text style={styles.catLabel} numberOfLines={1}>{cat.replace(' & ', ' &\n')}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Curated grid */}
        <SectionHeading title="Curated for you" eyebrow={greeting} action="See all" onAction={() => navigation.navigate('ExploreTab')} />
        <View style={styles.grid}>
          {curated.map(p => <ProductCard key={p.id} product={p} width={gridWidth} />)}
        </View>

        {/* Deals horizontal */}
        {deals.length > 0 ? (
          <>
            <SectionHeading title="Deals of the day" eyebrow="Limited-time prices" action="View deals" onAction={() => navigation.navigate('ExploreTab', { filter: 'deals' })} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}>
              {deals.slice(0, showAllDeals ? 8 : 4).map(p => <ProductCard key={p.id} product={p} width={170} horizontal />)}
            </ScrollView>
          </>
        ) : null}

        {/* Promo banner */}
        <Pressable style={styles.promo} onPress={() => navigation.navigate('Category', { slug: 'electronics' })}>
          <RemoteImage path={promoImage} style={StyleSheet.absoluteFill} />
          <View style={styles.promoOverlay} />
          <View style={styles.promoContent}>
            <Text style={styles.promoEyebrow}>{cms.promoEyebrow || 'QVANTO EDIT'}</Text>
            <Text style={styles.promoTitle}>{cms.promoTitle || 'Curated brands. Verified sellers. Effortless delivery.'}</Text>
            <Text style={styles.promoSub} numberOfLines={2}>{cms.promoSubtitle || 'Secure payments, easy returns and GST invoices on every order.'}</Text>
            <View style={styles.promoBadge}><Text style={styles.promoBadgeText}>{cms.promoBadge || 'Free shipping over ₹999'}</Text></View>
          </View>
        </Pressable>

        {/* Trending grid */}
        <SectionHeading title="Trending now" eyebrow="Loved by shoppers" action="Explore" onAction={() => navigation.navigate('ExploreTab')} />
        <View style={styles.grid}>
          {trending.map(p => <ProductCard key={p.id} product={p} width={gridWidth} />)}
        </View>

        {/* Collections */}
        {collections.length > 0 ? (
          <>
            <SectionHeading title="Editorial collections" eyebrow="Shop the story" action="View all" onAction={() => navigation.navigate('Collections')} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}>
              {collections.map(col => (
                <Pressable
                  key={String(col.id || col.slug)}
                  style={styles.collectionCard}
                  onPress={() => navigation.navigate('Category', { slug: String(col.category || col.title || '').toLowerCase().replace(/[^a-z0-9]+/g, '-') })}
                >
                  <RemoteImage path={col.image || categoryImage(col.category)} style={StyleSheet.absoluteFill} />
                  <View style={styles.collectionOverlay} />
                  <View style={{ padding: 14 }}>
                    <Text style={styles.collectionTitle} numberOfLines={2}>{col.title}</Text>
                    <Text style={styles.collectionSub} numberOfLines={2}>{col.description}</Text>
                  </View>
                </Pressable>
              ))}
            </ScrollView>
          </>
        ) : null}

        <View style={styles.footerNote}>
          <Logo compact />
          <Text style={styles.footerText}>Verified sellers · GST invoices · 7-day easy returns</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingBottom: 16 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  locationText: { fontSize: 10.5, color: colors.muted, fontFamily: fonts.medium, letterSpacing: 0.2 },
  avatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.goldSoft, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.line },
  avatarText: { fontFamily: fonts.display, fontSize: 18, fontWeight: '700', color: colors.goldDark },
  hero: { marginHorizontal: 20, borderRadius: 28, overflow: 'hidden', backgroundColor: colors.dark, ...shadow.card },
  heroOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(15,12,9,0.48)' },
  heroContent: { flex: 1, justifyContent: 'flex-end', padding: 22 },
  heroBadge: { alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.14)', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5, marginBottom: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)' },
  heroBadgeText: { color: colors.goldLight, fontSize: 9, letterSpacing: 1.5, fontFamily: fonts.medium, fontWeight: '800' },
  heroTitle: { color: '#fff', fontFamily: fonts.display, fontSize: 30, lineHeight: 35, fontWeight: '700', letterSpacing: -0.5 },
  heroSub: { color: 'rgba(255,255,255,0.78)', fontSize: 12.5, lineHeight: 18, marginTop: 8, fontFamily: fonts.sans, maxWidth: '88%' },
  heroCta: { marginTop: 16, alignSelf: 'flex-start', backgroundColor: '#fff', borderRadius: 999, paddingHorizontal: 16, paddingVertical: 11, flexDirection: 'row', alignItems: 'center', gap: 7 },
  heroCtaText: { color: colors.ink, fontSize: 12.5, fontFamily: fonts.medium, fontWeight: '700' },
  searchPill: {
    marginHorizontal: 20, marginTop: -22, backgroundColor: colors.surface, borderRadius: 18, height: 54,
    paddingLeft: 16, paddingRight: 8, flexDirection: 'row', alignItems: 'center', ...shadow.card, borderWidth: 1, borderColor: colors.line,
  },
  searchText: { flex: 1, marginLeft: 10, fontSize: 13.5, color: colors.muted, fontFamily: fonts.sans },
  filterDot: { width: 38, height: 38, borderRadius: 13, backgroundColor: colors.goldSoft, alignItems: 'center', justifyContent: 'center' },
  catItem: { width: 78, alignItems: 'center' },
  catImageWrap: { width: 72, height: 72, borderRadius: 24, overflow: 'hidden', backgroundColor: colors.sand, alignItems: 'center', justifyContent: 'center' },
  catImageOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(20,16,12,0.28)' },
  catInitial: { color: '#fff', fontFamily: fonts.display, fontSize: 26, fontWeight: '700' },
  catLabel: { fontSize: 11, color: colors.inkSoft, fontFamily: fonts.medium, fontWeight: '600', textAlign: 'center', marginTop: 8, lineHeight: 15 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 20, gap: 14, rowGap: 22 },
  promo: { marginHorizontal: 20, marginTop: 28, borderRadius: 26, overflow: 'hidden', minHeight: 220, backgroundColor: colors.darkCard, ...shadow.card },
  promoOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(18,14,10,0.66)' },
  promoContent: { padding: 22, minHeight: 220, justifyContent: 'flex-end' },
  promoEyebrow: { color: colors.goldLight, fontSize: 9.5, letterSpacing: 1.6, fontFamily: fonts.medium, fontWeight: '800', marginBottom: 8 },
  promoTitle: { color: '#fff', fontFamily: fonts.display, fontSize: 23, lineHeight: 28, fontWeight: '700' },
  promoSub: { color: 'rgba(255,255,255,0.72)', fontSize: 12, lineHeight: 18, marginTop: 8, fontFamily: fonts.sans },
  promoBadge: { alignSelf: 'flex-start', marginTop: 13, backgroundColor: colors.gold, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  promoBadgeText: { color: '#fff', fontSize: 10.5, fontFamily: fonts.medium, fontWeight: '700' },
  collectionCard: { width: 230, height: 150, borderRadius: 24, overflow: 'hidden', backgroundColor: colors.sand, justifyContent: 'flex-end' },
  collectionOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(18,14,10,0.48)' },
  collectionTitle: { color: '#fff', fontFamily: fonts.display, fontSize: 18, fontWeight: '700', lineHeight: 22 },
  collectionSub: { color: 'rgba(255,255,255,0.72)', fontSize: 10.5, marginTop: 4, lineHeight: 14, fontFamily: fonts.sans },
  bellDot: { position: 'absolute', top: -3, right: -3, minWidth: 17, height: 17, borderRadius: 9, backgroundColor: colors.danger, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3, borderWidth: 1.5, borderColor: colors.bg },
  bellDotText: { color: '#fff', fontSize: 8, fontFamily: fonts.medium, fontWeight: '800' },
  quickPill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 999, paddingLeft: 5, paddingRight: 11, paddingVertical: 5 },
  quickIcon: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.goldSoft, alignItems: 'center', justifyContent: 'center' },
  quickLabel: { fontSize: 11, color: colors.ink, fontFamily: fonts.medium, fontWeight: '700' },
  footerNote: { alignItems: 'center', marginTop: 34, paddingHorizontal: 30 },
  footerText: { color: colors.muted, fontSize: 11, marginTop: 8, textAlign: 'center', fontFamily: fonts.sans },
});
