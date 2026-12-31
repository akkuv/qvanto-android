import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, fonts, shadow, inr } from '../theme';
import { useStore } from '../store/StoreContext';
import { EmptyState, PageHeader, PrimaryButton, RatingPill, RemoteImage } from '../components/ui';
import { categoryImage } from '../theme';

export function CompareScreen() {
  const navigation = useNavigation<any>();
  const { products, compareIds, toggleCompare, clearCompare, addToCart, toast } = useStore();
  const items = useMemo(() => compareIds.map(id => products.find(p => String(p.id) === String(id))).filter(Boolean) as any[], [compareIds, products]);

  if (!items.length) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <PageHeader title="Compare products" subtitle="SIDE BY SIDE" onBack={() => navigation.goBack()} />
        <EmptyState icon="git-compare-outline" title="No products to compare yet" subtitle="Open any product and tap the compare icon to add up to 4 products." actionLabel="Explore products" onAction={() => navigation.navigate('ExploreTab')} />
      </View>
    );
  }

  const rows: { label: string; render: (p: any) => React.ReactNode }[] = [
    { label: 'Price', render: p => <Text style={styles.price}>{inr(p.price)}</Text> },
    { label: 'Rating', render: p => <RatingPill rating={p.rating} small /> },
    { label: 'Category', render: p => <Text style={styles.cellText}>{p.cat || '—'}</Text> },
    { label: 'Brand', render: p => <Text style={styles.cellText}>{p.brand || '—'}</Text> },
    { label: 'Seller', render: p => <Text style={styles.cellText}>{p.seller || 'Qvanto verified'}</Text> },
    { label: 'Stock', render: p => <Text style={[styles.cellText, { color: Number(p.stock ?? 1) > 0 ? colors.success : colors.danger }]}>{Number(p.stock ?? 0) > 0 ? `${p.stock} available` : 'Out of stock'}</Text> },
    { label: 'Highlights', render: p => <Text style={styles.cellText} numberOfLines={4}>{(p.highlights || []).slice(0, 3).join(' · ') || '—'}</Text> },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <PageHeader
        title="Compare products"
        subtitle={`${items.length} SELECTED`}
        onBack={() => navigation.goBack()}
        right={<Pressable onPress={clearCompare} hitSlop={8}><Text style={{ color: colors.goldDark, fontSize: 11.5, fontFamily: fonts.medium, fontWeight: '700' }}>Clear</Text></Pressable>}
      />
      <ScrollView contentContainerStyle={{ paddingBottom: 50 }} showsVerticalScrollIndicator={false}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}>
          {items.map(p => (
            <View key={p.id} style={styles.col}>
              <Pressable onPress={() => navigation.navigate('Product', { id: p.id })}>
                <RemoteImage path={p.images?.[0] || p.image || categoryImage(p.cat)} style={styles.img} radiusValue={16} />
              </Pressable>
              <Text style={styles.name} numberOfLines={2}>{p.name}</Text>
              {rows.map(r => (
                <View key={r.label} style={styles.row}>
                  <Text style={styles.rowLabel}>{r.label}</Text>
                  <View style={{ marginTop: 4 }}>{r.render(p)}</View>
                </View>
              ))}
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
                <PrimaryButton label="Add to bag" small onPress={async () => { try { await addToCart(p.id, 1); toast(`${p.name} added to bag`); } catch (e: any) { toast(e?.message || 'Could not add to bag', 'error'); } }} style={{ flex: 1 }} />
                <Pressable onPress={() => toggleCompare(p)} style={styles.removeBtn} accessibilityLabel="Remove from compare"><Ionicons name="close" size={17} color={colors.danger} /></Pressable>
              </View>
            </View>
          ))}
          {items.length < 4 ? (
            <Pressable style={styles.addCol} onPress={() => navigation.navigate('ExploreTab')}>
              <View style={styles.addIcon}><Ionicons name="add" size={24} color={colors.goldDark} /></View>
              <Text style={styles.addText}>Add another product</Text>
              <Text style={styles.addSub}>Open a product and tap compare</Text>
            </Pressable>
          ) : null}
        </ScrollView>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  col: { width: 205, backgroundColor: colors.surface, borderRadius: 22, borderWidth: 1, borderColor: colors.line, padding: 12, ...shadow.soft },
  img: { width: '100%', height: 145, marginBottom: 10 },
  name: { fontFamily: fonts.medium, fontSize: 13.5, fontWeight: '700', color: colors.ink, lineHeight: 18, minHeight: 36, marginBottom: 4 },
  row: { borderTopWidth: 1, borderColor: colors.line, paddingVertical: 9 },
  rowLabel: { fontSize: 8.5, letterSpacing: 1, color: colors.goldDark, fontFamily: fonts.medium, fontWeight: '800', textTransform: 'uppercase' },
  cellText: { fontSize: 11.5, color: colors.inkSoft, lineHeight: 16, fontFamily: fonts.sans },
  price: { fontSize: 16, color: colors.ink, fontFamily: fonts.medium, fontWeight: '800' },
  removeBtn: { width: 42, height: 42, borderRadius: 14, backgroundColor: colors.dangerSoft, alignItems: 'center', justifyContent: 'center' },
  addCol: { width: 160, minHeight: 360, borderRadius: 22, borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.gold, backgroundColor: colors.goldSoft, alignItems: 'center', justifyContent: 'center', padding: 18 },
  addIcon: { width: 50, height: 50, borderRadius: 25, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  addText: { fontSize: 13, color: colors.ink, fontFamily: fonts.medium, fontWeight: '700', marginTop: 10, textAlign: 'center' },
  addSub: { fontSize: 10.5, color: colors.muted, marginTop: 5, textAlign: 'center', lineHeight: 15, fontFamily: fonts.sans },
});
