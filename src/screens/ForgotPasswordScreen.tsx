import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { colors } from '../theme';
import { apiFetch, errorMessage } from '../lib/api';
import { Field, PrimaryButton } from '../components/ui';
import { AuthError, AuthLayout, authStyles } from '../components/AuthLayout';

export function ForgotPasswordScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const [email, setEmail] = useState(String(route.params?.email || ''));
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [stage, setStage] = useState<'request' | 'reset'>('request');
  const [devMode, setDevMode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const requestReset = async () => {
    setError(null);
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) { setError('Enter a valid email address.'); return; }
    setBusy(true);
    try {
      const res = await apiFetch<{ message?: string; devResetToken?: string }>('/api/auth/forgot-password', {
        method: 'POST', body: JSON.stringify({ email: email.trim() }),
      });
      setNotice(res?.message || 'If an account exists, reset instructions have been sent.');
      if (res?.devResetToken) {
        setToken(res.devResetToken);
        setDevMode(true);
      }
      setStage('reset');
    } catch (e) {
      setError(errorMessage(e, 'Could not request a password reset.'));
    } finally { setBusy(false); }
  };

  const resetPassword = async () => {
    setError(null);
    if (!token.trim()) { setError('Enter the reset token from your email.'); return; }
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) { setError('Password must be at least 8 characters and include a letter and a number.'); return; }
    if (password !== confirm) { setError('Passwords do not match.'); return; }
    setBusy(true);
    try {
      await apiFetch('/api/auth/reset-password', {
        method: 'POST', body: JSON.stringify({ token: token.trim(), newPassword: password }),
      });
      navigation.replace('Login', { email: email.trim() });
    } catch (e) {
      setError(errorMessage(e, 'Could not reset password. The token may have expired.'));
    } finally { setBusy(false); }
  };

  return (
    <AuthLayout
      title={stage === 'request' ? 'Reset your&#10;password.' : 'Set a new&#10;password.'}
      subtitle={stage === 'request'
        ? 'Enter your account email and we will send you a secure reset link.'
        : 'Paste the reset token from your email, then choose a strong new password.'}
      onBack={() => navigation.canGoBack() ? navigation.goBack() : navigation.replace('Login')}
    >
      <AuthError message={error} />
      {stage === 'request' ? (
        <>
          <Field label="Email address" value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />
          <PrimaryButton label="Send reset instructions" icon="mail-outline" onPress={requestReset} loading={busy} />
        </>
      ) : (
        <>
          {notice ? (
            <View style={authStyles.banner}>
              <Ionicons name="mail-outline" size={17} color={colors.goldDark} />
              <View style={{ flex: 1 }}>
                <Text style={authStyles.bannerTitle}>Reset requested for {email.trim()}</Text>
                <Text style={authStyles.bannerSub}>{notice}</Text>
              </View>
            </View>
          ) : null}
          {devMode ? (
            <View style={authStyles.banner}>
              <Ionicons name="construct-outline" size={17} color={colors.goldDark} />
              <View style={{ flex: 1 }}>
                <Text style={authStyles.bannerTitle}>Demo mode reset token auto-filled</Text>
                <Text style={authStyles.bannerSub}>Email delivery is in demo mode, so the token is filled in for you.</Text>
              </View>
            </View>
          ) : null}
          <Field label="Reset token" value={token} onChangeText={setToken} placeholder="Paste reset token" autoCapitalize="none" autoCorrect={false} />
          <Field label="New password" value={password} onChangeText={setPassword} placeholder="At least 8 characters with a letter & number" secureTextEntry autoCapitalize="none" />
          <Field label="Confirm new password" value={confirm} onChangeText={setConfirm} placeholder="Re-enter new password" secureTextEntry autoCapitalize="none" />
          <PrimaryButton label="Update password" icon="shield-checkmark-outline" onPress={resetPassword} loading={busy} />
          <Pressable onPress={() => { setStage('request'); setToken(''); setPassword(''); setConfirm(''); setError(null); }} style={authStyles.altBtn}>
            <Text style={authStyles.altText}>Use a different email</Text>
          </Pressable>
        </>
      )}
      <View style={authStyles.orRow}><View style={authStyles.orLine} /><Text style={authStyles.orText}>REMEMBERED IT?</Text><View style={authStyles.orLine} /></View>
      <PrimaryButton label="Back to sign in" variant="outline" icon="log-in-outline" onPress={() => navigation.canGoBack() ? navigation.goBack() : navigation.replace('Login')} />
    </AuthLayout>
  );
}
