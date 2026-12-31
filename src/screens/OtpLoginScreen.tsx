import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { colors, fonts } from '../theme';
import { useStore, OtpSendResponse } from '../store/StoreContext';
import { errorMessage } from '../lib/api';
import { Field, PrimaryButton } from '../components/ui';
import { AuthError, AuthLayout, authStyles } from '../components/AuthLayout';

export function OtpLoginScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { sendOtp, verifyOtp, toast } = useStore();
  const redirect = String(route.params?.redirect || '');
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [name, setName] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [busy, setBusy] = useState(false);
  const [resendIn, setResendIn] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setInterval(() => setResendIn(v => (v <= 1 ? 0 : v - 1)), 1000);
    return () => clearInterval(t);
  }, [resendIn]);

  const finish = () => {
    const direct = ['Checkout', 'Support', 'Orders', 'Rewards', 'Profile', 'Settings', 'Notifications', 'Addresses', 'Returns', 'Offers'];
    if (direct.includes(redirect)) navigation.replace(redirect);
    else if (navigation.canGoBack()) navigation.goBack();
    else navigation.replace('Home');
  };

  const requestOtp = async () => {
    setError(null);
    const m = mobile.replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(m)) { setError('Enter a valid 10-digit Indian mobile number.'); return; }
    setSending(true);
    try {
      const res: OtpSendResponse = await sendOtp(m);
      setMobile(m);
      setOtpSent(true);
      setDevOtp(res?.devOtp || null);
      if (res?.devOtp) setOtp(res.devOtp);
      setResendIn(Number(res?.resendAfterSeconds || 30));
      toast('OTP sent to +91 ' + m);
    } catch (e) {
      setError(errorMessage(e, 'Could not send OTP. Please try again.'));
    } finally { setSending(false); }
  };

  const submitOtp = async () => {
    setError(null);
    const m = mobile.replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(m)) { setError('Enter a valid 10-digit Indian mobile number.'); return; }
    if (!/^\d{6}$/.test(otp.trim())) { setError('Enter the 6-digit OTP.'); return; }
    setBusy(true);
    try {
      await verifyOtp({ mobile: m, otp: otp.trim(), name: name.trim() || undefined });
      toast('Signed in with mobile OTP');
      finish();
    } catch (e: any) {
      const code = String(e?.code || e?.error || '');
      const msg = errorMessage(e, 'OTP verification failed');
      if (code.includes('mobile_not_registered') || /No account found/i.test(msg) || /name/i.test(msg)) {
        setError('New number detected — enter your full name above to create your Qvanto account, then verify again.');
      } else setError(msg);
    } finally { setBusy(false); }
  };

  return (
    <AuthLayout
      title="Sign in with&#10;mobile OTP."
      subtitle="We'll send a 6-digit code to your mobile. New numbers can create an account with their name."
      onBack={() => navigation.canGoBack() ? navigation.goBack() : navigation.replace('Login', { redirect })}
    >
      <AuthError message={error} />
      <Field
        label="Mobile number"
        value={mobile}
        onChangeText={v => setMobile(v.replace(/\D/g, '').slice(0, 10))}
        placeholder="10-digit mobile number"
        keyboardType="phone-pad"
        maxLength={10}
        autoComplete="tel"
        editable={!otpSent}
      />
      {!otpSent ? (
        <PrimaryButton label="Send OTP" icon="chatbubble-ellipses-outline" onPress={requestOtp} loading={sending} />
      ) : (
        <>
          <View style={authStyles.banner}>
            <Ionicons name="chatbubble-ellipses-outline" size={17} color={colors.goldDark} />
            <View style={{ flex: 1 }}>
              <Text style={authStyles.bannerTitle}>OTP sent to +91 {mobile}</Text>
              {devOtp ? (
                <Text style={authStyles.bannerSub}>Demo mode code: <Text style={{ fontWeight: '800', color: colors.ink }}>{devOtp}</Text> (auto-filled)</Text>
              ) : <Text style={authStyles.bannerSub}>Enter the 6-digit code from the SMS.</Text>}
            </View>
          </View>
          <Field
            label="OTP"
            value={otp}
            onChangeText={v => setOtp(v.replace(/\D/g, '').slice(0, 6))}
            placeholder="6-digit OTP"
            keyboardType="number-pad"
            maxLength={6}
            style={{ marginBottom: 12 }}
          />
          <Field
            label="Full name (new users only)"
            value={name}
            onChangeText={setName}
            placeholder="Only needed if you're new"
            autoCapitalize="words"
            style={{ marginBottom: 14 }}
          />
          <PrimaryButton label="Verify OTP & continue" icon="shield-checkmark-outline" onPress={submitOtp} loading={busy} />
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 14 }}>
            <Pressable onPress={() => { if (resendIn <= 0) requestOtp(); }} disabled={resendIn > 0} hitSlop={8}>
              <Text style={[authStyles.linkText, resendIn > 0 && { color: colors.faint }]}>{resendIn > 0 ? `Resend in ${resendIn}s` : 'Resend OTP'}</Text>
            </Pressable>
            <Pressable onPress={() => { setOtpSent(false); setOtp(''); setDevOtp(null); setError(null); }} hitSlop={8}>
              <Text style={authStyles.linkText}>Change number</Text>
            </Pressable>
          </View>
        </>
      )}

      <View style={authStyles.orRow}><View style={authStyles.orLine} /><Text style={authStyles.orText}>OR</Text><View style={authStyles.orLine} /></View>
      <Pressable onPress={() => navigation.replace('Login', { redirect })} style={authStyles.altBtn}>
        <Ionicons name="key-outline" size={15} color={colors.goldDark} />
        <Text style={authStyles.altText}>Sign in with email & password</Text>
      </Pressable>
      <Pressable onPress={() => navigation.replace('Register', { redirect })} style={authStyles.altBtn}>
        <Ionicons name="person-add-outline" size={15} color={colors.goldDark} />
        <Text style={authStyles.altText}>Create a new account</Text>
      </Pressable>
    </AuthLayout>
  );
}
