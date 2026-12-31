import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { colors, fonts } from '../theme';
import { apiFetch, errorMessage } from '../lib/api';
import { EmptyState, LoadingView, PageHeader } from '../components/ui';

function htmlToText(html: string): string {
  return String(html || '')
    .replace(/<\s*br\s*\/?\s*>/gi, '\n')
    .replace(/<\s*\/\s*(p|div|h[1-6]|li|tr)\s*>/gi, '\n')
    .replace(/<\s*li[^>]*>/gi, '• ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function LegalScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const slug = String(route.params?.slug || 'privacy');
  const fallbackTitle = String(route.params?.title || 'Policy');
  const [title, setTitle] = useState(fallbackTitle);
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    setLoading(true); setError(null);
    apiFetch<any>('/api/cms').then(cms => {
      if (!alive) return;
      const page = Array.isArray(cms?.pages) ? cms.pages.find((p: any) => String(p.slug) === slug) : null;
      if (page) { setTitle(page.title || fallbackTitle); setBody(htmlToText(page.body || '')); }
      else { setTitle(fallbackTitle); setBody('This policy page is not available right now.'); }
    }).catch(e => { if (alive) setError(errorMessage(e, 'Could not load policy')); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [slug, fallbackTitle]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <PageHeader title={title} subtitle="QVANTO POLICIES" onBack={() => navigation.goBack()} />
      {loading ? <LoadingView label="Loading policy…" /> : error ? (
        <EmptyState icon="document-text-outline" title="Could not load policy" subtitle={error} />
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 56 }}>
          <View style={styles.card}>
            <Text style={styles.kicker}>LAST UPDATED · QVANTO MARKETPLACE</Text>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.body}>{body}</Text>
          </View>
          <Text style={styles.foot}>For questions about this policy, contact support@qvanto.com or raise a ticket in Help & Support.</Text>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: 24, borderWidth: 1, borderColor: colors.line, padding: 20 },
  kicker: { fontSize: 9.5, letterSpacing: 1.4, color: colors.goldDark, fontFamily: fonts.medium, fontWeight: '800', marginBottom: 8 },
  title: { fontFamily: fonts.display, fontSize: 25, fontWeight: '700', color: colors.ink, marginBottom: 14 },
  body: { fontSize: 13, lineHeight: 22, color: colors.inkSoft, fontFamily: fonts.sans },
  foot: { fontSize: 11, color: colors.muted, lineHeight: 17, textAlign: 'center', marginTop: 18, paddingHorizontal: 12, fontFamily: fonts.sans },
});
