import React, { useState } from 'react';
import {
  KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { colors, fonts, radius, shadow } from '../theme';
import { useStore } from '../store/StoreContext';
import { errorMessage } from '../lib/api';
import { Field, Logo, PrimaryButton } from '../components/ui';

export function AuthScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { login, register, toast } = useStore();
  const redirect = String(route.params?.redirect || '');
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const finish = () => {
    if (redirect === 'Checkout') navigation.replace('Checkout');
    else if (navigation.canGoBack()) navigation.goBack();
    else navigation.replace('Home');
  };

  const submit = async () => {
    setError(null);
    if (mode === 'register' && !name.trim()) { setError('Please enter your full name.'); return; }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) { setError('Enter a valid email address.'); return; }
    if (mode === 'register' && phone.trim() && !/^[6-9]\d{9}$/.test(phone.replace(/\D/g, ''))) { setError('Enter a valid 10-digit mobile number.'); return; }
    if (password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    setBusy(true);
    try {
      if (mode === 'login') await login(email.trim(), password);
      else await register({ name: name.trim(), email: email.trim(), phone: phone.replace(/\D/g, '') || undefined, password });
      toast(mode === 'login' ? 'Welcome back to Qvanto' : 'Welcome to Qvanto');
      finish();
    } catch (e) {
      setError(errorMessage(e, mode === 'login' ? 'Sign in failed' : 'Could not create account'));
    } finally { setBusy(false); }
  };

  const switchMode = (next: 'login' | 'register') => {
    setMode(next); setError(null);
  };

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
            <Pressable onPress={() => navigation.canGoBack() ? navigation.goBack() : navigation.replace('Home')} style={styles.backBtn} hitSlop={8}>
              <Ionicons name="chevron-back" size={21} color="#fff" />
            </Pressable>
            <Logo light compact />
            <View style={{ width: 40 }} />
          </View>

          <View style={{ marginTop: 34, marginBottom: 28 }}>
            <View style={styles.kickerRow}>
              <View style={styles.kickerLine} />
              <Text style={styles.kicker}>QVANTO MEMBER</Text>
            </View>
            <Text style={styles.heroTitle}>{mode === 'login' ? 'Welcome back.\nYour edit awaits.' : 'Join the Qvanto\ninner circle.'}</Text>
            <Text style={styles.heroSub}>
              {mode === 'login' ? 'Sign in to track orders, save favourites and check out faster.' : 'Create an account for curated finds, exclusive offers and effortless checkout.'}
            </Text>
          </View>

          <View style={styles.card}>
            <View style={styles.segment}>
              <Pressable style={[styles.segItem, mode === 'login' && styles.segActive]} onPress={() => switchMode('login')}>
                <Text style={[styles.segText, mode === 'login' && styles.segTextActive]}>Sign in</Text>
              </Pressable>
              <Pressable style={[styles.segItem, mode === 'register' && styles.segActive]} onPress={() => switchMode('register')}>
                <Text style={[styles.segText, mode === 'register' && styles.segTextActive]}>Create account</Text>
              </Pressable>
            </View>

            {error ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle-outline" size={17} color={colors.danger} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            {mode === 'register' ? (
              <Field label="Full name" value={name} onChangeText={setName} placeholder="e.g. Aarav Sharma" autoCapitalize="words" autoComplete="name" />
            ) : null}
            <Field label="Email address" value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" />
            {mode === 'register' ? (
              <Field label="Mobile number (optional)" value={phone} onChangeText={v => setPhone(v.replace(/\D/g, ''))} placeholder="10-digit mobile number" keyboardType="phone-pad" maxLength={10} autoComplete="tel" />
            ) : null}
            <Field
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="At least 8 characters"
              secureTextEntry={!showPass}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete={mode === 'login' ? 'password' : 'new-password'}
              style={{ marginBottom: 0 }}
            />
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8, marginBottom: 16 }}>
              <Pressable onPress={() => setShowPass(v => !v)} hitSlop={8}>
                <Text style={styles.showPassText}>{showPass ? 'Hide' : 'Show'} password</Text>
              </Pressable>
              {mode === 'login' ? (
                <Pressable onPress={() => toast('Use your email + password or create a new account.', 'info')} hitSlop={8}>
                  <Text style={styles.forgot}>Forgot password?</Text>
                </Pressable>
              ) : <View />}
            </View>

            <PrimaryButton
              label={mode === 'login' ? 'Sign in securely' : 'Create my account'}
              icon={mode === 'login' ? 'log-in-outline' : 'sparkles-outline'}
              onPress={submit}
              loading={busy}
            />

            <View style={styles.orRow}>
              <View style={styles.orLine} /><Text style={styles.orText}>OR</Text><View style={styles.orLine} />
            </View>

            <Pressable onPress={() => navigation.canGoBack() ? navigation.goBack() : navigation.replace('Home')} style={styles.guestBtn}>
              <Text style={styles.guestText}>Continue browsing as guest</Text>
              <Ionicons name="arrow-forward" size={14} color={colors.goldDark} />
            </Pressable>
          </View>

          <Text style={styles.legal}>By continuing you agree to Qvanto&apos;s Terms of Service and Privacy Policy.</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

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
  heroSub: { color: 'rgba(255,255,255,0.64)', fontSize: 13.5, lineHeight: 20, marginTop: 12, fontFamily: fonts.sans, maxWidth: '92%' },
  card: { backgroundColor: '#FBF8F3', borderRadius: 28, padding: 20, ...shadow.card },
  segment: { flexDirection: 'row', backgroundColor: '#EFE7DB', borderRadius: 16, padding: 4, marginBottom: 18 },
  segItem: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 13 },
  segActive: { backgroundColor: colors.surface, ...shadow.soft },
  segText: { fontSize: 13, color: colors.muted, fontFamily: fonts.medium, fontWeight: '700' },
  segTextActive: { color: colors.ink },
  errorBox: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.dangerSoft, borderRadius: 13, padding: 11, marginBottom: 14 },
  errorText: { flex: 1, color: colors.danger, fontSize: 12.5, lineHeight: 17, fontFamily: fonts.sans },
  showPassText: { fontSize: 11, color: colors.goldDark, fontFamily: fonts.medium, fontWeight: '700' },
  forgot: { fontSize: 11.5, color: colors.goldDark, fontFamily: fonts.medium, fontWeight: '700' },
  orRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 15 },
  orLine: { flex: 1, height: 1, backgroundColor: colors.line },
  orText: { fontSize: 9.5, color: colors.faint, letterSpacing: 1.2, fontFamily: fonts.medium, fontWeight: '700' },
  guestBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 8 },
  guestText: { fontSize: 12.5, color: colors.goldDark, fontFamily: fonts.medium, fontWeight: '700' },
  legal: { color: 'rgba(255,255,255,0.40)', fontSize: 10.5, textAlign: 'center', marginTop: 20, lineHeight: 15, fontFamily: fonts.sans },
});
