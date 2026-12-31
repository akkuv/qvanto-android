import React, { useEffect, useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { colors, fonts, shadow, categoryImage } from '../theme';
import { apiFetch, errorMessage } from '../lib/api';
import { EmptyState, IconButton, LoadingView, RemoteImage } from '../components/ui';
import { ProductCard } from '../components/ProductCard';

export function VendorStoreScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { width } = useWindowDimensions();
  const id = String(route.params?.id || '');
  const [vendor, setVendor] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    setLoading(true); setError(null);
    apiFetch<any>(`/api/vendors/${encodeURIComponent(id)}`)
      .then(setVendor)
      .catch(e => setError(errorMessage(e, 'Could not load vendor store')))
      .finally(() => setLoading(false));
  };
  useEffect(load, [id]);

  const products = useMemo(() => Array.isArray(vendor?.products) ? vendor.products : [], [vendor]);
  const gridWidth = (width - 40 - 14) / 2;

  if (loading) return <View style={{ flex: 1, backgroundColor: colors.bg }}><LoadingView label="Opening vendor store…" /></View>;
  if (error || !vendor) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <EmptyState icon="storefront-outline" title="Vendor unavailable" subtitle={error || 'This store could not be found.'} actionLabel="Try again" onAction={load} />
      </View>
    );
  }

  const initials = String(vendor.name || 'Q').split(/\s+/).map(s => s[0]).join('').slice(0, 2).toUpperCase();

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <FlatList
        data={products}
        keyExtractor={(p: any) => String(p.id)}
        numColumns={2}
        columnWrapperStyle={{ gap: 14 }}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 56, gap: 22 }}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={(
          <View style={{ marginHorizontal: -20, marginBottom: 20 }}>
            <View style={styles.banner}>
              <RemoteImage path={vendor.bannerImage || categoryImage(vendor.category)} style={StyleSheet.absoluteFill} />
              <View style={styles.overlay} />
              <View style={styles.topRow}>
                <IconButton name="chevron-back" onPress={() => navigation.goBack()} bg="rgba(255,255,255,0.92)" bordered={false} />
                {vendor.verified ? (
                  <View style={styles.verifiedPill}><Ionicons name="checkmark-circle" size={13} color={colors.success} /><Text style={styles.verifiedText}>VERIFIED SELLER</Text></View>
                ) : null}
              </View>
              <View style={styles.bannerText}>
                <View style={styles.avatar}><Text style={styles.avatarText}>{initials}</Text></View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{vendor.name}</Text>
                  <Text style={styles.meta}>{vendor.category || 'Marketplace'} · ★ {Number(vendor.rating || 0).toFixed(1)}</Text>
                </View>
              </View>
            </View>
            <View style={styles.infoCard}>
              <Text style={styles.infoKicker}>OUR STORY</Text>
              <Text style={styles.infoText}>{vendor.description || vendor.tagline || `${vendor.name} is a verified Qvanto marketplace partner.`}</Text>
              <View style={styles.statsRow}>
                <View style={styles.stat}><Text style={styles.statNum}>{products.length}</Text><Text style={styles.statLabel}>Products</Text></View>
                <View style={styles.stat}><Text style={styles.statNum}>★ {Number(vendor.rating || 0).toFixed(1)}</Text><Text style={styles.statLabel}>Rating</Text></View>
                <View style={styles.stat}><Ionicons name="shield-checkmark-outline" size={19} color={colors.goldDark} /><Text style={styles.statLabel}>Verified</Text></View>
              </View>
            </View>
            <Text style={styles.sectionTitle}>Featured products</Text>
          </View>
        )}
        renderItem={({ item }) => <ProductCard product={item} width={gridWidth} />}
        ListEmptyComponent={<EmptyState icon="cube-outline" title="No products yet" subtitle="This vendor has not listed products yet." actionLabel="Browse all products" onAction={() => navigation.navigate('ExploreTab')} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { height: 270, backgroundColor: colors.dark, overflow: 'hidden', borderBottomLeftRadius: 30, borderBottomRightRadius: 30, justifyContent: 'space-between', ...shadow.card },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(15,12,9,0.58)' },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 52 },
  verifiedPill: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255,255,255,0.94)', borderRadius: 999, paddingHorizontal: 9, paddingVertical: 5 },
  verifiedText: { fontSize: 8, letterSpacing: 0.8, color: colors.success, fontFamily: fonts.medium, fontWeight: '800' },
  bannerText: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 20 },
  avatar: { width: 54, height: 54, borderRadius: 27, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'rgba(255,255,255,0.25)' },
  avatarText: { fontFamily: fonts.display, fontSize: 20, fontWeight: '700', color: '#fff' },
  name: { color: '#fff', fontFamily: fonts.display, fontSize: 27, fontWeight: '700', lineHeight: 31 },
  meta: { color: 'rgba(255,255,255,0.78)', fontSize: 12, marginTop: 4, fontFamily: fonts.sans },
  infoCard: { marginHorizontal: 20, marginTop: 16, backgroundColor: colors.surface, borderRadius: 22, borderWidth: 1, borderColor: colors.line, padding: 16, ...shadow.soft },
  infoKicker: { fontSize: 9.5, letterSpacing: 1.4, color: colors.goldDark, fontFamily: fonts.medium, fontWeight: '800' },
  infoText: { fontSize: 12.5, color: colors.inkSoft, lineHeight: 19, marginTop: 6, fontFamily: fonts.sans },
  statsRow: { flexDirection: 'row', gap: 9, marginTop: 14 },
  stat: { flex: 1, alignItems: 'center', backgroundColor: colors.surfaceWarm, borderRadius: 14, borderWidth: 1, borderColor: colors.line, paddingVertical: 9 },
  statNum: { fontFamily: fonts.medium, fontSize: 13.5, fontWeight: '800', color: colors.ink },
  statLabel: { fontSize: 9.5, color: colors.muted, marginTop: 2, fontFamily: fonts.sans },
  sectionTitle: { fontFamily: fonts.display, fontSize: 22, fontWeight: '700', color: colors.ink, paddingHorizontal: 20, marginTop: 22 },
});
