import React, { useCallback, useEffect, useState } from 'react';
import {
  KeyboardAvoidingView, Platform, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { colors, fonts, radius, shadow } from '../theme';
import { useStore } from '../store/StoreContext';
import { apiFetch, errorMessage } from '../lib/api';
import { EmptyState, Field, LoadingView, PageHeader, PrimaryButton } from '../components/ui';
import { StatusPill } from './OrdersScreen';

const CATEGORIES = ['Order', 'Payment', 'Return', 'Delivery', 'Other'];
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];

export function SupportScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { user, orders, toast } = useStore();
  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Create ticket form
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('Order');
  const [priority, setPriority] = useState('MEDIUM');
  const [orderId, setOrderId] = useState(String(route.params?.orderId || ''));
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Thread view
  const [openId, setOpenId] = useState<string | null>(null);
  const [thread, setThread] = useState<{ ticket?: any; messages?: any[] } | null>(null);
  const [threadLoading, setThreadLoading] = useState(false);
  const [reply, setReply] = useState('');
  const [replyBusy, setReplyBusy] = useState(false);
  const [replyError, setReplyError] = useState<string | null>(null);

  const loadTickets = useCallback(async (silent = false) => {
    if (!user) { setTickets([]); setLoading(false); return; }
    if (!silent) setLoading(true);
    try {
      const data = await apiFetch<any[]>('/api/support/tickets');
      setTickets(Array.isArray(data) ? data : []);
      setError(null);
    } catch (e) {
      setError(errorMessage(e, 'Could not load support tickets'));
    } finally { setLoading(false); }
  }, [user]);

  const refreshAll = async () => {
    setRefreshing(true);
    await loadTickets(true);
    setRefreshing(false);
  };

  useEffect(() => { loadTickets(); }, [loadTickets]);

  const openTicket = async (id: string) => {
    setOpenId(id);
    setThread(null);
    setThreadLoading(true);
    setReplyError(null);
    try {
      const data = await apiFetch<{ ticket?: any; messages?: any[] }>(`/api/support/tickets/${encodeURIComponent(id)}/messages`);
      setThread(data || {});
    } catch (e) {
      setReplyError(errorMessage(e, 'Could not open conversation'));
    } finally { setThreadLoading(false); }
  };

  const closeTicket = () => {
    setOpenId(null); setThread(null); setReply(''); setReplyError(null);
    loadTickets(true);
  };

  const createTicket = async () => {
    setFormError(null);
    if (!subject.trim()) { setFormError('Please enter a subject.'); return; }
    if (!message.trim()) { setFormError('Please describe your issue.'); return; }
    setBusy(true);
    try {
      const created = await apiFetch<any>('/api/support/tickets', {
        method: 'POST',
        body: JSON.stringify({ subject: subject.trim(), category, priority, orderId: orderId.trim() || undefined }),
      });
      const id = String(created?.id || '');
      if (id) {
        await apiFetch(`/api/support/tickets/${encodeURIComponent(id)}/messages`, {
          method: 'POST', body: JSON.stringify({ message: message.trim() }),
        }).catch(() => {});
      }
      setSubject(''); setMessage(''); setOrderId(''); setFormError(null);
      toast('Support ticket created');
      await loadTickets(true);
      if (id) await openTicket(id);
    } catch (e) {
      setFormError(errorMessage(e, 'Could not create ticket'));
    } finally { setBusy(false); }
  };

  const sendReply = async () => {
    setReplyError(null);
    if (!reply.trim()) { setReplyError('Please type a message.'); return; }
    if (!openId) return;
    setReplyBusy(true);
    try {
      await apiFetch(`/api/support/tickets/${encodeURIComponent(openId)}/messages`, {
        method: 'POST', body: JSON.stringify({ message: reply.trim() }),
      });
      setReply('');
      const data = await apiFetch<{ ticket?: any; messages?: any[] }>(`/api/support/tickets/${encodeURIComponent(openId)}/messages`);
      setThread(data || {});
      toast('Reply sent to Qvanto Support');
      loadTickets(true);
    } catch (e) {
      setReplyError(errorMessage(e, 'Could not send reply'));
    } finally { setReplyBusy(false); }
  };

  if (!user) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <PageHeader title="Support" subtitle="HELP CENTRE" onBack={() => navigation.goBack()} />
        <EmptyState
          icon="headset-outline"
          title="Sign in for support"
          subtitle="Create tickets, chat with our support team and track your issues in one place."
          actionLabel="Sign in"
          onAction={() => navigation.navigate('Login')}
        />
      </View>
    );
  }

  if (openId) {
    const t = thread?.ticket || tickets.find(x => String(x.id) === openId) || { id: openId };
    const msgs = thread?.messages || [];
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <PageHeader title="Conversation" subtitle={`TICKET ${t.id || openId}`} onBack={closeTicket} />
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: Math.max(insets.bottom, 18) + 20 }}>
            <View style={styles.ticketCard}>
              <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.ticketSubject}>{t.subject || 'Support ticket'}</Text>
                  <Text style={styles.ticketMeta}>{t.id} · {t.category || 'General'} · Priority {t.priority || 'MEDIUM'}{t.orderId ? ` · ${t.orderId}` : ''}</Text>
                </View>
                <StatusPill status={t.status || 'OPEN'} />
              </View>
              <View style={styles.slaRow}>
                <Ionicons name="time-outline" size={14} color={colors.goldDark} />
                <Text style={styles.slaText}>Support usually replies within {String(t.priority || 'MEDIUM').toUpperCase() === 'URGENT' ? '1 hour' : String(t.priority || 'MEDIUM').toUpperCase() === 'HIGH' ? '4 hours' : '24 hours'}.</Text>
              </View>
            </View>

            {threadLoading ? (
              <View style={{ paddingVertical: 30 }}><LoadingView label="Loading conversation…" /></View>
            ) : msgs.length === 0 ? (
              <View style={styles.noMessages}>
                <Ionicons name="chatbubbles-outline" size={24} color={colors.goldDark} />
                <Text style={styles.noMessagesText}>No messages yet. Send a message below and our support team will reply here.</Text>
              </View>
            ) : (
              <View style={{ gap: 10, marginTop: 4 }}>
                {msgs.map((m, idx) => {
                  const agent = String(m.senderType || '').toUpperCase() === 'AGENT';
                  return (
                    <View key={String(m.id || idx)} style={[styles.bubbleRow, agent ? styles.bubbleRowAgent : styles.bubbleRowCustomer]}>
                      {agent ? <View style={styles.agentAvatar}><Ionicons name="headset-outline" size={15} color={colors.goldDark} /></View> : null}
                      <View style={[styles.bubble, agent ? styles.bubbleAgent : styles.bubbleCustomer]}>
                        <Text style={[styles.bubbleText, agent ? { color: colors.ink } : { color: '#fff' }]}>{m.message || ''}</Text>
                        <Text style={[styles.bubbleTime, agent ? { color: colors.muted } : { color: 'rgba(255,255,255,0.65)' }]}>
                          {agent ? 'Qvanto Support' : 'You'} · {String(m.createdAt || '').slice(0, 16)}
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}

            <View style={styles.replyCard}>
              <Text style={styles.cardTitle}>Reply to support</Text>
              {replyError ? <Text style={styles.formError}>{replyError}</Text> : null}
              <TextInput
                style={styles.textArea}
                value={reply}
                onChangeText={setReply}
                placeholder="Type your message…"
                placeholderTextColor={colors.faint}
                multiline
                textAlignVertical="top"
              />
              <PrimaryButton label="Send reply" icon="send-outline" onPress={sendReply} loading={replyBusy} style={{ marginTop: 12 }} />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    );
  }

  if (loading && tickets.length === 0) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <PageHeader title="Support" subtitle="HELP CENTRE" onBack={() => navigation.goBack()} />
        <LoadingView label="Loading support…" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <PageHeader title="Support" subtitle="HELP CENTRE" onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: Math.max(insets.bottom, 18) + 28 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refreshAll} tintColor={colors.gold} colors={[colors.gold]} />}
        >
          <View style={styles.hero}>
            <View style={styles.heroGlow} />
            <Text style={styles.heroEyebrow}>QVANTO CARE</Text>
            <Text style={styles.heroTitle}>How can we help?</Text>
            <Text style={styles.heroSub}>Raise a ticket and our support team will get back to you with order, payment or delivery help.</Text>
            <View style={styles.heroActions}>
              <Pressable style={styles.contactChip} onPress={() => toast('Email support@qvanto.com for urgent issues', 'info')}>
                <Ionicons name="mail-outline" size={14} color={colors.goldLight} />
                <Text style={styles.contactText}>support@qvanto.com</Text>
              </Pressable>
              <Pressable style={styles.contactChip} onPress={() => navigation.navigate(user ? 'Returns' : 'Login', user ? undefined : { redirect: 'Returns' })}>
                <Ionicons name="return-down-back-outline" size={14} color={colors.goldLight} />
                <Text style={styles.contactText}>Returns & refunds</Text>
              </Pressable>
              <View style={styles.contactChip}>
                <Ionicons name="time-outline" size={14} color={colors.goldLight} />
                <Text style={styles.contactText}>Mon–Sat · 9am–8pm IST</Text>
              </View>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Create a support ticket</Text>
            {formError ? <Text style={styles.formError}>{formError}</Text> : null}
            <Field label="Subject" value={subject} onChangeText={setSubject} placeholder="Brief summary of your issue" />
            <Text style={styles.fieldLabel}>Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 14 }}>
              {CATEGORIES.map(c => (
                <Pressable key={c} onPress={() => setCategory(c)} style={[styles.optionChip, category === c && styles.optionChipActive]}>
                  <Text style={[styles.optionText, category === c && styles.optionTextActive]}>{c}</Text>
                </Pressable>
              ))}
            </ScrollView>
            <Text style={styles.fieldLabel}>Priority</Text>
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
              {PRIORITIES.map(p => {
                const active = priority === p;
                return (
                  <Pressable key={p} onPress={() => setPriority(p)} style={[styles.optionChip, active && styles.optionChipActive]}>
                    <Text style={[styles.optionText, active && styles.optionTextActive]}>{p}</Text>
                  </Pressable>
                );
              })}
            </View>
            <Field label="Order ID (optional)" value={orderId} onChangeText={setOrderId} placeholder="e.g. QV-100001" autoCapitalize="characters" />
            {orders.length > 0 ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 14 }}>
                {orders.slice(0, 5).map(o => (
                  <Pressable key={o.id} onPress={() => setOrderId(String(o.id))} style={[styles.orderChip, orderId === String(o.id) && styles.orderChipActive]}>
                    <Text style={[styles.orderChipText, orderId === String(o.id) && { color: '#fff' }]}>{o.id}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            ) : null}
            <Text style={styles.fieldLabel}>Describe your issue</Text>
            <TextInput
              style={styles.textArea}
              value={message}
              onChangeText={setMessage}
              placeholder="Tell us what happened and how we can help…"
              placeholderTextColor={colors.faint}
              multiline
              textAlignVertical="top"
            />
            <PrimaryButton label="Submit ticket" icon="paper-plane-outline" onPress={createTicket} loading={busy} style={{ marginTop: 14 }} />
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 22, marginBottom: 10, paddingHorizontal: 4 }}>
            <Text style={styles.sectionTitle}>Your tickets</Text>
            <Text style={styles.sectionCount}>{tickets.length} {tickets.length === 1 ? 'ticket' : 'tickets'}</Text>
          </View>

          {error ? <Text style={styles.formError}>{error}</Text> : null}
          {tickets.length === 0 ? (
            <View style={styles.emptyTickets}>
              <Ionicons name="ticket-outline" size={24} color={colors.goldDark} />
              <Text style={styles.emptyTitle}>No support tickets yet</Text>
              <Text style={styles.emptySub}>Have a question about an order? Create a ticket above and we&apos;ll help you out.</Text>
            </View>
          ) : (
            [...tickets].sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || ''))).map(t => (
              <Pressable key={String(t.id)} style={styles.ticketRow} onPress={() => openTicket(String(t.id))}>
                <View style={styles.ticketIcon}><Ionicons name="chatbubble-ellipses-outline" size={19} color={colors.goldDark} /></View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.ticketRowTitle} numberOfLines={1}>{t.subject || 'Support request'}</Text>
                  <Text style={styles.ticketRowMeta}>{t.id} · {t.category || 'General'} · {t.priority || 'MEDIUM'}{t.orderId ? ` · ${t.orderId}` : ''}</Text>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 6 }}>
                  <StatusPill status={t.status || 'OPEN'} />
                  <Ionicons name="chevron-forward" size={16} color={colors.faint} />
                </View>
              </Pressable>
            ))
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.dark, borderRadius: 24, padding: 20, overflow: 'hidden', marginBottom: 14, ...shadow.card },
  heroGlow: { position: 'absolute', width: 190, height: 190, borderRadius: 95, backgroundColor: 'rgba(183,139,95,0.22)', top: -80, right: -50 },
  heroEyebrow: { color: colors.goldLight, fontSize: 9.5, letterSpacing: 1.6, fontFamily: fonts.medium, fontWeight: '800', marginBottom: 7 },
  heroTitle: { color: '#fff', fontFamily: fonts.display, fontSize: 26, fontWeight: '700', lineHeight: 31 },
  heroSub: { color: 'rgba(255,255,255,0.68)', fontSize: 12.5, lineHeight: 18, marginTop: 7, fontFamily: fonts.sans },
  heroActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  contactChip: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(255,255,255,0.10)', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6 },
  contactText: { color: '#fff', fontSize: 10.5, fontFamily: fonts.medium, fontWeight: '600' },
  card: { backgroundColor: colors.surface, borderRadius: 24, borderWidth: 1, borderColor: colors.line, padding: 18, ...shadow.soft },
  cardTitle: { fontFamily: fonts.display, fontSize: 20, fontWeight: '700', color: colors.ink, marginBottom: 14 },
  formError: { color: colors.danger, fontSize: 12, lineHeight: 17, backgroundColor: colors.dangerSoft, borderRadius: 10, padding: 10, marginBottom: 12, fontFamily: fonts.sans },
  fieldLabel: { fontSize: 11.5, letterSpacing: 0.6, textTransform: 'uppercase', color: colors.muted, fontFamily: fonts.medium, fontWeight: '700', marginBottom: 7 },
  optionChip: { paddingHorizontal: 13, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface },
  optionChipActive: { backgroundColor: colors.ink, borderColor: colors.ink },
  optionText: { fontSize: 11.5, color: colors.inkSoft, fontFamily: fonts.medium, fontWeight: '600' },
  optionTextActive: { color: '#fff' },
  orderChip: { paddingHorizontal: 11, paddingVertical: 7, borderRadius: 10, backgroundColor: colors.goldSoft },
  orderChipActive: { backgroundColor: colors.goldDark },
  orderChipText: { fontSize: 10.5, color: colors.goldDark, fontFamily: fonts.medium, fontWeight: '700' },
  textArea: { minHeight: 100, borderRadius: 15, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surfaceWarm, padding: 14, fontSize: 14, lineHeight: 20, color: colors.ink, fontFamily: fonts.sans },
  sectionTitle: { fontFamily: fonts.display, fontSize: 21, fontWeight: '700', color: colors.ink },
  sectionCount: { fontSize: 11.5, color: colors.muted, fontFamily: fonts.sans },
  emptyTickets: { alignItems: 'center', backgroundColor: colors.surface, borderRadius: 20, borderWidth: 1, borderColor: colors.line, padding: 26 },
  emptyTitle: { fontFamily: fonts.display, fontSize: 18, fontWeight: '700', color: colors.ink, marginTop: 10 },
  emptySub: { fontSize: 12, color: colors.muted, lineHeight: 18, textAlign: 'center', marginTop: 5, fontFamily: fonts.sans },
  ticketRow: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.surface, borderRadius: 20, borderWidth: 1, borderColor: colors.line, padding: 13, marginBottom: 10, ...shadow.soft },
  ticketIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: colors.goldSoft, alignItems: 'center', justifyContent: 'center' },
  ticketRowTitle: { fontSize: 13.5, color: colors.ink, fontFamily: fonts.medium, fontWeight: '700' },
  ticketRowMeta: { fontSize: 10.5, color: colors.muted, marginTop: 3, fontFamily: fonts.sans },
  ticketCard: { backgroundColor: colors.surface, borderRadius: 22, borderWidth: 1, borderColor: colors.line, padding: 16, marginBottom: 14, ...shadow.soft },
  ticketSubject: { fontFamily: fonts.display, fontSize: 21, fontWeight: '700', color: colors.ink, lineHeight: 26 },
  ticketMeta: { fontSize: 11, color: colors.muted, marginTop: 5, lineHeight: 16, fontFamily: fonts.sans },
  slaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12, backgroundColor: colors.goldSoft, borderRadius: 12, padding: 10 },
  slaText: { flex: 1, fontSize: 11, color: colors.inkSoft, fontFamily: fonts.sans },
  noMessages: { alignItems: 'center', padding: 26, backgroundColor: colors.surface, borderRadius: 20, borderWidth: 1, borderColor: colors.line, marginBottom: 14 },
  noMessagesText: { fontSize: 12.5, color: colors.muted, textAlign: 'center', lineHeight: 19, marginTop: 8, fontFamily: fonts.sans },
  bubbleRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 7, marginBottom: 2 },
  bubbleRowAgent: { justifyContent: 'flex-start' },
  bubbleRowCustomer: { justifyContent: 'flex-end' },
  agentAvatar: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.goldSoft, alignItems: 'center', justifyContent: 'center' },
  bubble: { maxWidth: '80%', borderRadius: 18, paddingHorizontal: 14, paddingVertical: 10 },
  bubbleAgent: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderBottomLeftRadius: 5 },
  bubbleCustomer: { backgroundColor: colors.ink, borderBottomRightRadius: 5 },
  bubbleText: { fontSize: 13, lineHeight: 19, fontFamily: fonts.sans },
  bubbleTime: { fontSize: 9.5, marginTop: 5, fontFamily: fonts.sans },
  replyCard: { backgroundColor: colors.surface, borderRadius: 22, borderWidth: 1, borderColor: colors.line, padding: 16, marginTop: 14, ...shadow.soft },
});
