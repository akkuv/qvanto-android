import React from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, fonts, radius, shadow, inr } from '../theme';
import { useStore } from '../store/StoreContext';
import { EmptyState, PageHeader, LoadingView } from '../components/ui';

export function statusTone(status?: string) {
  const s = String(status || '').toUpperCase();
  if (['DELIVERED', 'COMPLETED', 'CAPTURED', 'PAID', 'APPROVED'].includes(s)) return { bg: colors.successSoft, fg: colors.success };
  if (['CANCELLED', 'FAILED', 'REJECTED', 'REFUNDED'].includes(s)) return { bg: colors.dangerSoft, fg: colors.danger };
  if (['SHIPPED', 'IN_TRANSIT', 'OUT_FOR_DELIVERY'].includes(s)) return { bg: '#E8EFF8', fg: '#315F9B' };
  return { bg: colors.warningSoft, fg: colors.warning };
}

export function StatusPill({ status }: { status?: string }) {
  const tone = statusTone(status);
  return (
    <View style={[styles.pill, { backgroundColor: tone.bg }]}>
      <Text style={[styles.pillText, { color: tone.fg }]}>{String(status || 'PENDING').replace(/_/g, ' ')}</Text>
    </View>
  );
}

export function OrdersScreen() {
  const navigation = useNavigation<any>();
  const { orders, user, refresh, refreshing, loading } = useStore();

  if (!user) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <PageHeader title="My orders" subtitle="ORDER HISTORY" onBack={() => navigation.goBack()} />
        <EmptyState icon="receipt-outline" title="Sign in to see orders" subtitle="Your orders, invoices and delivery updates will appear here." actionLabel="Sign in" onAction={() => navigation.navigate('Auth', { redirect: 'Home' })} />
      </View>
    );
  }
  if (loading && !orders.length) return <LoadingView label="Loading orders…" />;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <PageHeader title="My orders" subtitle={`${orders.length} ${orders.length === 1 ? 'ORDER' : 'ORDERS'}`} onBack={() => navigation.goBack()} />
      <FlatList
        data={orders}
        keyExtractor={o => String(o.id)}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 50, gap: 12 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.gold} colors={[colors.gold]} />}
        renderItem={({ item }) => {
          const items = item.items || [];
          const date = String(item.createdAt || item.date || '').slice(0, 10);
          return (
            <Pressable style={styles.card} onPress={() => navigation.navigate('Order', { id: item.id })}>
              <View style={styles.cardTop}>
                <View>
                  <Text style={styles.orderId}>{item.id}</Text>
                  <Text style={styles.date}>{date || 'Recent order'}</Text>
                </View>
                <StatusPill status={item.status} />
              </View>
              <View style={styles.itemsRow}>
                <View style={{ flex: 1 }}>
                  {items.slice(0, 2).map((it: any, idx: number) => (
                    <Text key={idx} style={styles.itemLine} numberOfLines={1}>{Number(it.qty || 1)} × {it.name || 'Product'}</Text>
                  ))}
                  {items.length > 2 ? <Text style={styles.more}>+{items.length - 2} more item{items.length - 2 > 1 ? 's' : ''}</Text> : null}
                  {items.length === 0 ? <Text style={styles.itemLine}>Order details</Text> : null}
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.total}>{inr(item.total || 0)}</Text>
                  <Text style={styles.pay}>{item.paymentMethod || 'COD'} · {item.paymentStatus || 'PENDING'}</Text>
                </View>
              </View>
              <View style={styles.cardFoot}>
                <Text style={styles.viewText}>View order details</Text>
                <Ionicons name="arrow-forward" size={15} color={colors.goldDark} />
              </View>
            </Pressable>
          );
        }}
        ListEmptyComponent={(
          <EmptyState icon="receipt-outline" title="No orders yet" subtitle="When you place an order, it will appear here with live tracking updates." actionLabel="Start shopping" onAction={() => navigation.navigate('Home', { screen: 'HomeTab' })} />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  pillText: { fontSize: 9.5, fontFamily: fonts.medium, fontWeight: '800', letterSpacing: 0.6 },
  card: { backgroundColor: colors.surface, borderRadius: 22, borderWidth: 1, borderColor: colors.line, padding: 16, ...shadow.soft },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 },
  orderId: { fontFamily: fonts.medium, fontSize: 14, fontWeight: '800', color: colors.ink, letterSpacing: 0.2 },
  date: { fontSize: 11, color: colors.muted, marginTop: 3, fontFamily: fonts.sans },
  itemsRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 14, backgroundColor: colors.surfaceWarm, borderRadius: 14, padding: 12 },
  itemLine: { fontSize: 12.5, color: colors.inkSoft, fontFamily: fonts.sans, marginBottom: 3 },
  more: { fontSize: 11, color: colors.muted, fontFamily: fonts.sans },
  total: { fontSize: 16, color: colors.ink, fontFamily: fonts.medium, fontWeight: '800' },
  pay: { fontSize: 9.5, color: colors.muted, marginTop: 3, fontFamily: fonts.sans },
  cardFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 13 },
  viewText: { fontSize: 12, color: colors.goldDark, fontFamily: fonts.medium, fontWeight: '700' },
});
