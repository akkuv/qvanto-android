import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, fonts, shadow } from '../theme';
import { useStore } from '../store/StoreContext';
import { apiFetch, errorMessage } from '../lib/api';
import { EmptyState, LoadingView, PageHeader, PrimaryButton } from '../components/ui';

const CHANNELS: { key: string; label: string; desc: string; icon: string }[] = [
  { key: 'IN_APP', label: 'In-app', desc: 'Alerts inside Qvanto', icon: 'notifications-outline' },
  { key: 'EMAIL', label: 'Email', desc: 'Order & account emails', icon: 'mail-outline' },
  { key: 'SMS', label: 'SMS', desc: 'Order updates by SMS', icon: 'chatbubble-ellipses-outline' },
  { key: 'WHATSAPP', label: 'WhatsApp', desc: 'Updates on WhatsApp', icon: 'logo-whatsapp' },
  { key: 'PUSH', label: 'Push notifications', desc: 'Device notifications (requires push provider)', icon: 'phone-portrait-outline' },
];
const RECOVERY_DESC: Record<string, string> = {
  IN_APP: 'Saved offers and reminders inside your account',
  EMAIL: 'Cart reminders and offer emails',
  WHATSAPP: 'Recovery messages on WhatsApp',
  SMS: 'Recovery SMS updates',
  PUSH: 'Mobile push reminders (requires push provider)',
};
const channelLabel = (c?: string) => ({ EMAIL: 'Email', IN_APP: 'In-app', SMS: 'SMS', WHATSAPP: 'WhatsApp', PUSH: 'Push' } as any)[String(c || 'IN_APP').toUpperCase()] || 'In-app';

type Prefs = { [key: string]: any; recovery?: { [key: string]: boolean } };

