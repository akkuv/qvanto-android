import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TextInput, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import { apiFetch, ApiError } from '../lib/api';

/** Generic API-driven screen used as mobile foundation; each feature screen wires a real backend endpoint. */
export function GenericScreen({ title, path, searchable = false }: { title: string; path: string; searchable?: boolean }) {
  const [items, setItems] = useState<unknown[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const load = async () => {
    setLoading(true); setError(null);
    try {
      const data = await apiFetch<unknown>(path + (searchable && q ? (path.includes('?') ? '&' : '?') + 'q=' + encodeURIComponent(q) : ''));
      if (Array.isArray(data)) setItems(data);
      else if (data && typeof data === 'object') {
        const obj = data as Record<string, unknown>;
        if (Array.isArray(obj.products)) setItems(obj.products);
        else if (Array.isArray(obj.items)) setItems(obj.items);
        else if (Array.isArray(obj.offers)) setItems(obj.offers);
        else if (Array.isArray(obj.tokens)) setItems(obj.tokens);
        else setItems([data]);
      } else setItems([]);
    } catch (e) { setError((e as ApiError).message || (e as ApiError).code || 'Failed to load'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [path]);
  return (
    <View style={styles.container}>
      <Text style={styles.title} accessibilityRole="header">{title}</Text>
      {searchable && <View style={styles.row}><TextInput style={styles.input} value={q} onChangeText={setQ} placeholder="Search..." accessibilityLabel="Search" /><Pressable style={styles.btn} onPress={load} accessibilityRole="button"><Text style={styles.btnText}>Go</Text></Pressable></View>}
      {loading && <ActivityIndicator accessibilityLabel="Loading" />}
      {error && <View style={styles.error}><Text>{error}</Text><Pressable style={styles.btn} onPress={load} accessibilityRole="button"><Text style={styles.btnText}>Retry</Text></Pressable></View>}
      {!loading && !error && items.length === 0 && <Text style={styles.muted}>Nothing here yet.</Text>}
      <FlatList data={items} keyExtractor={(_, i) => String(i)} renderItem={({ item }) => <Text style={styles.item}>{typeof item === 'string' ? item : JSON.stringify(item).slice(0, 160)}</Text>} />
    </View>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#f7f6f2' },
  title: { fontSize: 26, fontFamily: 'serif', marginBottom: 12 },
  row: { flexDirection: 'row', marginBottom: 12 },
  input: { flex: 1, borderWidth: 1, borderColor: '#e6e2db', borderRadius: 6, padding: 12, backgroundColor: '#fff', marginRight: 8 },
  btn: { backgroundColor: '#b78c62', paddingVertical: 12, paddingHorizontal: 16, borderRadius: 6, alignSelf: 'flex-start', marginTop: 4 },
  btnText: { color: '#fff', fontWeight: '600' },
  error: { padding: 12, backgroundColor: '#fdecea', borderRadius: 6, marginBottom: 12 },
  muted: { color: '#787773', marginVertical: 12 },
  item: { padding: 12, marginBottom: 8, backgroundColor: '#fcfbf8', borderWidth: 1, borderColor: '#e6e2db', borderRadius: 6, fontSize: 13 },
});
