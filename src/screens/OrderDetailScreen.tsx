import React, { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { colors, fonts, radius, shadow, inr, categoryImage } from '../theme';
import { useStore, Order } from '../store/StoreContext';
import { apiFetch, errorMessage } from '../lib/api';
import { LoadingView, PageHeader, RemoteImage, PrimaryButton } from '../components/ui';
import { RazorpayModal, RazorpaySession } from '../components/RazorpayModal';
import { StatusPill } from './OrdersScreen';

export function OrderDetailScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { orders, user, products, verifyRazorpayPayment, refreshOrders, toast } = useStore();
  const id = String(route.params?.id || '');
  const justPlaced = String(route.params?.justPlaced || '') === '1';
  const [order, setOrder] = useState<Order | null>(orders.find(o => String(o.id) === id) || null);
  const [loading, setLoading] = useState(!order);
  const [rzpSession, setRzpSession] = useState<RazorpaySession | null>(null);
  const [paying, setPaying] = useState(false);
  const [tracking, setTracking] = useState<any>(null);
  const [cancelling, setCancelling] = useState(false);
  const paymentPending = String(route.params?.paymentPending || '') === '1';

  useEffect(() => {
    const found = orders.find(o => String(o.id) === id);
    if (found) { setOrder(found); setLoading(false); return; }
    if (!user) { setLoading(false); return; }
    let alive = true;
    apiFetch<Order[]>('/api/orders').then(list => {
      if (!alive) return;
      const match = Array.isArray(list) ? list.find(o => String(o.id) === id) : null;
      setOrder(match || null);
    }).catch(() => {}).finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [id, orders, user]);

  useEffect(() => {
    if (!user) return;
    let alive = true;
    apiFetch<any>(`/api/orders/${encodeURIComponent(id)}/tracking`)
      .then(t => { if (alive && t) setTracking(t); })
      .catch(() => {});
    return () => { alive = false; };
  }, [id, user, order?.status, order?.paymentStatus]);

  const cancelOrder = () => {
    if (!order) return;
    Alert.alert('Cancel this order?', 'All cancellable items in this order will be cancelled. Any eligible refund will be processed to your original payment method.', [
      { text: 'Keep order', style: 'cancel' },
      {
        text: 'Cancel order', style: 'destructive', onPress: async () => {
          setCancelling(true);
          try {
            const updated = await apiFetch<Order>(`/api/orders/${encodeURIComponent(order.id)}/cancel`, { method: 'POST', body: JSON.stringify({}) });
            setOrder(updated);
            await refreshOrders();
            toast('Order cancelled');
          } catch (e) { toast(errorMessage(e, 'Could not cancel order'), 'error'); }
          finally { setCancelling(false); }
        },
      },
    ]);
  };

  const payNow = async () => {
    if (!order) return;
    setPaying(true);
    try {
      const cfg = await apiFetch<{ enabled?: boolean; keyId?: string; message?: string }>('/api/payments/razorpay/config');
      if (!cfg || !cfg.enabled || !cfg.keyId) throw new Error(cfg?.message || 'Razorpay is not configured on the server');
      const amountPaise = Math.round(Number(order.total || 0) * 100);
      const rzpOrder = await apiFetch<{ order_id?: string; amount?: number; currency?: string }>('/api/create-order', {
        method: 'POST', body: JSON.stringify({ amount: amountPaise, currency: 'INR', receipt: String(order.id) }),
      });
      if (!rzpOrder?.order_id) throw new Error('Could not create Razorpay order');
      setRzpSession({
        orderId: order.id,
        keyId: cfg.keyId,
        rzpOrderId: rzpOrder.order_id,
        amount: Number(rzpOrder.amount || amountPaise),
        currency: rzpOrder.currency || 'INR',
        customerName: order.address?.name || user?.name || '',
        customerEmail: user?.email || '',
        customerPhone: order.address?.phone || user?.phone || '',
      });
    } catch (e: any) {
      toast(errorMessage(e, 'Could not open Razorpay checkout'), 'error');
    } finally { setPaying(false); }
  };

  const onPaySuccess = async (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature?: string }) => {
    if (!order) return;
    setRzpSession(null);
    try {
      const verified = await verifyRazorpayPayment(order.id, {
        razorpay_order_id: response.razorpay_order_id,
        razorpay_payment_id: response.razorpay_payment_id,
        razorpay_signature: response.razorpay_signature || '',
      });
      if (verified && verified.success === true) {
        toast('Payment successful');
        await refreshOrders();
        setOrder(prev => prev ? { ...prev, paymentStatus: 'CAPTURED', paymentStatusLabel: 'PAID' } : prev);
      } else {
        toast(verified?.message || 'Payment verification failed', 'error');
      }
    } catch (e: any) {
      toast(errorMessage(e, 'Payment verification failed'), 'error');
    }
  };

  if (loading) return <LoadingView label="Loading order…" />;
  if (!order) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <PageHeader title="Order details" onBack={() => navigation.goBack()} />
        <View style={{ padding: 30, alignItems: 'center' }}>
          <Text style={{ fontFamily: fonts.display, fontSize: 20, color: colors.ink }}>Order not found</Text>
          <PrimaryButton label="Back to orders" variant="dark" onPress={() => navigation.navigate('Orders')} style={{ marginTop: 18 }} />
        </View>
      </View>
    );
  }

  const items = order.items || [];
  const address = order.address || {};
  const steps = ['Ordered', 'Confirmed', 'Shipped', 'Delivered'];
  const statusRaw = String(order.status || 'PLACED').toUpperCase();
  const stepIndex = statusRaw.includes('DELIVER') ? 3 : statusRaw.includes('SHIP') ? 2 : ['CONFIRMED', 'PAID', 'PACKED', 'PROCESSING'].some(s => statusRaw.includes(s)) ? 1 : 0;
  const date = String(order.createdAt || order.date || '').slice(0, 16).replace('T', ' ');
  const subOrders = Array.isArray(tracking?.subOrders) ? tracking.subOrders : (Array.isArray(order.subOrders) ? order.subOrders : []);
  const shipments = Array.isArray(tracking?.shipments) ? tracking.shipments : [];
  const canCancel = !['CANCELLED', 'DELIVERED', 'COMPLETED', 'RETURNED', 'REJECTED'].includes(statusRaw)
    && !(subOrders.length > 0 && subOrders.every((so: any) => ['CANCELLED', 'REJECTED', 'DELIVERED', 'COMPLETED', 'RETURNED'].includes(String(so.status || '').toUpperCase())));

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <PageHeader title="Order details" subtitle={`ORDER ${order.id}`} onBack={() => navigation.goBack()} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 50 }}>
        {justPlaced ? (
          <View style={styles.successCard}>
            <View style={styles.successIcon}><Ionicons name="checkmark" size={24} color="#fff" /></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.successTitle}>Order confirmed</Text>
              <Text style={styles.successSub}>Thank you for shopping with Qvanto. We&apos;ve sent your order to the seller.</Text>
            </View>
          </View>
        ) : null}

        {order.paymentStatus === 'PENDING' && String(order.paymentMethod || '').toUpperCase() === 'RAZORPAY' ? (
          <View style={styles.pendingCard}>
            <View style={styles.pendingIcon}><Ionicons name="card-outline" size={20} color={colors.warning} /></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.pendingTitle}>Payment pending</Text>
              <Text style={styles.pendingSub}>{paymentPending ? 'Your order is saved. Complete payment to confirm it.' : 'Complete your Razorpay payment to confirm this order.'}</Text>
            </View>
            <PrimaryButton label="Pay now" small onPress={payNow} loading={paying} style={{ paddingHorizontal: 16 }} />
          </View>
        ) : null}

        <View style={styles.card}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <View>
              <Text style={styles.eyebrow}>ORDER</Text>
              <Text style={styles.orderId}>{order.id}</Text>
              <Text style={styles.date}>{date || 'Recent order'}</Text>
            </View>
            <View style={{ alignItems: 'flex-end', gap: 6 }}>
              <StatusPill status={order.status || 'PLACED'} />
              <StatusPill status={order.paymentStatus || 'PENDING'} />
            </View>
          </View>

          <View style={styles.timeline}>
            {steps.map((s, idx) => {
              const active = idx <= stepIndex;
              return (
                <View key={s} style={styles.timelineStep}>
                  <View style={[styles.timelineDot, active && { backgroundColor: colors.gold, borderColor: colors.gold }]}>
                    {active ? <Ionicons name="checkmark" size={10} color="#fff" /> : null}
                  </View>
                  {idx < steps.length - 1 ? <View style={[styles.timelineLine, idx < stepIndex && { backgroundColor: colors.gold }]} /> : null}
                  <Text style={[styles.timelineText, active && { color: colors.ink, fontWeight: '700' }]}>{s}</Text>
                </View>
              );
            })}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Items ({items.length})</Text>
          {items.map((it: any, idx: number) => {
            const matched = products.find(p => String(p.id) === String(it.productId || it.id) || p.name === it.name);
            const img = it.image || it.images?.[0] || matched?.images?.[0] || matched?.image || categoryImage(it.cat || matched?.cat);
            return (
              <View key={idx} style={styles.itemRow}>
                <RemoteImage path={img} style={styles.itemImg} radiusValue={14} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemName} numberOfLines={2}>{it.name || 'Product'}</Text>
                  <Text style={styles.itemMeta}>Qty {Number(it.qty || 1)} · {it.seller || 'Qvanto seller'}</Text>
                </View>
                <Text style={styles.itemPrice}>{inr(Number(it.unitPrice || it.price || 0) * Number(it.qty || 1))}</Text>
              </View>
            );
          })}
          <View style={styles.divider} />
          <View style={styles.row}><Text style={styles.label}>Subtotal</Text><Text style={styles.val}>{inr(order.subtotal ?? order.total ?? 0)}</Text></View>
          <View style={styles.row}><Text style={styles.label}>Delivery</Text><Text style={[styles.val, { color: colors.success }]}>{Number(order.shipping || 0) > 0 ? inr(order.shipping) : 'Free'}</Text></View>
          <View style={styles.row}><Text style={styles.label}>Payment</Text><Text style={styles.val}>{order.paymentMethod || 'COD'}</Text></View>
          <View style={styles.divider} />
          <View style={styles.row}><Text style={styles.totalLabel}>Total</Text><Text style={styles.totalVal}>{inr(order.total || 0)}</Text></View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Delivery address</Text>
          <Text style={styles.addrName}>{address.name || 'Customer'}</Text>
          <Text style={styles.addrText}>{[address.line1, address.city, address.state, address.pincode].filter(Boolean).join(', ') || 'Address on file'}</Text>
          {address.phone ? <Text style={styles.addrText}>Phone: {address.phone}</Text> : null}
        </View>

        {subOrders.length > 0 ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Seller fulfilment</Text>
            {subOrders.map((so: any, idx: number) => (
              <View key={String(so.id || idx)} style={[styles.subRow, idx > 0 && { borderTopWidth: 1, borderColor: colors.line }]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.subTitle}>{so.id}</Text>
                  <Text style={styles.subMeta}>{so.vendorId || 'Verified seller'} · {inr(Number(so.subtotal || 0))} · {(so.items || []).length} item{(so.items || []).length === 1 ? '' : 's'}</Text>
                </View>
                <StatusPill status={so.status || 'PENDING'} />
              </View>
            ))}
          </View>
        ) : null}

        {tracking ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Shipment tracking</Text>
            {shipments.length === 0 ? (
              <Text style={styles.trackEmpty}>No shipment has been created yet. The seller will dispatch your items soon.</Text>
            ) : shipments.map((sh: any, idx: number) => (
              <View key={String(sh.id || idx)} style={[styles.shipBox, idx > 0 && { marginTop: 12 }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <Text style={styles.subTitle}>{sh.id || 'Shipment'}</Text>
                  <StatusPill status={sh.status || 'CREATED'} />
                </View>
                <Text style={styles.subMeta}>{sh.provider || 'Courier'} · Tracking {sh.trackingNumber || '—'}</Text>
                {Array.isArray(sh.events) && sh.events.length > 0 ? (
                  <View style={styles.eventList}>
                    {sh.events.map((ev: any, i: number) => (
                      <View key={i} style={styles.eventRow}>
                        <View style={styles.eventDot} />
                        <View style={{ flex: 1 }}>
                          <Text style={styles.eventTitle}>{String(ev.status || '').replace(/_/g, ' ')}</Text>
                          <Text style={styles.eventSub}>{String(ev.at || '').slice(0, 16)}{ev.note ? ` · ${ev.note}` : ''}</Text>
                        </View>
                      </View>
                    ))}
                  </View>
                ) : null}
              </View>
            ))}
            {Array.isArray(order.statusHistory) && order.statusHistory.length > 0 ? (
              <View style={{ marginTop: 12, borderTopWidth: 1, borderColor: colors.line, paddingTop: 10 }}>
                {[...order.statusHistory].reverse().slice(0, 4).map((h: any, i: number) => (
                  <Text key={i} style={styles.historyLine}>• {String(h.status || '').replace(/_/g, ' ')} · {String(h.at || '').slice(0, 16)}{h.note ? ` · ${h.note}` : ''}</Text>
                ))}
              </View>
            ) : null}
          </View>
        ) : null}

        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 12 }}>
          <Pressable style={styles.helpRow} onPress={() => navigation.navigate('Returns', { orderId: order.id })}>
            <Ionicons name="return-down-back-outline" size={19} color={colors.goldDark} />
            <Text style={styles.helpText}>Return / refund</Text>
            <Ionicons name="chevron-forward" size={17} color={colors.muted} />
          </Pressable>
          <Pressable style={styles.helpRow} onPress={() => navigation.navigate('Support', { orderId: order.id })}>
            <Ionicons name="headset-outline" size={19} color={colors.goldDark} />
            <Text style={styles.helpText}>Need help?</Text>
            <Ionicons name="chevron-forward" size={17} color={colors.muted} />
          </Pressable>
        </View>

        {canCancel ? (
          <Pressable style={styles.cancelRow} onPress={cancelOrder} disabled={cancelling}>
            <Ionicons name="close-circle-outline" size={18} color={colors.danger} />
            <Text style={styles.cancelText}>{cancelling ? 'Cancelling order…' : 'Cancel this order'}</Text>
          </Pressable>
        ) : null}
      </ScrollView>
      <RazorpayModal
        session={rzpSession}
        onSuccess={onPaySuccess}
        onDismiss={() => { setRzpSession(null); toast('Payment cancelled', 'info'); }}
        onFailure={(message) => { setRzpSession(null); toast(message, 'error'); }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  successCard: { flexDirection: 'row', alignItems: 'center', gap: 13, backgroundColor: colors.successSoft, borderRadius: 22, padding: 16, marginBottom: 14, borderWidth: 1, borderColor: '#CFE4D9' },
  successIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.success, alignItems: 'center', justifyContent: 'center' },
  successTitle: { fontFamily: fonts.display, fontSize: 19, fontWeight: '700', color: colors.ink },
  successSub: { fontSize: 11.5, color: colors.inkSoft, lineHeight: 16, marginTop: 3, fontFamily: fonts.sans },
  card: { backgroundColor: colors.surface, borderRadius: 22, borderWidth: 1, borderColor: colors.line, padding: 18, marginBottom: 14, ...shadow.soft },
  cardTitle: { fontFamily: fonts.display, fontSize: 19, fontWeight: '700', color: colors.ink, marginBottom: 12 },
  eyebrow: { fontSize: 9, letterSpacing: 1.4, color: colors.goldDark, fontFamily: fonts.medium, fontWeight: '800' },
  orderId: { fontFamily: fonts.medium, fontSize: 17, fontWeight: '800', color: colors.ink, marginTop: 3 },
  date: { fontSize: 11, color: colors.muted, marginTop: 3, fontFamily: fonts.sans },
  timeline: { flexDirection: 'row', marginTop: 20, paddingTop: 4 },
  timelineStep: { flex: 1, alignItems: 'center' },
  timelineDot: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: colors.line, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', zIndex: 2 },
  timelineLine: { position: 'absolute', top: 10, left: '50%', right: '-50%', height: 2, backgroundColor: colors.line, zIndex: 1 },
  timelineText: { fontSize: 9.5, color: colors.muted, marginTop: 6, fontFamily: fonts.sans },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  itemImg: { width: 52, height: 52, borderRadius: 14 },
  itemName: { fontSize: 12.5, color: colors.ink, fontFamily: fonts.medium, fontWeight: '600' },
  itemMeta: { fontSize: 10.5, color: colors.muted, marginTop: 2, fontFamily: fonts.sans },
  itemPrice: { fontSize: 12.5, color: colors.ink, fontFamily: fonts.medium, fontWeight: '700' },
  divider: { height: 1, backgroundColor: colors.line, marginVertical: 11 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4 },
  label: { fontSize: 12.5, color: colors.muted, fontFamily: fonts.sans },
  val: { fontSize: 12.5, color: colors.ink, fontFamily: fonts.medium, fontWeight: '600' },
  totalLabel: { fontSize: 14, color: colors.ink, fontFamily: fonts.medium, fontWeight: '700' },
  totalVal: { fontSize: 20, color: colors.ink, fontFamily: fonts.medium, fontWeight: '800' },
  addrName: { fontSize: 13.5, color: colors.ink, fontFamily: fonts.medium, fontWeight: '700' },
  addrText: { fontSize: 12.5, color: colors.muted, lineHeight: 19, marginTop: 4, fontFamily: fonts.sans },
  pendingCard: { flexDirection: 'row', alignItems: 'center', gap: 11, backgroundColor: colors.warningSoft, borderRadius: 20, padding: 13, marginBottom: 14, borderWidth: 1, borderColor: '#F0DFBE' },
  pendingIcon: { width: 40, height: 40, borderRadius: 14, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  pendingTitle: { fontSize: 13.5, color: colors.ink, fontFamily: fonts.medium, fontWeight: '700' },
  pendingSub: { fontSize: 10.5, color: colors.muted, marginTop: 2, lineHeight: 15, fontFamily: fonts.sans },
  helpRow: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.goldSoft, borderRadius: 18, padding: 13 },
  helpText: { flex: 1, fontSize: 11.5, color: colors.inkSoft, fontFamily: fonts.medium, fontWeight: '600' },
  cancelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, backgroundColor: colors.dangerSoft, borderRadius: 18, padding: 14, borderWidth: 1, borderColor: '#F3D4CF' },
  cancelText: { fontSize: 12.5, color: colors.danger, fontFamily: fonts.medium, fontWeight: '700' },
  subRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 9 },
  subTitle: { fontSize: 12, color: colors.ink, fontFamily: fonts.medium, fontWeight: '700' },
  subMeta: { fontSize: 10.5, color: colors.muted, marginTop: 2, fontFamily: fonts.sans },
  trackEmpty: { fontSize: 12, color: colors.muted, lineHeight: 18, fontFamily: fonts.sans },
  shipBox: { backgroundColor: colors.surfaceWarm, borderRadius: 15, borderWidth: 1, borderColor: colors.line, padding: 12 },
  eventList: { marginTop: 8, gap: 7 },
  eventRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  eventDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.gold, marginTop: 4 },
  eventTitle: { fontSize: 10.5, color: colors.ink, fontFamily: fonts.medium, fontWeight: '700' },
  eventSub: { fontSize: 9.5, color: colors.muted, marginTop: 1, fontFamily: fonts.sans },
  historyLine: { fontSize: 10.5, color: colors.muted, lineHeight: 17, fontFamily: fonts.sans },
});
