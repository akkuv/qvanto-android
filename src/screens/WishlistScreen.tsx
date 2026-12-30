import React from 'react';
import { FlatList, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, fonts } from '../theme';
import { useStore } from '../store/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { EmptyState, LoadingView } from '../components/ui';

export function WishlistScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const { width } = useWindowDimensions();
  const { wishlist, user, loading } = useStore();
  const gridWidth = (width - 40 - 14) / 2;

  if (loading && !user) return <LoadingView label="Loading your favourites…" />;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top + 10 }}>
      <View style={styles.head}>
        <View>
          <Text style={styles.eyebrow}>SAVED FOR LATER</Text>
          <Text style={styles.title}>Wishlist</Text>
        </View>
        <View style={styles.countPill}>
          <Ionicons name="heart" size={13} color={colors.goldDark} />
          <Text style={styles.countText}>{wishlist.length}</Text>
        </View>
      </View>

      {!user ? (
        <EmptyState
          icon="heart-outline"
          title="Save your favourites"
          subtitle="Sign in to create a wishlist and keep track of products you love."
          actionLabel="Sign in"
          onAction={() => navigation.navigate('Auth', { redirect: 'Home' })}
        />
      ) : wishlist.length === 0 ? (
        <EmptyState
          icon="heart-outline"
          title="Nothing saved yet"
          subtitle="Tap the heart on any product to keep it here for later."
          actionLabel="Discover products"
          onAction={() => navigation.navigate('HomeTab')}
        />
      ) : (
        <FlatList
          data={wishlist}
          keyExtractor={p => String(p.id)}
          numColumns={2}
          columnWrapperStyle={{ gap: 14 }}
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 124, gap: 22 }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => <ProductCard product={item} width={gridWidth} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  head: { paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  eyebrow: { fontSize: 10, letterSpacing: 1.8, color: colors.goldDark, fontFamily: fonts.medium, fontWeight: '800', marginBottom: 3 },
  title: { fontFamily: fonts.display, fontSize: 28, fontWeight: '700', color: colors.ink, letterSpacing: -0.4 },
  countPill: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: colors.goldSoft, paddingHorizontal: 11, paddingVertical: 6, borderRadius: 999 },
  countText: { fontSize: 11.5, color: colors.goldDark, fontFamily: fonts.medium, fontWeight: '700' },
});
