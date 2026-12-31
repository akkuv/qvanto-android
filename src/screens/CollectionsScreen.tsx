import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, fonts, shadow, categoryImage } from '../theme';
import { useStore } from '../store/StoreContext';
import { PageHeader, RemoteImage, SectionHeading } from '../components/ui';

const slugify = (value: string) => String(value || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export function CollectionsScreen() {
  const navigation = useNavigation<any>();
  const { width } = useWindowDimensions();
  const { catalog } = useStore();
  const cardWidth = (width - 40 - 14) / 2;
  const collections = useMemo(() => {
    const cols = catalog.collections || [];
    if (cols.length) return cols;
    return (catalog.categories || []).map(c => ({ id: c, title: `${c} Edit`, category: c, description: `Curated ${c.toLowerCase()} picks from verified sellers.`, image: categoryImage(c) }));
  }, [catalog]);
  const sections = useMemo(() => (catalog.sections || []).filter((s: any) => s.enabled !== false), [catalog.sections]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <PageHeader title="Collections" subtitle="CURATED EDITS" onBack={() => navigation.goBack()} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 56 }}>
        <View style={styles.hero}>
          <Text style={styles.heroKicker}>THE QVANTO EDIT</Text>
          <Text style={styles.heroTitle}>Handpicked collections for every corner of life.</Text>
          <Text style={styles.heroSub}>Explore category edits and curated sections from verified marketplace partners.</Text>
        </View>

        <SectionHeading title="Featured collections" eyebrow="Shop by category" />
        <View style={styles.grid}>
          {collections.map((col: any) => (
            <Pressable
              key={String(col.id || col.slug || col.title)}
              style={[styles.colCard, { width: cardWidth }]}
              onPress={() => navigation.navigate('Category', { slug: slugify(col.category || col.title) })}
            >
              <RemoteImage path={col.image || categoryImage(col.category)} style={StyleSheet.absoluteFill} />
              <View style={styles.overlay} />
              <View style={styles.top}>
                <View style={styles.tag}><Text style={styles.tagText}>CURATED</Text></View>
                <View style={styles.arrow}><Ionicons name="arrow-forward" size={14} color="#fff" /></View>
              </View>
              <View style={{ padding: 12 }}>
                <Text style={styles.colTitle} numberOfLines={2}>{col.title}</Text>
                {col.description ? <Text style={styles.colDesc} numberOfLines={2}>{col.description}</Text> : null}
              </View>
            </Pressable>
          ))}
        </View>

        {sections.length > 0 ? (
          <>
            <SectionHeading title="Shop by section" eyebrow="Curated merchandising" />
            {sections.map((sec: any) => (
              <Pressable
                key={String(sec.id)}
                style={styles.sectionRow}
                onPress={() => navigation.navigate('Category', { slug: slugify(sec.title || sec.category), sectionId: sec.id, sectionTitle: sec.title })}
              >
                <RemoteImage path={sec.image || categoryImage(sec.category)} style={styles.sectionImg} radiusValue={14} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.sectionKicker}>{String(sec.category || 'SECTION').toUpperCase()}</Text>
                  <Text style={styles.sectionTitle}>{sec.title}</Text>
                  {sec.description ? <Text style={styles.sectionDesc} numberOfLines={2}>{sec.description}</Text> : null}
                </View>
                <Ionicons name="chevron-forward" size={17} color={colors.faint} />
              </Pressable>
            ))}
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.dark, borderRadius: 24, padding: 20, marginBottom: 4, ...shadow.card },
  heroKicker: { color: colors.goldLight, fontSize: 9.5, letterSpacing: 1.6, fontFamily: fonts.medium, fontWeight: '800', marginBottom: 7 },
  heroTitle: { color: '#fff', fontFamily: fonts.display, fontSize: 26, lineHeight: 31, fontWeight: '700' },
  heroSub: { color: 'rgba(255,255,255,0.68)', fontSize: 12, lineHeight: 18, marginTop: 8, fontFamily: fonts.sans },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, rowGap: 14 },
  colCard: { height: 195, borderRadius: 22, overflow: 'hidden', backgroundColor: colors.sand, justifyContent: 'space-between' },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(18,14,10,0.48)' },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 11 },
  tag: { backgroundColor: 'rgba(255,255,255,0.16)', borderRadius: 999, paddingHorizontal: 7, paddingVertical: 4 },
  tagText: { color: colors.goldLight, fontSize: 7.5, letterSpacing: 1, fontFamily: fonts.medium, fontWeight: '800' },
  arrow: { width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center' },
  colTitle: { color: '#fff', fontFamily: fonts.display, fontSize: 18, lineHeight: 22, fontWeight: '700' },
  colDesc: { color: 'rgba(255,255,255,0.72)', fontSize: 10, lineHeight: 14, marginTop: 4, fontFamily: fonts.sans },
  sectionRow: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.surface, borderRadius: 20, borderWidth: 1, borderColor: colors.line, padding: 12, marginBottom: 10, ...shadow.soft },
  sectionImg: { width: 58, height: 58 },
  sectionKicker: { fontSize: 8.5, letterSpacing: 1.2, color: colors.goldDark, fontFamily: fonts.medium, fontWeight: '800' },
  sectionTitle: { fontSize: 13.5, color: colors.ink, fontFamily: fonts.medium, fontWeight: '700', marginTop: 3 },
  sectionDesc: { fontSize: 10.5, color: colors.muted, lineHeight: 15, marginTop: 3, fontFamily: fonts.sans },
});
