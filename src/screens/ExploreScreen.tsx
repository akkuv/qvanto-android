import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { colors, fonts, radius, discountPercent } from '../theme';
import { useStore } from '../store/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { Chip, EmptyState, LoadingView } from '../components/ui';

export function ExploreScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { width } = useWindowDimensions();
  const { products, catalog, loading } = useStore();
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('All');
  const [sort, setSort] = useState<'featured' | 'priceLow' | 'priceHigh' | 'rating'>('featured');
  const [dealsOnly, setDealsOnly] = useState(route.params?.filter === 'deals');

  useEffect(() => {
    if (route.params?.q !== undefined) setQuery(String(route.params.q || ''));
    if (route.params?.filter === 'deals') { setDealsOnly(true); setCat('All'); }
    else if (route.params?.filter === 'search' || route.params?.filter === 'all') setDealsOnly(false);
  }, [route.params?.q, route.params?.filter, route.params?.t]);

  const categories = useMemo(() => ['All', ...(catalog.categories || [])], [catalog.categories]);

  const filtered = useMemo(() => {
    let list = [...products];
    if (dealsOnly) list = list.filter(p => discountPercent(p) > 0);
    if (cat !== 'All') list = list.filter(p => String(p.cat || '') === cat);
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter(p => `${p.name} ${p.brand || ''} ${p.cat || ''} ${p.subcat || ''} ${p.seller || ''} ${(p.tags || []).join(' ')}`.toLowerCase().includes(q));
    }
    if (sort === 'priceLow') list.sort((a, b) => Number(a.price) - Number(b.price));
    if (sort === 'priceHigh') list.sort((a, b) => Number(b.price) - Number(a.price));
    if (sort === 'rating') list.sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));
    return list;
  }, [products, cat, query, sort, dealsOnly]);

  const gridWidth = (width - 40 - 14) / 2;

  if (loading && !products.length) return <LoadingView label="Loading catalogue…" />;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top + 10 }}>
      <View style={styles.head}>
        <View>
          <Text style={styles.eyebrow}>DISCOVER</Text>
          <Text style={styles.title}>Explore Qvanto</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pressable onPress={() => navigation.navigate('Discover')} style={styles.savedBtn} accessibilityLabel="Discover">
            <Ionicons name="sparkles-outline" size={19} color={colors.ink} />
          </Pressable>
          <Pressable onPress={() => navigation.navigate('Vendors')} style={styles.savedBtn} accessibilityLabel="Vendors">
            <Ionicons name="storefront-outline" size={19} color={colors.ink} />
          </Pressable>
          <Pressable onPress={() => navigation.navigate('WishlistTab')} style={styles.savedBtn} accessibilityLabel="Wishlist">
            <Ionicons name="heart-outline" size={20} color={colors.ink} />
          </Pressable>
        </View>
      </View>

      <View style={styles.searchWrap}>
        <Ionicons name="search" size={18} color={colors.muted} />
        <TextInput
          style={styles.searchInput}
          value={query}
          onChangeText={setQuery}
          placeholder="Search products, brands, categories"
          placeholderTextColor={colors.faint}
          returnKeyType="search"
          autoCorrect={false}
        />
        {query.length > 0 ? (
          <Pressable onPress={() => setQuery('')} hitSlop={8}><Ionicons name="close-circle" size={18} color={colors.faint} /></Pressable>
        ) : null}
      </View>

      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingVertical: 12 }}>
          {categories.map(c => <Chip key={c} label={c} selected={cat === c} onPress={() => setCat(c)} />)}
        </ScrollView>
      </View>

      <View style={styles.toolbar}>
        <Text style={styles.count}>{filtered.length} {filtered.length === 1 ? 'product' : 'products'}</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pressable onPress={() => setDealsOnly(v => !v)} style={[styles.sortBtn, dealsOnly && styles.sortBtnActive]}>
            <Ionicons name="pricetag-outline" size={13} color={dealsOnly ? '#fff' : colors.goldDark} />
            <Text style={[styles.sortBtnText, dealsOnly && { color: '#fff' }]}>Deals</Text>
          </Pressable>
          <Pressable onPress={() => setSort(s => s === 'featured' ? 'priceLow' : s === 'priceLow' ? 'priceHigh' : s === 'priceHigh' ? 'rating' : 'featured')} style={styles.sortBtn}>
            <Ionicons name="swap-vertical-outline" size={13} color={colors.goldDark} />
            <Text style={styles.sortBtnText}>{sort === 'featured' ? 'Featured' : sort === 'priceLow' ? 'Price ↑' : sort === 'priceHigh' ? 'Price ↓' : 'Top rated'}</Text>
          </Pressable>
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => String(item.id)}
        numColumns={2}
        columnWrapperStyle={{ gap: 14 }}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 124, gap: 22 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => <ProductCard product={item} width={gridWidth} />}
        ListEmptyComponent={<EmptyState icon="search-outline" title="No matches found" subtitle="Try a different keyword or browse another category." actionLabel="Clear filters" onAction={() => { setQuery(''); setCat('All'); setDealsOnly(false); }} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  head: { paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  eyebrow: { fontSize: 10, letterSpacing: 1.8, color: colors.goldDark, fontFamily: fonts.medium, fontWeight: '800', marginBottom: 3 },
  title: { fontFamily: fonts.display, fontSize: 28, fontWeight: '700', color: colors.ink, letterSpacing: -0.4 },
  savedBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  searchWrap: {
    marginHorizontal: 20, height: 52, borderRadius: 16, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface,
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, gap: 10,
  },
  searchInput: { flex: 1, fontSize: 14, color: colors.ink, fontFamily: fonts.sans, paddingVertical: 0 },
  toolbar: { paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  count: { fontSize: 12, color: colors.muted, fontFamily: fonts.sans },
  sortBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 999, backgroundColor: colors.goldSoft, paddingHorizontal: 10, paddingVertical: 7 },
  sortBtnActive: { backgroundColor: colors.ink },
  sortBtnText: { fontSize: 11, color: colors.goldDark, fontFamily: fonts.medium, fontWeight: '700' },
});
