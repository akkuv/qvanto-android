import React from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, shadow } from '../theme';
import { Logo } from './ui';

export function AuthLayout({
  title, subtitle, onBack, children,
}: {
  title: string; subtitle: string; onBack: () => void; children: React.ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <View style={styles.glowOne} />
      <View style={styles.glowTwo} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: Math.max(insets.bottom, 24) + 24, paddingHorizontal: 24 }}
        >
          <View style={styles.topRow}>
            <Pressable onPress={onBack} style={styles.backBtn} hitSlop={8} accessibilityLabel="Go back">
              <Ionicons name="chevron-back" size={21} color="#fff" />
            </Pressable>
            <Logo light compact />
            <View style={{ width: 40 }} />
          </View>

          <View style={{ marginTop: 30, marginBottom: 24 }}>
            <View style={styles.kickerRow}>
              <View style={styles.kickerLine} />
              <Text style={styles.kicker}>QVANTO MEMBER</Text>
            </View>
            <Text style={styles.heroTitle}>{String(title).replace(/&#10;/g, '\n')}</Text>
            <Text style={styles.heroSub}>{subtitle}</Text>
          </View>

          <View style={styles.card}>{children}</View>

          <Text style={styles.legal}>By continuing you agree to Qvanto&apos;s Terms of Service and Privacy Policy.</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

export function AuthError({ message }: { message?: string | null }) {
  if (!message) return null;
  return (
    <View style={styles.errorBox}>
      <Ionicons name="alert-circle-outline" size={17} color={colors.danger} />
      <Text style={styles.errorText}>{message}</Text>
    </View>
  );
}

export const authStyles = StyleSheet.create({
  linkRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8, marginBottom: 16 },
  linkText: { fontSize: 11.5, color: colors.goldDark, fontFamily: fonts.medium, fontWeight: '700' },
  subtleText: { fontSize: 11.5, color: colors.muted, fontFamily: fonts.sans },
  orRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 15 },
  orLine: { flex: 1, height: 1, backgroundColor: colors.line },
  orText: { fontSize: 9.5, color: colors.faint, letterSpacing: 1.2, fontFamily: fonts.medium, fontWeight: '700' },
  altBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 8 },
  altText: { fontSize: 12.5, color: colors.goldDark, fontFamily: fonts.medium, fontWeight: '700' },
  note: { fontSize: 11.5, color: colors.muted, lineHeight: 17, fontFamily: fonts.sans },
  banner: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.goldSoft, borderRadius: 14, padding: 12, marginBottom: 14 },
  bannerTitle: { fontSize: 12.5, color: colors.ink, fontFamily: fonts.medium, fontWeight: '700' },
  bannerSub: { fontSize: 11, color: colors.muted, marginTop: 2, fontFamily: fonts.sans },
});

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.dark },
  glowOne: { position: 'absolute', top: -120, right: -100, width: 320, height: 320, borderRadius: 160, backgroundColor: 'rgba(183,139,95,0.22)' },
  glowTwo: { position: 'absolute', bottom: -160, left: -120, width: 360, height: 360, borderRadius: 180, backgroundColor: 'rgba(183,139,95,0.10)' },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.10)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)' },
  kickerRow: { flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 12 },
  kickerLine: { width: 26, height: 1, backgroundColor: colors.goldLight },
  kicker: { color: colors.goldLight, fontSize: 10, letterSpacing: 2, fontFamily: fonts.medium, fontWeight: '800' },
  heroTitle: { color: '#fff', fontFamily: fonts.display, fontSize: 35, lineHeight: 41, fontWeight: '700', letterSpacing: -0.8 },
  heroSub: { color: 'rgba(255,255,255,0.64)', fontSize: 13.5, lineHeight: 20, marginTop: 12, fontFamily: fonts.sans, maxWidth: '94%' },
  card: { backgroundColor: '#FBF8F3', borderRadius: 28, padding: 20, ...shadow.card },
  errorBox: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.dangerSoft, borderRadius: 13, padding: 11, marginBottom: 14 },
  errorText: { flex: 1, color: colors.danger, fontSize: 12.5, lineHeight: 17, fontFamily: fonts.sans },
  legal: { color: 'rgba(255,255,255,0.40)', fontSize: 10.5, textAlign: 'center', marginTop: 20, lineHeight: 15, fontFamily: fonts.sans },
});
