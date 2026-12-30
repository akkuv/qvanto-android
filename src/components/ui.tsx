import React from 'react';
import {
  ActivityIndicator, Pressable, StyleSheet, Text, TextInput, TextInputProps,
  View, ViewStyle, StyleProp, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { colors, fonts, radius, shadow, inr, categoryImage } from '../theme';
import { assetUrl } from '../lib/api';

export function Logo({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
      <Text style={[styles.logo, { color: light ? '#fff' : colors.ink, fontSize: compact ? 19 : 23 }]}>QVANTO</Text>
      <Text style={[styles.logoDot, { color: colors.gold, fontSize: compact ? 20 : 24 }]}>.</Text>
    </View>
  );
}

export function IconButton({
  name, onPress, color = colors.ink, bg = colors.surface, size = 20, style, bordered = true,
}: {
  name: string; onPress?: () => void; color?: string; bg?: string; size?: number; style?: StyleProp<ViewStyle>; bordered?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={name}
      hitSlop={8}
      style={({ pressed }) => [
        styles.iconBtn,
        { backgroundColor: bg, borderWidth: bordered ? 1 : 0, borderColor: colors.line, opacity: pressed ? 0.72 : 1 },
        style,
      ]}
    >
      <Ionicons name={name as any} size={size} color={color} />
    </Pressable>
  );
}

export function PrimaryButton({
  label, onPress, variant = 'gold', loading = false, disabled = false, icon, style, textStyle, small = false,
}: {
  label: string; onPress?: () => void; variant?: 'gold' | 'dark' | 'outline' | 'ghost' | 'light';
  loading?: boolean; disabled?: boolean; icon?: string; style?: StyleProp<ViewStyle>;
  textStyle?: object; small?: boolean;
}) {
  const bg = variant === 'gold' ? colors.gold : variant === 'dark' ? colors.ink : variant === 'light' ? colors.white : 'transparent';
  const fg = variant === 'gold' ? '#fff' : variant === 'dark' ? '#fff' : variant === 'light' ? colors.ink : variant === 'outline' ? colors.ink : colors.goldDark;
  const border = variant === 'outline' ? colors.ink : variant === 'ghost' ? 'transparent' : bg;
  return (
    <Pressable
      onPress={disabled || loading ? undefined : onPress}
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      style={({ pressed }) => [
        styles.btn,
        { backgroundColor: bg, borderColor: border, borderWidth: 1, opacity: disabled ? 0.45 : pressed ? 0.86 : 1 },
        small && styles.btnSmall,
        variant === 'gold' && shadow.soft,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} size="small" />
      ) : (
        <>
          {icon ? <Ionicons name={icon as any} size={small ? 15 : 18} color={fg} style={{ marginRight: 7 }} /> : null}
          <Text style={[styles.btnText, { color: fg, fontSize: small ? 13 : 15 }, textStyle]}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}

export function Chip({
  label, selected = false, onPress, icon,
}: { label: string; selected?: boolean; onPress?: () => void; icon?: string }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.chip,
        { backgroundColor: selected ? colors.ink : colors.surface, borderColor: selected ? colors.ink : colors.line, opacity: pressed ? 0.75 : 1 },
      ]}
    >
      {icon ? <Ionicons name={icon as any} size={14} color={selected ? colors.goldLight : colors.muted} style={{ marginRight: 6 }} /> : null}
      <Text style={[styles.chipText, { color: selected ? '#fff' : colors.inkSoft }]}>{label}</Text>
    </Pressable>
  );
}

export function RatingPill({ rating, small = false }: { rating?: number; small?: boolean }) {
  if (!rating) return null;
  return (
    <View style={[styles.ratingPill, small && { paddingHorizontal: 7, paddingVertical: 3 }]}>
      <Ionicons name="star" size={small ? 10 : 12} color={colors.star} />
      <Text style={[styles.ratingText, small && { fontSize: 10.5 }]}>{Number(rating).toFixed(1)}</Text>
    </View>
  );
}

export function SectionHeading({
  title, eyebrow, action, onAction,
}: { title: string; eyebrow?: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.sectionHead}>
      <View style={{ flex: 1 }}>
        {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      {action && onAction ? (
        <Pressable onPress={onAction} style={styles.sectionAction} hitSlop={8}>
          <Text style={styles.sectionActionText}>{action}</Text>
          <Ionicons name="arrow-forward" size={14} color={colors.goldDark} />
        </Pressable>
      ) : null}
    </View>
  );
}

