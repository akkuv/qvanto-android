import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, fonts, shadow, categoryImage, inr } from '../theme';
import { useStore } from '../store/StoreContext';
import { apiFetch } from '../lib/api';
import { LoadingView, PageHeader, RemoteImage, SectionHeading } from '../components/ui';
import { ProductCard } from '../components/ProductCard';

const STORIES = [
  {
    tag: 'Fashion · Featured story',
    title: 'Curated style, everyday confidence.',
    desc: 'Shop the latest trends through videos, creators and real moments.',
    cta: 'Shop Fashion',
    category: 'Fashion',
    image: '/assets/img/discover/discover-fashion.webp',
  },
  {
    tag: 'Home & Living · Home story',
    title: 'Home stories that inspire.',
    desc: 'Discover thoughtful picks for every room, from statement furniture to warm lighting.',
    cta: 'Shop Furniture',
    category: 'Furniture',
    image: '/assets/img/discover/discover-home.webp',
  },
  {
    tag: 'Electronics · Tech story',
    title: 'Tech that keeps up with you.',
    desc: 'Smart products for work, play and everything between.',
    cta: 'Shop Electronics',
    category: 'Electronics',
    image: '/assets/img/discover/discover-tech.webp',
  },
];

const slugify = (value: string) => String(value || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export function DiscoverScreen() {
  const navigation = useNavigation<any>();
  const { width } = useWindowDimensions();
  const { products, catalog } = useStore();
  const [active, setActive] = useState(0);
  const [vendors, setVendors] = useState<any[]>([]);
  const [vendorLoading, setVendorLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    apiFetch<any[]>('/api/vendors')
      .then(list => { if (alive) setVendors(Array.isArray(list) ? list : []); })
      .catch(() => { if (alive) setVendors([]); })
      .finally(() => { if (alive) setVendorLoading(false); });
    return () => { alive = false; };
  }, []);

  const story = STORIES[active];
  const sections = useMemo(() => (catalog.sections || []).filter((s: any) => s.enabled !== false).slice(0, 8), [catalog.sections]);
  const categories = useMemo(() => {
    const all = catalog.categories?.length ? catalog.categories : ['Electronics', 'Fashion', 'Beauty', 'Furniture', 'Home & Living', 'Jewellery', 'Toys & Baby'];
    return all.slice(0, 10);
  }, [catalog.categories]);
  const trending = useMemo(() => [...products].sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0)).slice(0, 6), [products]);
  const gridWidth = (width - 40 - 14) / 2;

  if (!products.length) return <LoadingView label="Curating stories…" />;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <PageHeader title="Discover" subtitle="STORIES & CURATED EDITS" onBack={() => navigation.canGoBack() ? navigation.goBack() : navigation.replace('Home')} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 56 }}>
        <View style={[styles.hero, { height: Math.min(390, width * 1.02) }]}>
          <RemoteImage path={story.image} style={StyleSheet.absoluteFill} />
          <View style={styles.heroOverlay} />
          <View style={styles.heroContent}>
            <View style={styles.kickerPill}>
              <View style={styles.liveDot} />
              <Text style={styles.kicker}>QVANTO CURATOR · {story.tag.toUpperCase()}</Text>
            </View>
            <Text style={styles.heroTitle}>{story.title}</Text>
            <Text style={styles.heroDesc}>{story.desc}</Text>
            <View style={styles.heroActions}>
              <Pressable style={styles.ctaGold} onPress={() => navigation.navigate('Category', { slug: slugify(story.category) })}>
                <Text style={styles.ctaGoldText}>{story.cta}</Text>
                <Ionicons name="arrow-forward" size={14} color="#fff" />
              </Pressable>
              <Pressable style={styles.ctaGlass} onPress={() => navigation.navigate('ExploreTab')}>
                <Text style={styles.ctaGlassText}>Browse all products</Text>
              </Pressable>
            </View>
          </View>
        </View>

        <View style={styles.storyControls}>
          <View style={styles.dotsRow}>
            {STORIES.map((s, idx) => (
              <Pressable key={s.tag} onPress={() => setActive(idx)} hitSlop={8} style={[styles.dot, idx === active && styles.dotActive]} accessibilityLabel={`Show story ${idx + 1}`} />
            ))}
            <Text style={styles.storyCount}>Story {active + 1} of {STORIES.length}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Pressable style={styles.ghostBtn} onPress={() => setActive(a => (a + STORIES.length - 1) % STORIES.length)}><Text style={styles.ghostBtnText}>← Prev</Text></Pressable>
            <Pressable style={styles.nextBtn} onPress={() => setActive(a => (a + 1) % STORIES.length)}><Text style={styles.nextBtnText}>Next story →</Text></Pressable>
          </View>
        </View>

        <SectionHeading title="More stories" eyebrow="Curator picks" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 12, paddingBottom: 8 }}>
          {STORIES.map((s, idx) => (
            <Pressable key={s.tag} onPress={() => setActive(idx)} style={[styles.storyCard, idx === active && styles.storyCardActive]}>
              <RemoteImage path={s.image} style={styles.storyThumb} radiusValue={14} />
              <View style={{ flex: 1 }}>
                <Text style={styles.storyTag}>{s.tag.split(' · ')[0].toUpperCase()}</Text>
                <Text style={styles.storyTitle} numberOfLines={2}>{s.title}</Text>
              </View>
            </Pressable>
          ))}
        </ScrollView>

        <SectionHeading title="Shop the edit" eyebrow="Trending categories" action="Explore" onAction={() => navigation.navigate('ExploreTab')} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 9 }}>
          {categories.map(cat => (
            <Pressable key={cat} style={styles.catChip} onPress={() => navigation.navigate('Category', { slug: slugify(cat) })}>
              <RemoteImage path={categoryImage(cat)} style={styles.catChipImg} radiusValue={11} />
              <Text style={styles.catChipText}>{cat}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {sections.length > 0 ? (
          <>
            <SectionHeading title="Curated collections" eyebrow="Shop by section" action="View all" onAction={() => navigation.navigate('Collections')} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 13 }}>
              {sections.map((sec: any) => (
                <Pressable
                  key={sec.id}
                  style={styles.colCard}
                  onPress={() => navigation.navigate('Category', { slug: slugify(sec.title || sec.category), sectionId: sec.id, sectionTitle: sec.title })}
                >
                  <RemoteImage path={sec.image || categoryImage(sec.category)} style={StyleSheet.absoluteFill} />
                  <View style={styles.colOverlay} />
                  <View style={{ padding: 13 }}>
                    <Text style={styles.colKicker}>{String(sec.category || 'EDIT').toUpperCase()}</Text>
                    <Text style={styles.colTitle} numberOfLines={2}>{sec.title}</Text>
                  </View>
                </Pressable>
              ))}
            </ScrollView>
          </>
        ) : null}

        <SectionHeading title="Verified vendors" eyebrow="Shop directly from sellers" action="All vendors" onAction={() => navigation.navigate('Vendors')} />
        {vendorLoading ? (
          <View style={{ paddingVertical: 18, alignItems: 'center' }}><Text style={styles.mutedText}>Loading sellers…</Text></View>
        ) : (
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
        )}

        <SectionHeading title="Trending right now" eyebrow="Shop the styles featured in this story" action="See all" onAction={() => navigation.navigate('ExploreTab')} />
        <View style={styles.grid}>
          {trending.map(p => <ProductCard key={p.id} product={p} width={gridWidth} />)}
        </View>

        <Pressable style={styles.collectionsCta} onPress={() => navigation.navigate('Collections')}>
          <View style={styles.ctaIcon}><Ionicons name="albums-outline" size={22} color={colors.goldDark} /></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.ctaTitle}>Explore all collections</Text>
            <Text style={styles.ctaSub}>Handpicked edits by category and curated sections from verified sellers.</Text>
          </View>
          <Ionicons name="arrow-forward" size={18} color={colors.goldDark} />
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { marginHorizontal: 20, borderRadius: 28, overflow: 'hidden', backgroundColor: colors.dark, ...shadow.card },
  heroOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(14,11,8,0.46)' },
  heroContent: { flex: 1, justifyContent: 'flex-end', padding: 22 },
  kickerPill: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,255,255,0.13)', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6, marginBottom: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)' },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.goldLight },
  kicker: { color: colors.goldLight, fontSize: 8.5, letterSpacing: 1.2, fontFamily: fonts.medium, fontWeight: '800' },
  heroTitle: { color: '#fff', fontFamily: fonts.display, fontSize: 31, lineHeight: 36, fontWeight: '700', letterSpacing: -0.5 },
  heroDesc: { color: 'rgba(255,255,255,0.78)', fontSize: 12.5, lineHeight: 18, marginTop: 8, fontFamily: fonts.sans, maxWidth: '92%' },
  heroActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginTop: 16 },
  ctaGold: { backgroundColor: colors.gold, borderRadius: 999, paddingHorizontal: 15, paddingVertical: 11, flexDirection: 'row', alignItems: 'center', gap: 6 },
  ctaGoldText: { color: '#fff', fontSize: 12.5, fontFamily: fonts.medium, fontWeight: '700' },
  ctaGlass: { backgroundColor: 'rgba(255,255,255,0.14)', borderRadius: 999, paddingHorizontal: 15, paddingVertical: 11, borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)' },
  ctaGlassText: { color: '#fff', fontSize: 12.5, fontFamily: fonts.medium, fontWeight: '600' },
  storyControls: { paddingHorizontal: 20, marginTop: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  dotsRow: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.sandDark },
  dotActive: { width: 22, backgroundColor: colors.gold },
  storyCount: { fontSize: 10.5, color: colors.muted, marginLeft: 4, fontFamily: fonts.sans },
  ghostBtn: { borderRadius: 999, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, paddingHorizontal: 11, paddingVertical: 8 },
  ghostBtnText: { fontSize: 10.5, color: colors.ink, fontFamily: fonts.medium, fontWeight: '600' },
  nextBtn: { borderRadius: 999, backgroundColor: colors.gold, paddingHorizontal: 11, paddingVertical: 8 },
  nextBtnText: { fontSize: 10.5, color: '#fff', fontFamily: fonts.medium, fontWeight: '700' },
  storyCard: { width: 225, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.surface, borderRadius: 20, borderWidth: 1, borderColor: colors.line, padding: 10, ...shadow.soft },
  storyCardActive: { borderColor: colors.gold, backgroundColor: colors.goldSoft },
  storyThumb: { width: 58, height: 58 },
  storyTag: { fontSize: 8.5, letterSpacing: 1.2, color: colors.goldDark, fontFamily: fonts.medium, fontWeight: '800' },
  storyTitle: { fontSize: 11.5, lineHeight: 15, color: colors.ink, fontFamily: fonts.medium, fontWeight: '700', marginTop: 4 },
  catChip: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.surface, borderRadius: 999, borderWidth: 1, borderColor: colors.line, padding: 5, paddingRight: 13 },
  catChipImg: { width: 28, height: 28 },
  catChipText: { fontSize: 11.5, color: colors.ink, fontFamily: fonts.medium, fontWeight: '600' },
  colCard: { width: 185, height: 150, borderRadius: 22, overflow: 'hidden', backgroundColor: colors.sand, justifyContent: 'flex-end' },
  colOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(18,14,10,0.48)' },
  colKicker: { color: colors.goldLight, fontSize: 8, letterSpacing: 1.2, fontFamily: fonts.medium, fontWeight: '800', marginBottom: 3 },
  colTitle: { color: '#fff', fontFamily: fonts.display, fontSize: 17, lineHeight: 21, fontWeight: '700' },
  vendorCard: { width: 165, backgroundColor: colors.surface, borderRadius: 20, borderWidth: 1, borderColor: colors.line, padding: 9, ...shadow.soft },
  vendorBanner: { width: '100%', height: 80, marginBottom: 8 },
  vendorVerified: { position: 'absolute', top: 15, left: 15, flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: 'rgba(255,255,255,0.94)', borderRadius: 999, paddingHorizontal: 6, paddingVertical: 3 },
  vendorVerifiedText: { fontSize: 7.5, color: colors.success, letterSpacing: 0.7, fontFamily: fonts.medium, fontWeight: '800' },
  vendorName: { fontSize: 12.5, color: colors.ink, fontFamily: fonts.medium, fontWeight: '700' },
  vendorMeta: { fontSize: 10, color: colors.muted, marginTop: 2, fontFamily: fonts.sans },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 20, gap: 14, rowGap: 22 },
  mutedText: { fontSize: 12, color: colors.muted, fontFamily: fonts.sans },
  collectionsCta: { flexDirection: 'row', alignItems: 'center', gap: 12, marginHorizontal: 20, marginTop: 26, backgroundColor: colors.surface, borderRadius: 22, borderWidth: 1, borderColor: colors.line, padding: 16, ...shadow.soft },
  ctaIcon: { width: 46, height: 46, borderRadius: 16, backgroundColor: colors.goldSoft, alignItems: 'center', justifyContent: 'center' },
  ctaTitle: { fontSize: 14, color: colors.ink, fontFamily: fonts.medium, fontWeight: '700' },
  ctaSub: { fontSize: 11, color: colors.muted, lineHeight: 16, marginTop: 3, fontFamily: fonts.sans },
});
