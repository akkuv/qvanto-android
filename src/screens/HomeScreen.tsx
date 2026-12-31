import React, { useEffect, useMemo, useState } from 'react';
import {
  Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, fonts, shadow, categoryImage, discountPercent } from '../theme';
import { useStore } from '../store/StoreContext';
import { apiFetch } from '../lib/api';
import { Logo, SectionHeading, RemoteImage, LoadingView, ErrorView } from '../components/ui';
import { ProductCard } from '../components/ProductCard';

const QUICK_LINKS = [
  { icon: 'sparkles-outline', label: 'Discover', tint: '#B78B5F', onRoute: 'Discover' },
  { icon: 'albums-outline', label: 'Collections', tint: '#7E5B3C', onRoute: 'Collections' },
  { icon: 'storefront-outline', label: 'Vendors', tint: '#315F9B', onRoute: 'Vendors' },
  { icon: 'git-compare-outline', label: 'Compare', tint: '#4E6E58', onRoute: 'Compare' },
  { icon: 'gift-outline', label: 'Rewards', tint: '#9C5B7A', onRoute: 'Rewards' },
  { icon: 'headset-outline', label: 'Support', tint: '#2E7D5B', onRoute: 'Support' },
];

export function HomeScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const { width } = useWindowDimensions();
  const { products, cms, catalog, user, unreadCount, loading, error, refresh, refreshing } = useStore();
  const [showAllDeals, setShowAllDeals] = useState(false);
  const [query, setQuery] = useState('');
  const [vendors, setVendors] = useState<any[]>([]);

  useEffect(() => {
    let alive = true;
    apiFetch<any[]>('/api/vendors')
      .then(list => { if (alive) setVendors(Array.isArray(list) ? list : []); })
      .catch(() => {});
    return () => { alive = false; };
  }, []);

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

  const submitSearch = () => {
    const q = query.trim();
    navigation.navigate('ExploreTab', { q, filter: q ? 'search' : 'all', t: Date.now() });
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      {/* Fixed top header with Amazon/Flipkart-style search */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <View style={styles.headerTop}>
          <View style={{ flex: 1 }}>
            <Logo />
            <View style={styles.locationRow}>
              <Ionicons name="location-sharp" size={12} color={colors.goldDark} />
              <Text style={styles.deliverLabel}>Deliver to</Text>
              <Text style={styles.locationText}>Mumbai · 400001</Text>
              <Ionicons name="chevron-down" size={11} color={colors.muted} />
            </View>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Pressable style={styles.headIconBtn} onPress={() => navigation.navigate('Discover')} accessibilityLabel="Open Discover">
              <Ionicons name="sparkles-outline" size={19} color={colors.ink} />
            </Pressable>
            <Pressable style={styles.headIconBtn} onPress={() => navigation.navigate('Notifications')} accessibilityLabel="Open notifications">
              <Ionicons name="notifications-outline" size={20} color={colors.ink} />
              {unreadCount > 0 ? <View style={styles.bellDot}><Text style={styles.bellDotText}>{unreadCount > 9 ? '9+' : unreadCount}</Text></View> : null}
            </Pressable>
            <Pressable onPress={() => navigation.navigate('AccountTab')} style={styles.avatar}>
              {user?.name ? <Text style={styles.avatarText}>{user.name.trim().slice(0, 1).toUpperCase()}</Text> : <Ionicons name="person-outline" size={18} color={colors.ink} />}
            </Pressable>
          </View>
        </View>

        <View style={styles.searchBar}>
          <Pressable onPress={submitSearch} hitSlop={6} style={styles.searchBtn} accessibilityLabel="Search">
            <Ionicons name="search" size={19} color={colors.ink} />
          </Pressable>
          <TextInput
            style={styles.searchInput}
            value={query}
            onChangeText={setQuery}
            placeholder="Search for products, brands & more"
            placeholderTextColor={colors.faint}
            returnKeyType="search"
            onSubmitEditing={submitSearch}
            autoCapitalize="none"
            autoCorrect={false}
            accessibilityLabel="Search products"
          />
          {query.length > 0 ? (
            <Pressable onPress={() => setQuery('')} hitSlop={8} style={styles.clearBtn} accessibilityLabel="Clear search">
              <Ionicons name="close-circle" size={18} color={colors.faint} />
            </Pressable>
          ) : null}
          <View style={styles.searchDivider} />
          <Pressable onPress={submitSearch} style={styles.filterBtn} accessibilityLabel="Search filters">
            <Ionicons name="options-outline" size={19} color={colors.goldDark} />
          </Pressable>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 124 }}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.gold} colors={[colors.gold]} />}
      >
        {/* Editorial hero */}
        <View style={[styles.hero, { height: Math.min(310, width * 0.86) }]}>
          <RemoteImage path={heroImage} style={StyleSheet.absoluteFill} />
          <View style={styles.heroOverlay} />
          <View style={styles.heroBottomShade} />
          <View style={styles.heroContent}>
            <View style={styles.heroBadge}><Text style={styles.heroBadgeText}>{String(cms.heroKicker || 'QVANTO EDIT').toUpperCase()}</Text></View>
            <Text style={styles.heroTitle}>{String(cms.heroTitle || 'More Than Shopping.\nIt’s a Lifestyle.').replace(/\\n/g, '\n')}</Text>
            <Text style={styles.heroSub} numberOfLines={2}>{cms.heroSubtitle || 'Discover handpicked products from trusted sellers across India.'}</Text>
            <View style={styles.heroActions}>
              <Pressable style={styles.heroCta} onPress={() => navigation.navigate('ExploreTab')}>
                <Text style={styles.heroCtaText}>{cms.heroCtaLabel || 'Explore collection'}</Text>
                <Ionicons name="arrow-forward" size={14} color={colors.ink} />
              </Pressable>
              <Pressable style={styles.heroGhostCta} onPress={() => navigation.navigate('Discover')}>
                <Ionicons name="sparkles-outline" size={14} color="#fff" />
                <Text style={styles.heroGhostText}>Discover</Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* Quick access */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 10, paddingTop: 16 }}>
          {QUICK_LINKS.map(item => (
            <Pressable
              key={item.label}
              style={({ pressed }) => [styles.quickTile, { opacity: pressed ? 0.76 : 1 }]}
              onPress={() => {
                const route = item.onRoute;
                if (route === 'Rewards' || route === 'Support') navigation.navigate(user ? route : 'Login', user ? undefined : { redirect: route });
                else navigation.navigate(route);
              }}
            >
              <View style={[styles.quickIcon, { backgroundColor: item.tint + '18' }]}>
                <Ionicons name={item.icon as any} size={21} color={item.tint} />
              </View>
              <Text style={styles.quickLabel}>{item.label}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Categories */}
        <SectionHeading title="Shop by category" eyebrow="Curated departments" action="All" onAction={() => navigation.navigate('ExploreTab')} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 13 }}>
          {categories.map(cat => (
            <Pressable
              key={cat}
              style={styles.catItem}
              onPress={() => navigation.navigate('Category', { slug: cat.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') })}
            >
              <View style={styles.catImageWrap}>
                <RemoteImage path={categoryImage(cat)} style={StyleSheet.absoluteFill} />
                <View style={styles.catImageOverlay} />
                <Text style={styles.catInitial}>{cat.slice(0, 1)}</Text>
              </View>
              <Text style={styles.catLabel} numberOfLines={2}>{cat}</Text>
            </Pressable>
          ))}
          <Pressable style={styles.catItem} onPress={() => navigation.navigate('ExploreTab')}>
            <View style={[styles.catImageWrap, styles.allCatWrap]}>
              <Ionicons name="grid-outline" size={24} color={colors.goldDark} />
            </View>
            <Text style={styles.catLabel} numberOfLines={2}>All{'\n'}products</Text>
          </Pressable>
        </ScrollView>

        {/* Deals */}
        {deals.length > 0 ? (
          <>
            <SectionHeading title="Deals of the day" eyebrow="Limited-time prices" action="View deals" onAction={() => navigation.navigate('ExploreTab', { filter: 'deals' })} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}>
              {deals.slice(0, showAllDeals ? 8 : 4).map(p => <ProductCard key={p.id} product={p} width={170} horizontal />)}
            </ScrollView>
            {deals.length > 4 ? (
              <Pressable onPress={() => setShowAllDeals(v => !v)} style={styles.moreDealsBtn}>
                <Text style={styles.moreDealsText}>{showAllDeals ? 'Show fewer deals' : 'View more deals'}</Text>
                <Ionicons name={showAllDeals ? 'chevron-up' : 'chevron-down'} size={15} color={colors.goldDark} />
              </Pressable>
            ) : null}
          </>
        ) : null}

        {/* Curated grid */}
        <SectionHeading title="Curated for you" eyebrow={greeting} action="See all" onAction={() => navigation.navigate('ExploreTab')} />
        <View style={styles.grid}>
          {curated.map(p => <ProductCard key={p.id} product={p} width={gridWidth} />)}
        </View>

        {/* Promo banner */}
        <Pressable style={styles.promo} onPress={() => navigation.navigate('Collections')}>
          <RemoteImage path={promoImage} style={StyleSheet.absoluteFill} />
          <View style={styles.promoOverlay} />
          <View style={styles.promoContent}>
            <Text style={styles.promoEyebrow}>{cms.promoEyebrow || 'QVANTO EDIT'}</Text>
            <Text style={styles.promoTitle}>{cms.promoTitle || 'Curated brands. Verified sellers. Effortless delivery.'}</Text>
            <Text style={styles.promoSub} numberOfLines={2}>{cms.promoSubtitle || 'Secure payments, easy returns and GST invoices on every order.'}</Text>
            <View style={styles.promoBottomRow}>
              <View style={styles.promoBadge}><Text style={styles.promoBadgeText}>{cms.promoBadge || 'Free shipping over ₹999'}</Text></View>
              <View style={styles.promoArrow}><Ionicons name="arrow-forward" size={16} color={colors.ink} /></View>
            </View>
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
                  onPress={() => navigation.navigate('Category', { slug: String(col.category || col.title || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') })}
                >
                  <RemoteImage path={col.image || categoryImage(col.category)} style={StyleSheet.absoluteFill} />
                  <View style={styles.collectionOverlay} />
                  <View style={{ padding: 14 }}>
                    <Text style={styles.collectionKicker}>CURATED EDIT</Text>
                    <Text style={styles.collectionTitle} numberOfLines={2}>{col.title}</Text>
                    <Text style={styles.collectionSub} numberOfLines={2}>{col.description}</Text>
                  </View>
                </Pressable>
              ))}
            </ScrollView>
          </>
        ) : null}

        {/* Vendors */}
        {vendors.length > 0 ? (
          <>
            <SectionHeading title="Verified vendors" eyebrow="Shop trusted sellers" action="All vendors" onAction={() => navigation.navigate('Vendors')} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}>
              {vendors.slice(0, 8).map(v => (
                <Pressable key={v.id} style={styles.vendorCard} onPress={() => navigation.navigate('VendorStore', { id: v.id, name: v.name })}>
                  <RemoteImage path={v.bannerImage || categoryImage(v.category)} style={styles.vendorBanner} radiusValue={16} />
                  <View style={styles.vendorVerified}><Ionicons name="checkmark-circle" size={12} color={colors.success} /><Text style={styles.vendorVerifiedText}>VERIFIED</Text></View>
                  <Text style={styles.vendorName} numberOfLines={1}>{v.name}</Text>
                  <Text style={styles.vendorMeta} numberOfLines={1}>{v.category || 'Marketplace'} · ★ {v.rating ?? '—'}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </>
        ) : null}

        {/* Trust strip */}
        <View style={styles.trustGrid}>
          {[
            { icon: 'shield-checkmark-outline', title: 'Secure payments', sub: 'Razorpay & COD' },
            { icon: 'cube-outline', title: 'Free delivery', sub: 'On orders over ₹999' },
            { icon: 'return-down-back-outline', title: '7-day returns', sub: 'Easy & hassle-free' },
            { icon: 'ribbon-outline', title: 'Verified sellers', sub: 'Curated marketplace' },
          ].map(t => (
            <View key={t.title} style={styles.trustCard}>
              <View style={styles.trustIcon}><Ionicons name={t.icon as any} size={18} color={colors.goldDark} /></View>
              <Text style={styles.trustTitle}>{t.title}</Text>
              <Text style={styles.trustSub}>{t.sub}</Text>
            </View>
          ))}
        </View>

        <View style={styles.rewardsCta}>
          <Pressable style={styles.rewardsInner} onPress={() => navigation.navigate(user ? 'Rewards' : 'Login', user ? undefined : { redirect: 'Rewards' })}>
            <View style={styles.rewardsIcon}><Ionicons name="gift-outline" size={21} color={colors.goldLight} /></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rewardsTitle}>Earn Qvanto Rewards on every order</Text>
              <Text style={styles.rewardsSub}>1 point per ₹1 · redeem vouchers, gift cards & member perks</Text>
            </View>
            <Ionicons name="arrow-forward" size={17} color={colors.goldLight} />
          </Pressable>
        </View>

        <View style={styles.footerNote}>
          <Logo compact />
          <Text style={styles.footerText}>Verified sellers · GST invoices · 7-day easy returns</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { backgroundColor: colors.bg, paddingHorizontal: 20, paddingBottom: 12, borderBottomWidth: 1, borderColor: colors.line, ...shadow.soft, zIndex: 10 },
  headerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 10 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 4 },
  deliverLabel: { fontSize: 9.5, color: colors.muted, fontFamily: fonts.sans },
  locationText: { fontSize: 10.5, color: colors.inkSoft, fontFamily: fonts.medium, fontWeight: '700' },
  headIconBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  bellDot: { position: 'absolute', top: -3, right: -3, minWidth: 17, height: 17, borderRadius: 9, backgroundColor: colors.danger, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3, borderWidth: 1.5, borderColor: colors.bg },
  bellDotText: { color: '#fff', fontSize: 8, fontFamily: fonts.medium, fontWeight: '800' },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.goldSoft, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.line },
  avatarText: { fontFamily: fonts.display, fontSize: 18, fontWeight: '700', color: colors.goldDark },
  searchBar: {
    height: 52, backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1.5, borderColor: colors.goldLight,
    flexDirection: 'row', alignItems: 'center', paddingLeft: 6, paddingRight: 6, ...shadow.card,
  },
  searchBtn: { width: 38, height: 40, alignItems: 'center', justifyContent: 'center' },
  searchInput: { flex: 1, fontSize: 13.5, color: colors.ink, fontFamily: fonts.sans, paddingVertical: 0, marginLeft: 2 },
  clearBtn: { width: 30, height: 40, alignItems: 'center', justifyContent: 'center' },
  searchDivider: { width: 1, height: 24, backgroundColor: colors.line, marginHorizontal: 4 },
  filterBtn: { width: 38, height: 40, alignItems: 'center', justifyContent: 'center' },
  hero: { marginHorizontal: 20, marginTop: 14, borderRadius: 28, overflow: 'hidden', backgroundColor: colors.dark, ...shadow.card },
  heroOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(15,12,9,0.42)' },
  heroBottomShade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '58%', backgroundColor: 'rgba(15,12,9,0.34)' },
  heroContent: { flex: 1, justifyContent: 'flex-end', padding: 20 },
  heroBadge: { alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.14)', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5, marginBottom: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)' },
  heroBadgeText: { color: colors.goldLight, fontSize: 8.5, letterSpacing: 1.5, fontFamily: fonts.medium, fontWeight: '800' },
  heroTitle: { color: '#fff', fontFamily: fonts.display, fontSize: 29, lineHeight: 34, fontWeight: '700', letterSpacing: -0.5 },
  heroSub: { color: 'rgba(255,255,255,0.78)', fontSize: 12, lineHeight: 17, marginTop: 7, fontFamily: fonts.sans, maxWidth: '90%' },
  heroActions: { flexDirection: 'row', alignItems: 'center', gap: 9, marginTop: 14 },
  heroCta: { alignSelf: 'flex-start', backgroundColor: '#fff', borderRadius: 999, paddingHorizontal: 15, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 7 },
  heroCtaText: { color: colors.ink, fontSize: 12, fontFamily: fonts.medium, fontWeight: '700' },
  heroGhostCta: { alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.14)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.20)', borderRadius: 999, paddingHorizontal: 13, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 6 },
  heroGhostText: { color: '#fff', fontSize: 12, fontFamily: fonts.medium, fontWeight: '600' },
  quickTile: { width: 76, alignItems: 'center', backgroundColor: colors.surface, borderRadius: 20, borderWidth: 1, borderColor: colors.line, paddingVertical: 10, paddingHorizontal: 4, ...shadow.soft },
  quickIcon: { width: 42, height: 42, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  quickLabel: { fontSize: 10, color: colors.ink, fontFamily: fonts.medium, fontWeight: '700', marginTop: 6, textAlign: 'center' },
  catItem: { width: 72, alignItems: 'center' },
  catImageWrap: { width: 68, height: 68, borderRadius: 24, overflow: 'hidden', backgroundColor: colors.sand, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.line },
  allCatWrap: { backgroundColor: colors.goldSoft, borderColor: colors.goldLight, borderStyle: 'dashed' },
  catImageOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(20,16,12,0.28)' },
  catInitial: { color: '#fff', fontFamily: fonts.display, fontSize: 25, fontWeight: '700' },
  catLabel: { fontSize: 10.5, color: colors.inkSoft, fontFamily: fonts.medium, fontWeight: '600', textAlign: 'center', marginTop: 7, lineHeight: 14 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 20, gap: 14, rowGap: 22 },
  moreDealsBtn: { alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 14, backgroundColor: colors.goldSoft, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  moreDealsText: { fontSize: 11, color: colors.goldDark, fontFamily: fonts.medium, fontWeight: '700' },
  promo: { marginHorizontal: 20, marginTop: 28, borderRadius: 26, overflow: 'hidden', minHeight: 228, backgroundColor: colors.darkCard, ...shadow.card },
  promoOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(18,14,10,0.64)' },
  promoContent: { padding: 20, minHeight: 228, justifyContent: 'flex-end' },
  promoEyebrow: { color: colors.goldLight, fontSize: 9.5, letterSpacing: 1.6, fontFamily: fonts.medium, fontWeight: '800', marginBottom: 7 },
  promoTitle: { color: '#fff', fontFamily: fonts.display, fontSize: 22, lineHeight: 27, fontWeight: '700' },
  promoSub: { color: 'rgba(255,255,255,0.72)', fontSize: 11.5, lineHeight: 17, marginTop: 7, fontFamily: fonts.sans },
  promoBottomRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 13 },
  promoBadge: { alignSelf: 'flex-start', backgroundColor: colors.gold, borderRadius: 999, paddingHorizontal: 11, paddingVertical: 6 },
  promoBadgeText: { color: '#fff', fontSize: 10, fontFamily: fonts.medium, fontWeight: '700' },
  promoArrow: { width: 34, height: 34, borderRadius: 17, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  collectionCard: { width: 228, height: 156, borderRadius: 24, overflow: 'hidden', backgroundColor: colors.sand, justifyContent: 'flex-end' },
  collectionOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(18,14,10,0.48)' },
  collectionKicker: { color: colors.goldLight, fontSize: 8, letterSpacing: 1.3, fontFamily: fonts.medium, fontWeight: '800', marginBottom: 4 },
  collectionTitle: { color: '#fff', fontFamily: fonts.display, fontSize: 18, fontWeight: '700', lineHeight: 22 },
  collectionSub: { color: 'rgba(255,255,255,0.72)', fontSize: 10, marginTop: 4, lineHeight: 14, fontFamily: fonts.sans },
  vendorCard: { width: 162, backgroundColor: colors.surface, borderRadius: 20, borderWidth: 1, borderColor: colors.line, padding: 9, ...shadow.soft },
  vendorBanner: { width: '100%', height: 78, marginBottom: 8 },
  vendorVerified: { position: 'absolute', top: 15, left: 15, flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: 'rgba(255,255,255,0.94)', borderRadius: 999, paddingHorizontal: 6, paddingVertical: 3 },
  vendorVerifiedText: { fontSize: 7.5, color: colors.success, letterSpacing: 0.7, fontFamily: fonts.medium, fontWeight: '800' },
  vendorName: { fontSize: 12, color: colors.ink, fontFamily: fonts.medium, fontWeight: '700' },
  vendorMeta: { fontSize: 9.5, color: colors.muted, marginTop: 2, fontFamily: fonts.sans },
  trustGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingHorizontal: 20, marginTop: 28 },
  trustCard: { width: '48.4%', backgroundColor: colors.surface, borderRadius: 18, borderWidth: 1, borderColor: colors.line, padding: 12, ...shadow.soft },
  trustIcon: { width: 34, height: 34, borderRadius: 12, backgroundColor: colors.goldSoft, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  trustTitle: { fontSize: 12, color: colors.ink, fontFamily: fonts.medium, fontWeight: '700' },
  trustSub: { fontSize: 10, color: colors.muted, marginTop: 2, fontFamily: fonts.sans },
  rewardsCta: { marginHorizontal: 20, marginTop: 16 },
  rewardsInner: { flexDirection: 'row', alignItems: 'center', gap: 11, backgroundColor: colors.dark, borderRadius: 22, padding: 15, overflow: 'hidden', ...shadow.card },
  rewardsIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.10)', alignItems: 'center', justifyContent: 'center' },
  rewardsTitle: { color: '#fff', fontFamily: fonts.display, fontSize: 16, fontWeight: '700', lineHeight: 20 },
  rewardsSub: { color: 'rgba(255,255,255,0.62)', fontSize: 10, lineHeight: 14, marginTop: 3, fontFamily: fonts.sans },
  footerNote: { alignItems: 'center', marginTop: 28, paddingHorizontal: 30 },
  footerText: { color: colors.muted, fontSize: 11, marginTop: 8, textAlign: 'center', fontFamily: fonts.sans },
});
