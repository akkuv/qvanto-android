import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useStore } from '../store/StoreContext';
import { errorMessage } from '../lib/api';
import { Field, PrimaryButton } from '../components/ui';
import { AuthError, AuthLayout, authStyles } from '../components/AuthLayout';

export function LoginScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { login, toast } = useStore();
  const redirect = String(route.params?.redirect || '');
  const [email, setEmail] = useState(String(route.params?.email || ''));
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const finish = () => {
    if (redirect === 'Checkout') navigation.replace('Checkout');
    else if (redirect === 'Support') navigation.replace('Support');
    else if (redirect === 'Orders') navigation.replace('Orders');
    else if (redirect === 'Rewards') navigation.replace('Rewards');
    else if (navigation.canGoBack()) navigation.goBack();
    else navigation.replace('Home');
  };

  const submit = async () => {
    setError(null);
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) { setError('Enter a valid email address.'); return; }
    if (!password) { setError('Enter your password.'); return; }
    setBusy(true);
    try {
      await login(email.trim(), password);
      toast('Welcome back to Qvanto');
      finish();
    } catch (e) {
      setError(errorMessage(e, 'Sign in failed. Check your email and password.'));
    } finally { setBusy(false); }
  };

  return (
    <AuthLayout
      title="Welcome back.&#10;Your edit awaits."
      subtitle="Sign in with your email and password to track orders, save favourites and check out faster."
      onBack={() => navigation.canGoBack() ? navigation.goBack() : navigation.replace('Home')}
    >
      <AuthError message={error} />
      <Field label="Email address" value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" />
      <Field
        label="Password"
        value={password}
        onChangeText={setPassword}
        placeholder="Enter your password"
        secureTextEntry={!showPass}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="password"
        style={{ marginBottom: 0 }}
      />
      <View style={authStyles.linkRow}>
        <Pressable onPress={() => setShowPass(v => !v)} hitSlop={8}>
          <Text style={authStyles.linkText}>{showPass ? 'Hide' : 'Show'} password</Text>
        </Pressable>
        <Pressable onPress={() => navigation.navigate('ForgotPassword', { email: email.trim() })} hitSlop={8}>
          <Text style={authStyles.linkText}>Forgot password?</Text>
        </Pressable>
      </View>
      <PrimaryButton label="Sign in securely" icon="log-in-outline" onPress={submit} loading={busy} />

      <View style={authStyles.orRow}><View style={authStyles.orLine} /><Text style={authStyles.orText}>OR</Text><View style={authStyles.orLine} /></View>
      <PrimaryButton label="Sign in with mobile OTP" variant="outline" icon="phone-portrait-outline" onPress={() => navigation.replace('OtpLogin', { redirect, email: email.trim() })} />

      <View style={{ marginTop: 18, alignItems: 'center', gap: 10 }}>
        <Text style={authStyles.note}>New to Qvanto?</Text>
        <PrimaryButton label="Create a new account" variant="dark" icon="person-add-outline" onPress={() => navigation.replace('Register', { redirect, email: email.trim() })} style={{ alignSelf: 'stretch' }} />
        <Pressable onPress={() => navigation.canGoBack() ? navigation.goBack() : navigation.replace('Home')} style={authStyles.altBtn}>
          <Text style={authStyles.altText}>Continue browsing as guest</Text>
        </Pressable>
      </View>
    </AuthLayout>
  );
}
