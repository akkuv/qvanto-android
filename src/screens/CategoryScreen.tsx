import React, { useMemo } from 'react';
import { FlatList, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, categoryImage } from '../theme';
import { useStore } from '../store/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { EmptyState, IconButton, RemoteImage, LoadingView } from '../components/ui';

function normalize(s: string) {
  return String(s || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

export function CategoryScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { width } = useWindowDimensions();
  const { products, catalog, loading } = useStore();
  const slug = String(route.params?.slug || '');
  const sectionId = String(route.params?.sectionId || '');
  const sectionTitle = String(route.params?.sectionTitle || '');

  const section = useMemo(
    () => (catalog.sections || []).find((sec: any) => String(sec.id) === sectionId || (sectionTitle && normalize(String(sec.title || '')) === normalize(sectionTitle))),
    [catalog.sections, sectionId, sectionTitle],
  );

  const matched = useMemo(() => {
    if (section?.category) return String(section.category);
    const cats = catalog.categories || [];
    return cats.find(c => normalize(c) === normalize(slug) || normalize(c).startsWith(normalize(slug))) || slug.replace(/-/g, ' ').replace(/\b\w/g, m => m.toUpperCase());
  }, [catalog.categories, slug, section]);
  const heading = section?.title || matched;

  const items = useMemo(() => {
    if (section || sectionId || sectionTitle) {
      return products.filter(p => String(p.sectionId || '') === String(section?.id || sectionId) || normalize(String(p.section || '')) === normalize(String(section?.title || sectionTitle)));
    }
    return products.filter(p => normalize(String(p.cat || '')) === normalize(matched) || normalize(String(p.section || '')) === normalize(matched));
  }, [products, matched, section, sectionId, sectionTitle]);
  const gridWidth = (width - 40 - 14) / 2;

  if (loading && !products.length) return <LoadingView />;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <FlatList
        data={items}
        keyExtractor={i => String(i.id)}
        numColumns={2}
        columnWrapperStyle={{ gap: 14 }}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 50, gap: 22 }}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={(
          <View style={{ marginHorizontal: -20, marginBottom: 20 }}>
            <View style={styles.banner}>
              <RemoteImage path={section?.image || categoryImage(matched)} style={StyleSheet.absoluteFill} />
              <View style={styles.overlay} />
              <View style={styles.topRow}>
                <IconButton name="chevron-back" onPress={() => navigation.goBack()} />
                <View style={styles.badge}><Text style={styles.badgeText}>{items.length} ITEMS</Text></View>
              </View>
              <View style={styles.bannerText}>
                <Text style={styles.eyebrow}>{section ? 'CURATED SECTION' : 'COLLECTION'}</Text>
                <Text style={styles.title}>{heading}</Text>
                <Text style={styles.sub}>Handpicked products from verified Qvanto sellers.</Text>
              </View>
            </View>
          </View>
        )}
        renderItem={({ item }) => <ProductCard product={item} width={gridWidth} />}
        ListEmptyComponent={<EmptyState icon="grid-outline" title="Nothing here yet" subtitle="We're adding more products to this category soon." actionLabel="Explore all" onAction={() => navigation.navigate('ExploreTab')} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { height: 250, backgroundColor: colors.dark, overflow: 'hidden', borderBottomLeftRadius: 30, borderBottomRightRadius: 30, justifyContent: 'space-between' },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(15,12,9,0.55)' },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 50 },
  badge: { backgroundColor: 'rgba(255,255,255,0.16)', borderRadius: 999, paddingHorizontal: 11, paddingVertical: 6 },
  badgeText: { color: '#fff', fontSize: 9.5, letterSpacing: 1.2, fontFamily: fonts.medium, fontWeight: '800' },
  bannerText: { padding: 22 },
  eyebrow: { color: colors.goldLight, fontSize: 10, letterSpacing: 1.7, fontFamily: fonts.medium, fontWeight: '800', marginBottom: 5 },
  title: { color: '#fff', fontFamily: fonts.display, fontSize: 31, fontWeight: '700', letterSpacing: -0.4 },
  sub: { color: 'rgba(255,255,255,0.75)', fontSize: 12.5, marginTop: 6, fontFamily: fonts.sans },
});
