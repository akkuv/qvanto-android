import React, { useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, fonts, shadow, categoryImage } from '../theme';
import { apiFetch, errorMessage } from '../lib/api';
import { EmptyState, LoadingView, PageHeader, RemoteImage } from '../components/ui';

export function VendorsScreen() {
  const navigation = useNavigation<any>();
  const [vendors, setVendors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const load = () => {
    setLoading(true); setError(null);
    apiFetch<any[]>('/api/vendors')
      .then(list => setVendors(Array.isArray(list) ? list : []))
      .catch(e => setError(errorMessage(e, 'Could not load vendors')))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return vendors;
    return vendors.filter(v => `${v.name || ''} ${v.category || ''} ${v.description || ''} ${v.tagline || ''}`.toLowerCase().includes(q));
  }, [vendors, query]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <PageHeader title="Verified vendors" subtitle="MARKETPLACE PARTNERS" onBack={() => navigation.goBack()} />
      <View style={styles.searchWrap}>
        <Ionicons name="search" size={17} color={colors.muted} />
        <TextInput value={query} onChangeText={setQuery} placeholder="Search sellers or categories" placeholderTextColor={colors.faint} style={styles.searchInput} autoCorrect={false} />
        {query ? <Pressable onPress={() => setQuery('')} hitSlop={8}><Ionicons name="close-circle" size={17} color={colors.faint} /></Pressable> : null}
      </View>
      {loading ? <LoadingView label="Loading vendors…" /> : error ? (
        <EmptyState icon="cloud-offline-outline" title="Could not load vendors" subtitle={error} actionLabel="Try again" onAction={load} />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={v => String(v.id)}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 50, gap: 12 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={<EmptyState icon="storefront-outline" title="No vendors found" subtitle="Try a different search term." />}
          renderItem={({ item }) => (
            <Pressable style={styles.card} onPress={() => navigation.navigate('VendorStore', { id: item.id, name: item.name })}>
              <RemoteImage path={item.bannerImage || categoryImage(item.category)} style={styles.banner} radiusValue={16} />
              <View style={styles.verified}><Ionicons name="checkmark-circle" size={13} color={colors.success} /><Text style={styles.verifiedText}>VERIFIED</Text></View>
              <View style={styles.body}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
                  <View style={styles.rating}><Ionicons name="star" size={11} color={colors.star} /><Text style={styles.ratingText}>{Number(item.rating || 0).toFixed(1)}</Text></View>
                </View>
                <Text style={styles.category}>{item.category || 'Marketplace'}</Text>
                <Text style={styles.desc} numberOfLines={2}>{item.description || item.tagline || 'Verified Qvanto marketplace partner'}</Text>
                <View style={styles.footerRow}>
                  <Text style={styles.viewText}>Visit store</Text>
                  <Ionicons name="arrow-forward" size={14} color={colors.goldDark} />
                </View>
              </View>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  searchWrap: { marginHorizontal: 20, marginBottom: 14, height: 48, borderRadius: 15, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, paddingHorizontal: 13, flexDirection: 'row', alignItems: 'center', gap: 9 },
  searchInput: { flex: 1, fontSize: 13.5, color: colors.ink, fontFamily: fonts.sans, paddingVertical: 0 },
  card: { backgroundColor: colors.surface, borderRadius: 22, borderWidth: 1, borderColor: colors.line, overflow: 'hidden', ...shadow.soft },
  banner: { height: 120, borderBottomLeftRadius: 0, borderBottomRightRadius: 0 },
  verified: { position: 'absolute', top: 11, left: 11, flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255,255,255,0.94)', borderRadius: 999, paddingHorizontal: 8, paddingVertical: 4 },
  verifiedText: { fontSize: 8, letterSpacing: 0.8, color: colors.success, fontFamily: fonts.medium, fontWeight: '800' },
  body: { padding: 14 },
  name: { flex: 1, fontFamily: fonts.display, fontSize: 20, fontWeight: '700', color: colors.ink },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: colors.goldSoft, borderRadius: 999, paddingHorizontal: 7, paddingVertical: 4 },
  ratingText: { fontSize: 10.5, color: colors.ink, fontFamily: fonts.medium, fontWeight: '700' },
  category: { fontSize: 10, letterSpacing: 1, color: colors.goldDark, fontFamily: fonts.medium, fontWeight: '800', textTransform: 'uppercase', marginTop: 4 },
  desc: { fontSize: 11.5, color: colors.muted, lineHeight: 17, marginTop: 5, fontFamily: fonts.sans },
  footerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderColor: colors.line },
  viewText: { fontSize: 12, color: colors.goldDark, fontFamily: fonts.medium, fontWeight: '700' },
});
