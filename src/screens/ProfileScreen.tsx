import React, { useCallback, useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, fonts, shadow } from '../theme';
import { useStore } from '../store/StoreContext';
import { apiFetch, errorMessage } from '../lib/api';
import { EmptyState, Field, PageHeader, PrimaryButton } from '../components/ui';

export function ProfileScreen() {
  const navigation = useNavigation<any>();
  const { user, updateProfile, refreshProfile, changePassword, adoptSession, deleteAccount, toast } = useStore();

  const [name, setName] = useState(String(user?.name || ''));
  const [phone, setPhone] = useState(String(user?.phone || ''));
  const [profileBusy, setProfileBusy] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);

  // Email change
  const [emailStage, setEmailStage] = useState<'idle' | 'request' | 'confirm'>('idle');
  const [newEmail, setNewEmail] = useState('');
  const [emailPassword, setEmailPassword] = useState('');
  const [emailCode, setEmailCode] = useState('');
  const [emailDev, setEmailDev] = useState(false);
  const [emailBusy, setEmailBusy] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);

  // Phone verification
  const [phoneStage, setPhoneStage] = useState<'idle' | 'otp'>('idle');
  const [phoneTarget, setPhoneTarget] = useState('');
  const [phoneOtp, setPhoneOtp] = useState('');
  const [phoneDev, setPhoneDev] = useState(false);
  const [phoneBusy, setPhoneBusy] = useState(false);
  const [phoneError, setPhoneError] = useState<string | null>(null);

  // Change password
  const [curPass, setCurPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passBusy, setPassBusy] = useState(false);
  const [passError, setPassError] = useState<string | null>(null);
  const [passOk, setPassOk] = useState<string | null>(null);

  // Sessions
  const [sessions, setSessions] = useState<any[]>([]);
  const [sessionsBusy, setSessionsBusy] = useState(false);
  const [sessionsError, setSessionsError] = useState<string | null>(null);

  // Delete account
  const [showDelete, setShowDelete] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState('');
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [exportBusy, setExportBusy] = useState(false);

  useEffect(() => { setName(String(user?.name || '')); setPhone(String(user?.phone || '')); }, [user?.name, user?.phone]);

  const loadSessions = useCallback(async () => {
    if (!user) return;
    setSessionsBusy(true); setSessionsError(null);
    try { const list = await apiFetch<any[]>('/api/auth/sessions'); setSessions(Array.isArray(list) ? list : []); }
    catch (e) { setSessionsError(errorMessage(e, 'Could not load sessions')); }
    finally { setSessionsBusy(false); }
  }, [user]);

  useEffect(() => { loadSessions(); }, [loadSessions]);

  if (!user) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <PageHeader title="Profile" subtitle="PERSONAL DETAILS" onBack={() => navigation.goBack()} />
        <EmptyState icon="person-outline" title="Sign in to view your profile" subtitle="Manage your name, mobile, email, password and active sessions." actionLabel="Sign in" onAction={() => navigation.navigate('Login')} />
      </View>
    );
  }

  const saveProfile = async () => {
    setProfileMsg(null);
    if (!name.trim()) { setProfileMsg('Please enter your full name.'); return; }
    if (phone.trim() && !/^[6-9]\d{9}$/.test(phone.replace(/\D/g, ''))) { setProfileMsg('Enter a valid 10-digit Indian mobile number.'); return; }
    setProfileBusy(true);
    try {
      await updateProfile({ name: name.trim(), phone: phone.replace(/\D/g, '') });
      toast('Profile updated');
    } catch (e) { setProfileMsg(errorMessage(e, 'Could not update profile')); }
    finally { setProfileBusy(false); }
  };

  const requestEmail = async () => {
    setEmailError(null);
    if (!/^\S+@\S+\.\S+$/.test(newEmail.trim())) { setEmailError('Enter a valid new email address.'); return; }
    if (!emailPassword) { setEmailError('Enter your current password.'); return; }
    setEmailBusy(true);
    try {
      const res = await apiFetch<any>('/api/profile/email/request', { method: 'POST', body: JSON.stringify({ newEmail: newEmail.trim(), currentPassword: emailPassword }) });
      setNewEmail(String(res?.newEmail || newEmail.trim().toLowerCase()));
      setEmailDev(!!res?.devCode);
      if (res?.devCode) setEmailCode(String(res.devCode));
      setEmailPassword('');
      setEmailStage('confirm');
      toast('Verification code sent');
    } catch (e) { setEmailError(errorMessage(e, 'Could not start email change')); }
    finally { setEmailBusy(false); }
  };

  const confirmEmail = async () => {
    setEmailError(null);
    if (!/^\d{6}$/.test(emailCode.trim())) { setEmailError('Enter the 6-digit verification code.'); return; }
    setEmailBusy(true);
    try {
      const res = await apiFetch<any>('/api/profile/email/confirm', { method: 'POST', body: JSON.stringify({ newEmail: newEmail.trim(), code: emailCode.trim() }) });
      if (res?.token && res?.user) await adoptSession({ token: res.token, refreshToken: res.refreshToken, user: res.user });
      setEmailStage('idle'); setNewEmail(''); setEmailCode(''); setEmailDev(false);
      toast('Email changed successfully');
    } catch (e) { setEmailError(errorMessage(e, 'Could not verify email change')); }
    finally { setEmailBusy(false); }
  };

  const requestPhoneOtp = async () => {
    setPhoneError(null);
    const target = phone.replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(target)) { setPhoneError('Enter a valid 10-digit Indian mobile number first.'); return; }
    setPhoneBusy(true);
    try {
      const res = await apiFetch<any>('/api/profile/phone/request', { method: 'POST', body: JSON.stringify({ phone: target }) });
      setPhoneTarget(String(res?.phone || target));
      setPhoneDev(!!res?.devOtp);
      if (res?.devOtp) setPhoneOtp(String(res.devOtp));
      setPhoneStage('otp');
      toast('Verification OTP sent');
    } catch (e) { setPhoneError(errorMessage(e, 'Could not send verification OTP')); }
    finally { setPhoneBusy(false); }
  };

  const confirmPhone = async () => {
    setPhoneError(null);
    if (!/^\d{6}$/.test(phoneOtp.trim())) { setPhoneError('Enter the 6-digit OTP.'); return; }
    setPhoneBusy(true);
    try {
      await apiFetch('/api/profile/phone/confirm', { method: 'POST', body: JSON.stringify({ phone: phoneTarget, otp: phoneOtp.trim() }) });
      await refreshProfile();
      setPhoneStage('idle'); setPhoneOtp(''); setPhoneDev(false);
      toast('Mobile number verified');
    } catch (e) { setPhoneError(errorMessage(e, 'Could not verify mobile number')); }
    finally { setPhoneBusy(false); }
  };

  const submitPassword = async () => {
    setPassError(null); setPassOk(null);
    if (!curPass) { setPassError('Enter your current password.'); return; }
    if (newPass.length < 8 || !/[A-Za-z]/.test(newPass) || !/\d/.test(newPass)) { setPassError('New password must be at least 8 characters and include a letter and a number.'); return; }
    if (newPass !== confirmPass) { setPassError('New passwords do not match.'); return; }
    setPassBusy(true);
    try {
      await changePassword(curPass, newPass);
      setCurPass(''); setNewPass(''); setConfirmPass('');
      setPassOk('Password updated. Other sessions have been signed out.');
      toast('Password updated');
      loadSessions();
    } catch (e) { setPassError(errorMessage(e, 'Could not update password')); }
    finally { setPassBusy(false); }
  };

  const revokeSession = async (id: string) => {
    try { await apiFetch(`/api/auth/sessions/${encodeURIComponent(id)}`, { method: 'DELETE' }); toast('Session signed out'); loadSessions(); }
    catch (e) { toast(errorMessage(e, 'Could not revoke session'), 'error'); }
  };

  const revokeOthers = async () => {
    try { await apiFetch('/api/auth/sessions/others', { method: 'DELETE' }); toast('Other sessions signed out'); loadSessions(); }
    catch (e) { toast(errorMessage(e, 'Could not sign out other sessions'), 'error'); }
  };

  const downloadData = async () => {
    setExportBusy(true);
    try {
      const data = await apiFetch<any>('/api/profile/export');
      const text = JSON.stringify(data, null, 2);
      await Share.share({ title: 'Qvanto account data export', message: text });
    } catch (e) { toast(errorMessage(e, 'Could not export account data'), 'error'); }
    finally { setExportBusy(false); }
  };

  const confirmDelete = async () => {
    setDeleteError(null);
    if (!deletePassword) { setDeleteError('Enter your current password.'); return; }
    if (deleteConfirm.trim().toUpperCase() !== 'DELETE') { setDeleteError('Type DELETE to confirm.'); return; }
    setDeleteBusy(true);
    try {
      await deleteAccount(deletePassword, deleteConfirm.trim().toUpperCase());
      toast('Account deleted');
      navigation.reset({ index: 0, routes: [{ name: 'Home' }] });
    } catch (e) { setDeleteError(errorMessage(e, 'Could not delete account')); }
    finally { setDeleteBusy(false); }
  };

  const initials = String(user.name || 'Q').split(/\s+/).slice(0, 2).map(s => s[0]).join('').toUpperCase();

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <PageHeader title="Profile" subtitle="PERSONAL DETAILS" onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 64 }}>
          <View style={styles.hero}>
            <View style={styles.heroGlow} />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <View style={styles.avatar}><Text style={styles.avatarText}>{initials}</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.userName}>{user.name || 'Qvanto member'}</Text>
                <Text style={styles.userEmail} numberOfLines={1}>{user.email}</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                  <View style={styles.heroPill}><Ionicons name="sparkles" size={10} color={colors.goldLight} /><Text style={styles.heroPillText}>{(user.role || 'CUSTOMER').toUpperCase()}</Text></View>
                  {user.phoneVerified ? <View style={[styles.heroPill, { backgroundColor: 'rgba(46,125,91,0.30)' }]}><Ionicons name="checkmark-circle" size={10} color="#BDE5D1" /><Text style={[styles.heroPillText, { color: '#D8F3E5' }]}>PHONE VERIFIED</Text></View> : null}
                </View>
              </View>
            </View>
          </View>

          <Text style={styles.sectionLabel}>PROFILE DETAILS</Text>
          <View style={styles.card}>
            {profileMsg ? <Text style={styles.error}>{profileMsg}</Text> : null}
            <Field label="Full name" value={name} onChangeText={setName} placeholder="Your full name" autoCapitalize="words" />
            <Text style={styles.fieldLabel}>EMAIL ADDRESS</Text>
            <View style={styles.readonlyRow}>
              <Text style={styles.readonlyText} numberOfLines={1}>{user.email}</Text>
              <Pressable onPress={() => { setEmailStage(emailStage === 'idle' ? 'request' : 'idle'); setEmailError(null); }} style={styles.smallBtn}>
                <Text style={styles.smallBtnText}>{emailStage === 'idle' ? 'Change' : 'Cancel'}</Text>
              </Pressable>
            </View>
            {emailStage === 'request' ? (
              <View style={styles.subCard}>
                <Text style={styles.subTitle}>Change email address</Text>
                {emailError ? <Text style={styles.error}>{emailError}</Text> : null}
                <Field label="New email address" value={newEmail} onChangeText={setNewEmail} placeholder="new@example.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />
                <Field label="Current password" value={emailPassword} onChangeText={setEmailPassword} placeholder="Confirm with your password" secureTextEntry autoCapitalize="none" />
                <PrimaryButton label="Send verification code" small onPress={requestEmail} loading={emailBusy} />
              </View>
            ) : null}
            {emailStage === 'confirm' ? (
              <View style={styles.subCard}>
                <Text style={styles.subTitle}>Verify new email</Text>
                <Text style={styles.helpText}>We sent a 6-digit code to {newEmail}.{emailDev ? ' Demo mode code is auto-filled.' : ''}</Text>
                {emailError ? <Text style={styles.error}>{emailError}</Text> : null}
                <Field label="Verification code" value={emailCode} onChangeText={v => setEmailCode(v.replace(/\D/g, '').slice(0, 6))} placeholder="123456" keyboardType="number-pad" maxLength={6} />
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <PrimaryButton label="Back" variant="outline" small onPress={() => { setEmailStage('request'); setEmailError(null); }} style={{ flex: 1 }} />
                  <PrimaryButton label="Confirm email" small onPress={confirmEmail} loading={emailBusy} style={{ flex: 1.4 }} />
                </View>
              </View>
            ) : null}

            <Field label="Mobile number" value={phone} onChangeText={v => setPhone(v.replace(/\D/g, '').slice(0, 10))} placeholder="10-digit mobile number" keyboardType="phone-pad" maxLength={10} style={{ marginBottom: 8 }} />
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
              <Text style={[styles.verifyState, { color: user.phoneVerified ? colors.success : colors.muted }]}>{user.phoneVerified ? '✓ Mobile verified' : 'Mobile not verified yet'}</Text>
              <Pressable onPress={phoneStage === 'idle' ? requestPhoneOtp : () => { setPhoneStage('idle'); setPhoneError(null); }} style={styles.smallBtn} disabled={phoneBusy}>
                <Text style={styles.smallBtnText}>{phoneStage === 'idle' ? 'Verify mobile' : 'Cancel'}</Text>
              </Pressable>
            </View>
            {phoneStage === 'otp' ? (
              <View style={styles.subCard}>
                <Text style={styles.subTitle}>Verify mobile number</Text>
                <Text style={styles.helpText}>Enter the 6-digit OTP sent to {phoneTarget}.{phoneDev ? ' Demo mode OTP is auto-filled.' : ''}</Text>
                {phoneError ? <Text style={styles.error}>{phoneError}</Text> : null}
                <Field label="OTP" value={phoneOtp} onChangeText={v => setPhoneOtp(v.replace(/\D/g, '').slice(0, 6))} placeholder="6-digit OTP" keyboardType="number-pad" maxLength={6} />
                <PrimaryButton label="Verify mobile" small onPress={confirmPhone} loading={phoneBusy} />
              </View>
            ) : phoneError && phoneStage === 'idle' ? <Text style={styles.error}>{phoneError}</Text> : null}
            <PrimaryButton label="Save profile" icon="save-outline" onPress={saveProfile} loading={profileBusy} />
          </View>

          <Text style={styles.sectionLabel}>SECURITY</Text>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Change password</Text>
            {passError ? <Text style={styles.error}>{passError}</Text> : null}
            {passOk ? <Text style={styles.success}>{passOk}</Text> : null}
            <Field label="Current password" value={curPass} onChangeText={setCurPass} placeholder="Current password" secureTextEntry autoCapitalize="none" autoComplete="current-password" />
            <Field label="New password" value={newPass} onChangeText={setNewPass} placeholder="At least 8 characters with a letter & number" secureTextEntry autoCapitalize="none" autoComplete="new-password" />
            <Field label="Confirm new password" value={confirmPass} onChangeText={setConfirmPass} placeholder="Re-enter new password" secureTextEntry autoCapitalize="none" autoComplete="new-password" />
            <PrimaryButton label="Update password" variant="dark" icon="lock-closed-outline" onPress={submitPassword} loading={passBusy} />
            <Text style={[styles.helpText, { marginTop: 10, marginBottom: 0 }]}>Changing your password signs out other sessions. This session stays active.</Text>
          </View>

          <View style={styles.card}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <Text style={[styles.cardTitle, { marginBottom: 0 }]}>Active sessions</Text>
              <Pressable onPress={revokeOthers} disabled={sessionsBusy} style={styles.smallBtn}><Text style={styles.smallBtnText}>Sign out others</Text></Pressable>
            </View>
            {sessionsError ? <Text style={styles.error}>{sessionsError}</Text> : null}
            {sessionsBusy && sessions.length === 0 ? <Text style={styles.helpText}>Loading sessions…</Text> : null}
            {sessions.map(s => (
              <View key={String(s.id)} style={styles.sessionRow}>
                <View style={styles.sessionIcon}><Ionicons name="phone-portrait-outline" size={17} color={colors.goldDark} /></View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.sessionTitle}>{s.current ? 'This device' : (s.userAgent ? String(s.userAgent).slice(0, 34) : 'Signed-in device')}</Text>
                  <Text style={styles.sessionSub}>{s.ip || 'Unknown IP'}{s.createdAt ? ` · ${String(s.createdAt).slice(0, 16)}` : ''}</Text>
                </View>
                {s.current ? <View style={styles.currentPill}><Text style={styles.currentText}>CURRENT</Text></View> : (
                  <Pressable onPress={() => revokeSession(String(s.id))} style={styles.smallBtn}><Text style={[styles.smallBtnText, { color: colors.danger }]}>Sign out</Text></Pressable>
                )}
              </View>
            ))}
          </View>

          <Text style={styles.sectionLabel}>DATA & PRIVACY</Text>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Your Qvanto data</Text>
            <Text style={styles.helpText}>Download a copy of your profile, addresses, orders, wishlist, reviews, returns, support tickets, rewards and notification preferences.</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              <PrimaryButton label="Download my data" variant="outline" small icon="download-outline" onPress={downloadData} loading={exportBusy} />
              <PrimaryButton label={showDelete ? 'Cancel deletion' : 'Delete account'} variant="ghost" small icon="trash-outline" onPress={() => { setShowDelete(v => !v); setDeleteError(null); }} textStyle={showDelete ? { color: colors.inkSoft } : { color: colors.danger }} />
            </View>
            {showDelete ? (
              <View style={[styles.subCard, { borderColor: '#F3D4CF', backgroundColor: colors.dangerSoft }]}>
                <Text style={[styles.subTitle, { color: colors.danger }]}>Delete account</Text>
                <Text style={[styles.helpText, { color: colors.inkSoft }]}>This cannot be undone. Your addresses, wishlist, cart, reviews and preferences will be removed. Order records required for tax compliance are retained.</Text>
                {deleteError ? <Text style={styles.error}>{deleteError}</Text> : null}
                <Field label="Current password" value={deletePassword} onChangeText={setDeletePassword} placeholder="Current password" secureTextEntry autoCapitalize="none" />
                <Field label="Type DELETE to confirm" value={deleteConfirm} onChangeText={setDeleteConfirm} placeholder="DELETE" autoCapitalize="characters" autoCorrect={false} />
                <PrimaryButton label="Permanently delete my account" variant="dark" small onPress={confirmDelete} loading={deleteBusy} />
              </View>
            ) : null}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.dark, borderRadius: 26, padding: 20, overflow: 'hidden', marginBottom: 4, ...shadow.card },
  heroGlow: { position: 'absolute', width: 180, height: 180, borderRadius: 90, backgroundColor: 'rgba(183,139,95,0.22)', top: -70, right: -40 },
  avatar: { width: 60, height: 60, borderRadius: 30, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'rgba(255,255,255,0.18)' },
  avatarText: { fontFamily: fonts.display, fontSize: 22, fontWeight: '700', color: '#fff' },
  userName: { color: '#fff', fontFamily: fonts.display, fontSize: 22, fontWeight: '700', lineHeight: 26 },
  userEmail: { color: 'rgba(255,255,255,0.62)', fontSize: 12, marginTop: 3, fontFamily: fonts.sans },
  heroPill: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255,255,255,0.10)', borderRadius: 999, paddingHorizontal: 8, paddingVertical: 4 },
  heroPillText: { color: colors.goldLight, fontSize: 8, letterSpacing: 1, fontFamily: fonts.medium, fontWeight: '800' },
  sectionLabel: { fontSize: 10, letterSpacing: 1.6, color: colors.goldDark, fontFamily: fonts.medium, fontWeight: '800', marginTop: 22, marginBottom: 9, marginLeft: 3 },
  card: { backgroundColor: colors.surface, borderRadius: 22, borderWidth: 1, borderColor: colors.line, padding: 16, marginBottom: 12, ...shadow.soft },
  cardTitle: { fontFamily: fonts.display, fontSize: 20, fontWeight: '700', color: colors.ink, marginBottom: 12 },
  fieldLabel: { fontSize: 11.5, letterSpacing: 0.6, color: colors.muted, fontFamily: fonts.medium, fontWeight: '700', marginBottom: 6 },
  readonlyRow: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.surfaceWarm, borderRadius: 14, borderWidth: 1, borderColor: colors.line, paddingHorizontal: 13, minHeight: 48, marginBottom: 14 },
  readonlyText: { flex: 1, fontSize: 13, color: colors.inkSoft, fontFamily: fonts.sans },
  smallBtn: { backgroundColor: colors.goldSoft, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 7 },
  smallBtnText: { fontSize: 10.5, color: colors.goldDark, fontFamily: fonts.medium, fontWeight: '700' },
  subCard: { backgroundColor: colors.surfaceWarm, borderRadius: 16, borderWidth: 1, borderColor: colors.line, padding: 13, marginBottom: 14 },
  subTitle: { fontSize: 12.5, color: colors.ink, fontFamily: fonts.medium, fontWeight: '700', marginBottom: 8 },
  helpText: { fontSize: 11, color: colors.muted, lineHeight: 16, marginBottom: 10, fontFamily: fonts.sans },
  verifyState: { fontSize: 11, fontFamily: fonts.medium, fontWeight: '700' },
  error: { color: colors.danger, fontSize: 11.5, lineHeight: 16, backgroundColor: colors.dangerSoft, borderRadius: 10, padding: 9, marginBottom: 10, fontFamily: fonts.sans },
  success: { color: colors.success, fontSize: 11.5, lineHeight: 16, backgroundColor: colors.successSoft, borderRadius: 10, padding: 9, marginBottom: 10, fontFamily: fonts.sans },
  sessionRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderTopWidth: 1, borderColor: colors.line },
  sessionIcon: { width: 36, height: 36, borderRadius: 12, backgroundColor: colors.goldSoft, alignItems: 'center', justifyContent: 'center' },
  sessionTitle: { fontSize: 12, color: colors.ink, fontFamily: fonts.medium, fontWeight: '700' },
  sessionSub: { fontSize: 10, color: colors.muted, marginTop: 2, fontFamily: fonts.sans },
  currentPill: { backgroundColor: colors.successSoft, borderRadius: 999, paddingHorizontal: 7, paddingVertical: 4 },
  currentText: { fontSize: 7.5, color: colors.success, letterSpacing: 0.8, fontFamily: fonts.medium, fontWeight: '800' },
});