export function NotificationsScreen() {
  const navigation = useNavigation<any>();
  const { user, notifications, unreadCount, refreshNotifications, markNotificationRead, markAllNotificationsRead, toast } = useStore();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [prefs, setPrefs] = useState<Prefs>({});
  const [prefsLoading, setPrefsLoading] = useState(true);
  const [savingKey, setSavingKey] = useState<string | null>(null);

  const loadPrefs = useCallback(async () => {
    if (!user) { setPrefsLoading(false); return; }
    try {
      const p = await apiFetch<Prefs>('/api/notifications/preferences');
      setPrefs(p || {});
    } catch { /* keep defaults */ }
    finally { setPrefsLoading(false); }
  }, [user]);

  useEffect(() => {
    let alive = true;
    Promise.all([refreshNotifications().catch(() => {}), loadPrefs()]).finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [refreshNotifications, loadPrefs]);

  const refresh = async () => {
    setRefreshing(true);
    await Promise.all([refreshNotifications().catch(() => {}), loadPrefs()]);
    setRefreshing(false);
  };

  const sorted = useMemo(() => [...notifications].sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || ''))), [notifications]);

  const togglePref = async (channel: string, purpose: 'TRANSACTIONAL' | 'RECOVERY', value: boolean) => {
    const key = `${purpose}:${channel}`;
    setSavingKey(key);
    const prev = prefs;
    setPrefs(p => purpose === 'RECOVERY' ? { ...p, recovery: { ...(p.recovery || {}), [channel]: value } } : { ...p, [channel]: value });
    try {
      await apiFetch('/api/notifications/preferences', { method: 'POST', body: JSON.stringify({ channel, purpose, optedIn: value }) });
      toast('Preference saved');
    } catch (e) {
      setPrefs(prev);
      toast(errorMessage(e, 'Could not save preference'), 'error');
    } finally { setSavingKey(null); }
  };

  if (!user) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <PageHeader title="Notifications" subtitle="UPDATES & PREFERENCES" onBack={() => navigation.goBack()} />
        <EmptyState icon="notifications-outline" title="Sign in for notifications" subtitle="Order updates, shipment alerts, support replies and offers appear here." actionLabel="Sign in" onAction={() => navigation.navigate('Login')} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <PageHeader title="Notifications" subtitle="UPDATES & PREFERENCES" onBack={() => navigation.goBack()} />
      {loading ? <LoadingView label="Loading notifications…" /> : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 56 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.gold} colors={[colors.gold]} />}
        >
          <View style={styles.hero}>
            <View style={styles.heroGlow} />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={styles.heroIcon}><Ionicons name="notifications" size={21} color={colors.goldLight} /></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.heroTitle}>{unreadCount} unread</Text>
                <Text style={styles.heroSub}>{notifications.length} total updates · order, payment, returns & offers</Text>
              </View>
            </View>
            {unreadCount > 0 ? (
              <Pressable style={styles.markAllBtn} onPress={async () => { try { await markAllNotificationsRead(); toast('All notifications marked read'); } catch (e) { toast(errorMessage(e, 'Could not update notifications'), 'error'); } }}>
                <Ionicons name="checkmark-done-outline" size={15} color={colors.goldLight} />
                <Text style={styles.markAllText}>Mark all read</Text>
              </Pressable>
            ) : null}
          </View>

          <Text style={styles.sectionLabel}>YOUR UPDATES</Text>
          {sorted.length === 0 ? (
            <View style={styles.emptyCard}>
              <Ionicons name="notifications-off-outline" size={24} color={colors.goldDark} />
              <Text style={styles.emptyTitle}>No notifications yet</Text>
              <Text style={styles.emptySub}>Order confirmations, shipment updates, support replies and offers will appear here.</Text>
            </View>
          ) : sorted.map(n => (
            <Pressable
              key={String(n.id)}
              style={[styles.notifCard, !n.read && styles.notifUnread]}
              onPress={async () => {
                if (n.read) return;
                try { await markNotificationRead(String(n.id)); } catch {}
              }}
            >
              <View style={[styles.notifDot, n.read && { backgroundColor: colors.line }]} />
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <Text style={[styles.notifTitle, !n.read && { color: colors.ink }]} numberOfLines={2}>{n.title || 'Qvanto update'}</Text>
                  <View style={styles.channelPill}><Text style={styles.channelText}>{channelLabel(n.channel).toUpperCase()}</Text></View>
                </View>
                {n.message ? <Text style={styles.notifMsg}>{n.message}</Text> : null}
                <Text style={styles.notifTime}>{String(n.createdAt || '').slice(0, 16)} {!n.read ? '· tap to mark read' : ''}</Text>
              </View>
            </Pressable>
          ))}

          <Text style={styles.sectionLabel}>NOTIFICATION PREFERENCES</Text>
          <View style={styles.prefCard}>
            <Text style={styles.prefHint}>Choose how Qvanto contacts you about orders, returns and account updates.</Text>
            {prefsLoading ? <Text style={styles.prefHint}>Loading preferences…</Text> : CHANNELS.map(ch => (
              <View key={ch.key} style={styles.prefRow}>
                <View style={styles.prefIcon}><Ionicons name={ch.icon as any} size={17} color={colors.goldDark} /></View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.prefLabel}>{ch.label}</Text>
                  <Text style={styles.prefDesc}>{ch.desc}</Text>
                </View>
                <Switch
                  value={!!prefs[ch.key]}
                  onValueChange={v => togglePref(ch.key, 'TRANSACTIONAL', v)}
                  disabled={savingKey === `TRANSACTIONAL:${ch.key}`}
                  trackColor={{ false: colors.sandDark, true: colors.goldLight }}
                  thumbColor={prefs[ch.key] ? colors.goldDark : '#f4f0ea'}
                />
              </View>
            ))}
          </View>

          <Text style={styles.sectionLabel}>OFFERS & REMINDERS</Text>
          <View style={styles.prefCard}>
            <Text style={styles.prefHint}>Opt in to cart reminders and recovery offers. Every channel is off by default and you can opt out anytime. See your current offers in the Offers screen.</Text>
            {CHANNELS.map(ch => (
              <View key={ch.key} style={styles.prefRow}>
                <View style={styles.prefIcon}><Ionicons name={ch.icon as any} size={17} color={colors.goldDark} /></View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.prefLabel}>{ch.label}</Text>
                  <Text style={styles.prefDesc}>{RECOVERY_DESC[ch.key]}</Text>
                </View>
                <Switch
                  value={!!(prefs.recovery || {})[ch.key]}
                  onValueChange={v => togglePref(ch.key, 'RECOVERY', v)}
                  disabled={savingKey === `RECOVERY:${ch.key}`}
                  trackColor={{ false: colors.sandDark, true: colors.goldLight }}
                  thumbColor={(prefs.recovery || {})[ch.key] ? colors.goldDark : '#f4f0ea'}
                />
              </View>
            ))}
            <PrimaryButton label="View current offers" variant="outline" small onPress={() => navigation.navigate('Offers')} style={{ marginTop: 12 }} />
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.dark, borderRadius: 24, padding: 18, marginBottom: 6, overflow: 'hidden', ...shadow.card },
  heroGlow: { position: 'absolute', width: 170, height: 170, borderRadius: 85, backgroundColor: 'rgba(183,139,95,0.22)', top: -70, right: -40 },
  heroIcon: { width: 46, height: 46, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.10)', alignItems: 'center', justifyContent: 'center' },
  heroTitle: { color: '#fff', fontFamily: fonts.display, fontSize: 24, fontWeight: '700' },
  heroSub: { color: 'rgba(255,255,255,0.64)', fontSize: 11.5, marginTop: 3, lineHeight: 16, fontFamily: fonts.sans },
  markAllBtn: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 14, backgroundColor: 'rgba(255,255,255,0.10)', borderRadius: 999, paddingHorizontal: 11, paddingVertical: 7 },
  markAllText: { color: colors.goldLight, fontSize: 11, fontFamily: fonts.medium, fontWeight: '700' },
  sectionLabel: { fontSize: 10, letterSpacing: 1.6, color: colors.goldDark, fontFamily: fonts.medium, fontWeight: '800', marginTop: 22, marginBottom: 9, marginLeft: 3 },
  emptyCard: { alignItems: 'center', backgroundColor: colors.surface, borderRadius: 22, borderWidth: 1, borderColor: colors.line, padding: 24 },
  emptyTitle: { fontFamily: fonts.display, fontSize: 19, fontWeight: '700', color: colors.ink, marginTop: 9 },
  emptySub: { fontSize: 12, color: colors.muted, textAlign: 'center', lineHeight: 18, marginTop: 5, fontFamily: fonts.sans },
  notifCard: { flexDirection: 'row', gap: 10, backgroundColor: colors.surface, borderRadius: 18, borderWidth: 1, borderColor: colors.line, padding: 13, marginBottom: 9, ...shadow.soft },
  notifUnread: { borderColor: colors.goldLight, backgroundColor: '#FFFDF9' },
  notifDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.gold, marginTop: 5 },
  notifTitle: { flex: 1, fontSize: 12.5, color: colors.inkSoft, fontFamily: fonts.medium, fontWeight: '700', lineHeight: 17 },
  notifMsg: { fontSize: 11.5, color: colors.muted, lineHeight: 17, marginTop: 4, fontFamily: fonts.sans },
  notifTime: { fontSize: 9.5, color: colors.faint, marginTop: 6, fontFamily: fonts.sans },
  channelPill: { backgroundColor: colors.goldSoft, borderRadius: 999, paddingHorizontal: 6, paddingVertical: 3 },
  channelText: { fontSize: 7.5, color: colors.goldDark, letterSpacing: 0.7, fontFamily: fonts.medium, fontWeight: '800' },
  prefCard: { backgroundColor: colors.surface, borderRadius: 22, borderWidth: 1, borderColor: colors.line, padding: 16, ...shadow.soft },
  prefHint: { fontSize: 11.5, color: colors.muted, lineHeight: 17, marginBottom: 10, fontFamily: fonts.sans },
  prefRow: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 10, borderTopWidth: 1, borderColor: colors.line },
  prefIcon: { width: 36, height: 36, borderRadius: 12, backgroundColor: colors.goldSoft, alignItems: 'center', justifyContent: 'center' },
  prefLabel: { fontSize: 12.5, color: colors.ink, fontFamily: fonts.medium, fontWeight: '700' },
  prefDesc: { fontSize: 10.5, color: colors.muted, marginTop: 2, lineHeight: 15, fontFamily: fonts.sans },
});
