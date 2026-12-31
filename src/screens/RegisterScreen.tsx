import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useStore } from '../store/StoreContext';
import { errorMessage } from '../lib/api';
import { Field, PrimaryButton } from '../components/ui';
import { AuthError, AuthLayout, authStyles } from '../components/AuthLayout';

export function RegisterScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { register, toast } = useStore();
  const redirect = String(route.params?.redirect || '');
  const [name, setName] = useState('');
  const [email, setEmail] = useState(String(route.params?.email || ''));
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const finish = () => {
    const direct = ['Checkout', 'Support', 'Orders', 'Rewards', 'Profile', 'Settings', 'Notifications', 'Addresses', 'Returns', 'Offers'];
    if (direct.includes(redirect)) navigation.replace(redirect);
    else if (navigation.canGoBack()) navigation.goBack();
    else navigation.replace('Home');
  };

  const submit = async () => {
    setError(null);
    if (!name.trim()) { setError('Please enter your full name.'); return; }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) { setError('Enter a valid email address.'); return; }
    if (!/^[6-9]\d{9}$/.test(phone.replace(/\D/g, ''))) { setError('Enter a valid 10-digit Indian mobile number.'); return; }
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) { setError('Password must be at least 8 characters and include a letter and a number.'); return; }
    if (password !== confirm) { setError('Passwords do not match.'); return; }
    setBusy(true);
    try {
      await register({ name: name.trim(), email: email.trim(), phone: phone.replace(/\D/g, ''), password });
      toast('Welcome to Qvanto');
      finish();
    } catch (e) {
      setError(errorMessage(e, 'Could not create your account. Please try again.'));
    } finally { setBusy(false); }
  };

  return (
    <AuthLayout
      title="Join the Qvanto&#10;inner circle."
      subtitle="Create your account for curated finds, exclusive member offers, order tracking and effortless checkout."
      onBack={() => navigation.canGoBack() ? navigation.goBack() : navigation.replace('Home')}
    >
      <AuthError message={error} />
      <Field label="Full name" value={name} onChangeText={setName} placeholder="e.g. Aarav Sharma" autoCapitalize="words" autoComplete="name" />
      <Field label="Email address" value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" />
      <Field label="Mobile number" value={phone} onChangeText={v => setPhone(v.replace(/\D/g, ''))} placeholder="10-digit mobile number" keyboardType="phone-pad" maxLength={10} autoComplete="tel" />
      <Field
        label="Create password"
        value={password}
        onChangeText={setPassword}
        placeholder="At least 8 characters with a letter & number"
        secureTextEntry={!showPass}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="new-password"
      />
      <Field
        label="Confirm password"
        value={confirm}
        onChangeText={setConfirm}
        placeholder="Re-enter your password"
        secureTextEntry={!showPass}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="new-password"
        style={{ marginBottom: 0 }}
      />
      <View style={authStyles.linkRow}>
        <Pressable onPress={() => setShowPass(v => !v)} hitSlop={8}>
          <Text style={authStyles.linkText}>{showPass ? 'Hide' : 'Show'} passwords</Text>
        </Pressable>
        <Text style={authStyles.subtleText}>Secure account</Text>
      </View>
      <PrimaryButton label="Create my account" icon="sparkles-outline" onPress={submit} loading={busy} />

      <View style={authStyles.orRow}><View style={authStyles.orLine} /><Text style={authStyles.orText}>ALREADY A MEMBER?</Text><View style={authStyles.orLine} /></View>
      <PrimaryButton label="Sign in to my account" variant="outline" icon="log-in-outline" onPress={() => navigation.replace('Login', { redirect, email: email.trim() })} />

      <View style={{ marginTop: 16, alignItems: 'center' }}>
        <Pressable onPress={() => navigation.canGoBack() ? navigation.goBack() : navigation.replace('Home')} style={authStyles.altBtn}>
          <Text style={authStyles.altText}>Continue browsing as guest</Text>
        </Pressable>
      </View>
      <Text style={[authStyles.note, { textAlign: 'center', marginTop: 10 }]}>You can also sign in passwordlessly with mobile OTP from the sign-in screen.</Text>
    </AuthLayout>
  );
}