export function QtyStepper({
  qty, onChange, compact = false,
}: { qty: number; onChange: (next: number) => void; compact?: boolean }) {
  return (
    <View style={[styles.stepper, compact && { height: 32, width: 96 }]}>
      <Pressable onPress={() => onChange(qty - 1)} hitSlop={6} style={styles.stepperBtn} accessibilityLabel="Decrease quantity">
        <Ionicons name="remove" size={compact ? 14 : 16} color={colors.ink} />
      </Pressable>
      <Text style={[styles.stepperQty, compact && { fontSize: 12.5 }]}>{qty}</Text>
      <Pressable onPress={() => onChange(qty + 1)} hitSlop={6} style={styles.stepperBtn} accessibilityLabel="Increase quantity">
        <Ionicons name="add" size={compact ? 14 : 16} color={colors.ink} />
      </Pressable>
    </View>
  );
}

export function PageHeader({
  title, subtitle, onBack, right,
}: { title: string; subtitle?: string; onBack?: () => void; right?: React.ReactNode }) {
  return (
    <View style={styles.pageHeader}>
      {onBack ? <IconButton name="chevron-back" onPress={onBack} style={{ marginRight: 12 }} /> : null}
      <View style={{ flex: 1 }}>
        {subtitle ? <Text style={styles.eyebrow}>{subtitle}</Text> : null}
        <Text style={styles.pageTitle} numberOfLines={1}>{title}</Text>
      </View>
      {right}
    </View>
  );
}

export function Field({
  label, error, style, ...props
}: TextInputProps & { label?: string; error?: string; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ marginBottom: 14 }, style]}>
      {label ? <Text style={styles.fieldLabel}>{label}</Text> : null}
      <TextInput
        placeholderTextColor={colors.faint}
        style={[styles.input, error ? { borderColor: colors.danger } : null]}
        {...props}
      />
      {error ? <Text style={styles.fieldError}>{error}</Text> : null}
    </View>
  );
}

export function EmptyState({
  icon = 'bag-handle-outline', title, subtitle, actionLabel, onAction,
}: { icon?: string; title: string; subtitle?: string; actionLabel?: string; onAction?: () => void }) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <Ionicons name={icon as any} size={30} color={colors.goldDark} />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      {subtitle ? <Text style={styles.emptySub}>{subtitle}</Text> : null}
      {actionLabel && onAction ? <PrimaryButton label={actionLabel} onPress={onAction} style={{ marginTop: 20, paddingHorizontal: 28 }} /> : null}
    </View>
  );
}

export function LoadingView({ label = 'Loading…' }: { label?: string }) {
  return (
    <View style={styles.centerState}>
      <ActivityIndicator color={colors.gold} size="large" />
      <Text style={styles.centerStateText}>{label}</Text>
    </View>
  );
}

export function ErrorView({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <View style={styles.centerState}>
      <View style={styles.emptyIcon}>
        <Ionicons name="cloud-offline-outline" size={30} color={colors.danger} />
      </View>
      <Text style={styles.emptyTitle}>Couldn&apos;t load</Text>
      <Text style={styles.emptySub}>{message}</Text>
      {onRetry ? <PrimaryButton label="Try again" variant="dark" onPress={onRetry} style={{ marginTop: 18, paddingHorizontal: 26 }} /> : null}
    </View>
  );
}

export function RemoteImage({
  path, style, contentFit = 'cover', radiusValue = 0,
}: { path?: string; style?: StyleProp<ViewStyle>; contentFit?: 'cover' | 'contain'; radiusValue?: number }) {
  const uri = assetUrl(path || '');
  return (
    <View style={[{ backgroundColor: colors.sand, overflow: 'hidden', borderRadius: radiusValue }, style]}>
      {uri ? (
        <Image
          source={{ uri }}
          style={StyleSheet.absoluteFill}
          contentFit={contentFit}
          transition={220}
          cachePolicy="memory-disk"
        />
      ) : (
        <View style={styles.imgFallback}><Ionicons name="image-outline" size={24} color={colors.faint} /></View>
      )}
    </View>
  );
}

export function ProductHeroImage({ product, style, contentFit = 'cover' }: { product: any; style?: StyleProp<ViewStyle>; contentFit?: 'cover' | 'contain' }) {
  const path = product?.images?.[0] || product?.image || categoryImage(product?.cat);
  return <RemoteImage path={path} style={style} contentFit={contentFit} />;
}

