import React, { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, fonts, shadow } from '../theme';
import { useStore, Address } from '../store/StoreContext';
import { apiFetch, errorMessage } from '../lib/api';
import { EmptyState, Field, PageHeader, PrimaryButton } from '../components/ui';

const EMPTY = { name: '', phone: '', line1: '', line2: '', city: '', state: '', pincode: '', label: 'Home', isDefault: false };

export function AddressesScreen() {
  const navigation = useNavigation<any>();
  const { user, addresses, refreshAddresses, toast } = useStore();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...EMPTY });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (user) refreshAddresses().catch(() => {}); }, [user, refreshAddresses]);

  if (!user) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <PageHeader title="Saved addresses" subtitle="ADDRESS BOOK" onBack={() => navigation.goBack()} />
        <EmptyState icon="location-outline" title="Sign in to manage addresses" subtitle="Save delivery addresses for faster checkout across devices." actionLabel="Sign in" onAction={() => navigation.navigate('Login')} />
      </View>
    );
  }

  const openNew = () => {
    const primary = addresses.find(a => a.isDefault) || addresses[0];
    setEditingId(null);
    setForm({ ...EMPTY, name: primary?.name || user.name || '', phone: primary?.phone || user.phone || '', city: primary?.city || '', state: primary?.state || '', label: 'Home' });
    setError(null);
    setShowForm(true);
  };

  const openEdit = (a: Address) => {
    setEditingId(String(a.id || ''));
    setForm({
      name: String(a.name || ''), phone: String(a.phone || ''), line1: String(a.line1 || a.address || ''),
      line2: String(a.line2 || ''), city: String(a.city || ''), state: String(a.state || ''),
      pincode: String(a.pincode || a.pin || ''), label: String(a.label || 'Home'), isDefault: !!a.isDefault,
    });
    setError(null);
    setShowForm(true);
  };

  const submit = async () => {
    setError(null);
    if (!form.name.trim()) { setError('Enter the recipient name.'); return; }
    if (!form.line1.trim()) { setError('Enter the street address.'); return; }
    if (!form.city.trim() || !form.state.trim()) { setError('Enter city and state.'); return; }
    if (!/^\d{6}$/.test(form.pincode.trim())) { setError('Enter a valid 6-digit PIN code.'); return; }
    if (form.phone.trim() && !/^\d{10}$/.test(form.phone.trim())) { setError('Enter a valid 10-digit mobile number.'); return; }
    setBusy(true);
    try {
      const body = JSON.stringify({
        name: form.name.trim(), phone: form.phone.replace(/\D/g, ''), line1: form.line1.trim(), line2: form.line2.trim(),
        city: form.city.trim(), state: form.state.trim(), pincode: form.pincode.trim(), label: form.label.trim() || 'Home', isDefault: form.isDefault,
      });
      if (editingId) await apiFetch(`/api/addresses/${encodeURIComponent(editingId)}`, { method: 'PUT', body });
      else await apiFetch('/api/addresses', { method: 'POST', body });
      await refreshAddresses();
      setShowForm(false);
      setEditingId(null);
      toast(editingId ? 'Address updated' : 'Address added');
    } catch (e) {
      setError(errorMessage(e, 'Could not save address'));
    } finally { setBusy(false); }
  };

  const makeDefault = async (id: string) => {
    try { await apiFetch(`/api/addresses/${encodeURIComponent(id)}/default`, { method: 'POST', body: JSON.stringify({}) }); await refreshAddresses(); toast('Default address updated'); }
    catch (e) { toast(errorMessage(e, 'Could not update default address'), 'error'); }
  };

  const remove = (a: Address) => {
    Alert.alert('Delete address?', `${a.name || 'This address'} will be removed from your address book.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          try { await apiFetch(`/api/addresses/${encodeURIComponent(String(a.id))}`, { method: 'DELETE' }); await refreshAddresses(); toast('Address deleted'); }
          catch (e) { toast(errorMessage(e, 'Could not delete address'), 'error'); }
        },
      },
    ]);
  };

  const set = (k: keyof typeof form, v: any) => setForm(f => ({ ...f, [k]: v }));

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <PageHeader
        title="Saved addresses" subtitle="ADDRESS BOOK" onBack={() => navigation.goBack()}
        right={!showForm ? (
          <Pressable onPress={openNew} style={styles.addBtn}><Ionicons name="add" size={15} color="#fff" /><Text style={styles.addBtnText}>Add</Text></Pressable>
        ) : null}
      />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 56 }}>
          {showForm ? (
            <View style={styles.formCard}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                <Text style={styles.formTitle}>{editingId ? 'Edit address' : 'Add a new address'}</Text>
                <Pressable onPress={() => { setShowForm(false); setEditingId(null); setError(null); }} hitSlop={8}><Ionicons name="close" size={20} color={colors.muted} /></Pressable>
              </View>
              {error ? <Text style={styles.error}>{error}</Text> : null}
              <Field label="Full name" value={form.name} onChangeText={v => set('name', v)} placeholder="Recipient name" autoCapitalize="words" />
              <Field label="Mobile number" value={form.phone} onChangeText={v => set('phone', v.replace(/\D/g, ''))} placeholder="10-digit mobile number" keyboardType="phone-pad" maxLength={10} />
              <Field label="Address line 1" value={form.line1} onChangeText={v => set('line1', v)} placeholder="House / flat, street, area" />
              <Field label="Address line 2 (optional)" value={form.line2} onChangeText={v => set('line2', v)} placeholder="Landmark, apartment, floor" />
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <Field label="City" value={form.city} onChangeText={v => set('city', v)} placeholder="Mumbai" style={{ flex: 1 }} />
                <Field label="State" value={form.state} onChangeText={v => set('state', v)} placeholder="Maharashtra" style={{ flex: 1 }} />
              </View>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <Field label="PIN code" value={form.pincode} onChangeText={v => set('pincode', v.replace(/\D/g, ''))} placeholder="400001" keyboardType="number-pad" maxLength={6} style={{ flex: 1 }} />
                <Field label="Label" value={form.label} onChangeText={v => set('label', v)} placeholder="Home / Work" style={{ flex: 1 }} />
              </View>
              <Pressable style={styles.checkRow} onPress={() => set('isDefault', !form.isDefault)}>
                <View style={[styles.checkbox, form.isDefault && styles.checkboxOn]}>{form.isDefault ? <Ionicons name="checkmark" size={13} color="#fff" /> : null}</View>
                <Text style={styles.checkLabel}>Set as default delivery address</Text>
              </Pressable>
              <PrimaryButton label={editingId ? 'Save changes' : 'Save address'} icon="location-outline" onPress={submit} loading={busy} />
            </View>
          ) : null}

          {!showForm && addresses.length === 0 ? (
            <EmptyState icon="location-outline" title="No saved addresses yet" subtitle="Add a delivery address to speed through checkout." actionLabel="Add address" onAction={openNew} />
          ) : null}

          {addresses.map(a => (
            <View key={String(a.id)} style={styles.card}>
              <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
                <View style={styles.icon}><Ionicons name={String(a.label || '').toLowerCase() === 'work' ? 'business-outline' : 'home-outline'} size={19} color={colors.goldDark} /></View>
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                    <Text style={styles.name}>{a.name || 'Recipient'}</Text>
                    {a.isDefault ? <View style={styles.defaultPill}><Text style={styles.defaultText}>DEFAULT</Text></View> : null}
                    <View style={styles.labelPill}><Text style={styles.labelText}>{String(a.label || 'Home').toUpperCase()}</Text></View>
                  </View>
                  <Text style={styles.addr}>{[a.line1 || a.address, a.line2].filter(Boolean).join(', ')}</Text>
                  <Text style={styles.addr}>{[a.city, a.state, a.pincode || a.pin].filter(Boolean).join(', ')}</Text>
                  {a.phone ? <Text style={styles.phone}>{a.phone}</Text> : null}
                </View>
              </View>
              <View style={styles.actions}>
                {!a.isDefault ? <Pressable onPress={() => makeDefault(String(a.id))} style={styles.actionBtn}><Text style={styles.actionText}>Set default</Text></Pressable> : null}
                <Pressable onPress={() => openEdit(a)} style={styles.actionBtn}><Text style={styles.actionText}>Edit</Text></Pressable>
                <Pressable onPress={() => remove(a)} style={[styles.actionBtn, styles.dangerBtn]}><Text style={[styles.actionText, { color: colors.danger }]}>Delete</Text></Pressable>
              </View>
            </View>
          ))}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: colors.ink, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8 },
  addBtnText: { color: '#fff', fontSize: 11.5, fontFamily: fonts.medium, fontWeight: '700' },
  formCard: { backgroundColor: colors.surface, borderRadius: 24, borderWidth: 1, borderColor: colors.line, padding: 18, marginBottom: 14, ...shadow.soft },
  formTitle: { fontFamily: fonts.display, fontSize: 20, fontWeight: '700', color: colors.ink },
  error: { color: colors.danger, fontSize: 12, lineHeight: 17, backgroundColor: colors.dangerSoft, borderRadius: 11, padding: 10, marginBottom: 12, fontFamily: fonts.sans },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 16 },
  checkbox: { width: 20, height: 20, borderRadius: 6, borderWidth: 1.5, borderColor: colors.line, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceWarm },
  checkboxOn: { backgroundColor: colors.ink, borderColor: colors.ink },
  checkLabel: { fontSize: 12, color: colors.inkSoft, fontFamily: fonts.sans },
  card: { backgroundColor: colors.surface, borderRadius: 22, borderWidth: 1, borderColor: colors.line, padding: 15, marginBottom: 12, ...shadow.soft },
  icon: { width: 42, height: 42, borderRadius: 14, backgroundColor: colors.goldSoft, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 13.5, color: colors.ink, fontFamily: fonts.medium, fontWeight: '700' },
  defaultPill: { backgroundColor: colors.successSoft, borderRadius: 999, paddingHorizontal: 7, paddingVertical: 3 },
  defaultText: { color: colors.success, fontSize: 7.5, letterSpacing: 0.8, fontFamily: fonts.medium, fontWeight: '800' },
  labelPill: { backgroundColor: colors.goldSoft, borderRadius: 999, paddingHorizontal: 7, paddingVertical: 3 },
  labelText: { color: colors.goldDark, fontSize: 7.5, letterSpacing: 0.8, fontFamily: fonts.medium, fontWeight: '800' },
  addr: { fontSize: 11.5, color: colors.muted, lineHeight: 17, marginTop: 4, fontFamily: fonts.sans },
  phone: { fontSize: 11.5, color: colors.inkSoft, marginTop: 5, fontFamily: fonts.medium, fontWeight: '600' },
  actions: { flexDirection: 'row', gap: 8, marginTop: 13, paddingTop: 11, borderTopWidth: 1, borderColor: colors.line, flexWrap: 'wrap' },
  actionBtn: { borderRadius: 999, backgroundColor: colors.surfaceWarm, borderWidth: 1, borderColor: colors.line, paddingHorizontal: 11, paddingVertical: 7 },
  dangerBtn: { backgroundColor: colors.dangerSoft, borderColor: '#F3D4CF' },
  actionText: { fontSize: 10.5, color: colors.inkSoft, fontFamily: fonts.medium, fontWeight: '700' },
});