export function PriceText({ price, mrp, size = 16 }: { price?: number; mrp?: number; size?: number }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap' }}>
      <Text style={[styles.price, { fontSize: size }]}>{inr(price)}</Text>
      {mrp && Number(mrp) > Number(price) ? (
        <Text style={[styles.mrp, { fontSize: size - 3 }]}>{inr(mrp)}</Text>
      ) : null}
    </View>
  );
}

export const ui = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, padding: 16, ...shadow.soft },
  muted: { color: colors.muted, fontSize: 13, lineHeight: 19, fontFamily: fonts.sans },
  small: { color: colors.muted, fontSize: 11.5, fontFamily: fonts.sans },
  hr: { height: 1, backgroundColor: colors.line, marginVertical: 16 },
  screenPad: { paddingHorizontal: 20 },
});

const styles = StyleSheet.create({
  logo: { fontFamily: fonts.display, fontWeight: '700', letterSpacing: 3.2 },
  logoDot: { fontFamily: fonts.display, fontWeight: '700' },
  iconBtn: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  btn: {
    height: 54, borderRadius: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20,
  },
  btnSmall: { height: 42, borderRadius: 14, paddingHorizontal: 14 },
  btnText: { fontFamily: fonts.medium, fontWeight: '700', letterSpacing: 0.1 },
  chip: {
    paddingHorizontal: 15, paddingVertical: 9, borderRadius: 999, borderWidth: 1, marginRight: 8,
    flexDirection: 'row', alignItems: 'center',
  },
  chipText: { fontSize: 12.5, fontFamily: fonts.medium, fontWeight: '600' },
  ratingPill: {
    flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.successSoft,
    paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999,
  },
  ratingText: { fontSize: 11.5, fontFamily: fonts.medium, fontWeight: '700', color: colors.success },
  sectionHead: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 26, marginBottom: 14, paddingHorizontal: 20 },
  eyebrow: { fontSize: 10, letterSpacing: 1.7, textTransform: 'uppercase', color: colors.goldDark, fontFamily: fonts.medium, fontWeight: '700', marginBottom: 4 },
  sectionTitle: { fontFamily: fonts.display, fontSize: 23, fontWeight: '700', color: colors.ink, letterSpacing: -0.3 },
  sectionAction: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingBottom: 3 },
  sectionActionText: { color: colors.goldDark, fontSize: 12.5, fontFamily: fonts.medium, fontWeight: '600' },
  stepper: {
    width: 112, height: 38, borderRadius: 12, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surfaceWarm,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  stepperBtn: { width: 34, height: '100%', alignItems: 'center', justifyContent: 'center' },
  stepperQty: { fontSize: 14, fontFamily: fonts.medium, fontWeight: '700', color: colors.ink },
  pageHeader: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12,
  },
  pageTitle: { fontFamily: fonts.display, fontSize: 25, fontWeight: '700', color: colors.ink, letterSpacing: -0.3 },
  fieldLabel: { fontSize: 11.5, letterSpacing: 0.6, textTransform: 'uppercase', color: colors.muted, fontFamily: fonts.medium, fontWeight: '700', marginBottom: 6 },
  input: {
    height: 52, borderRadius: 15, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface,
    paddingHorizontal: 15, color: colors.ink, fontSize: 14.5, fontFamily: fonts.sans,
  },
  fieldError: { color: colors.danger, fontSize: 12, marginTop: 5, fontFamily: fonts.sans },
  empty: { alignItems: 'center', paddingHorizontal: 34, paddingVertical: 42 },
  emptyIcon: {
    width: 76, height: 76, borderRadius: 38, backgroundColor: colors.goldSoft, alignItems: 'center', justifyContent: 'center', marginBottom: 18,
  },
  emptyTitle: { fontFamily: fonts.display, fontSize: 23, fontWeight: '700', color: colors.ink, textAlign: 'center' },
  emptySub: { color: colors.muted, fontSize: 13.5, lineHeight: 20, textAlign: 'center', marginTop: 8, fontFamily: fonts.sans },
  centerState: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30, backgroundColor: colors.bg },
  centerStateText: { marginTop: 12, color: colors.muted, fontSize: 13.5, fontFamily: fonts.sans },
  imgFallback: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  price: { fontFamily: fonts.medium, fontWeight: '700', color: colors.ink },
  mrp: { color: colors.faint, textDecorationLine: 'line-through', marginLeft: 8, fontFamily: fonts.sans },
});
