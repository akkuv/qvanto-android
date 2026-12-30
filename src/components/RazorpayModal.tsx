import React, { useEffect, useMemo, useRef } from 'react';
import { ActivityIndicator, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts } from '../theme';
import { API_BASE } from '../lib/api';

let NativeWebView: any = null;
if (Platform.OS !== 'web') {
  try { NativeWebView = require('react-native-webview').WebView; } catch { NativeWebView = null; }
}

export type RazorpaySession = {
  orderId: string;
  keyId: string;
  rzpOrderId: string;
  amount: number;
  currency: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
};

export function RazorpayModal({
  session, onSuccess, onDismiss, onFailure,
}: {
  session: RazorpaySession | null;
  onSuccess: (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature?: string }) => void;
  onDismiss: () => void;
  onFailure: (message: string) => void;
}) {
  const settled = useRef(false);
  const insets = useSafeAreaInsets();
  useEffect(() => { if (session) settled.current = false; }, [session]);

  const html = useMemo(() => {
    if (!session) return '';
    const options = {
      key: session.keyId,
      amount: session.amount,
      currency: session.currency || 'INR',
      order_id: session.rzpOrderId,
      name: 'Qvanto',
      description: `Order ${session.orderId}`,
      prefill: { name: session.customerName || '', email: session.customerEmail || '', contact: session.customerPhone || '' },
      notes: { qvantoOrderId: session.orderId },
      theme: { color: '#B78B5F' },
      retry: { enabled: false },
    };
    const json = JSON.stringify(options).replace(/</g, '\\u003c');
    return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0">
<style>html,body{margin:0;padding:0;background:#ffffff;font-family:sans-serif;} .loading{display:flex;align-items:center;justify-content:center;height:100vh;color:#7C7368;font-size:14px;}</style>
<script src="https://checkout.razorpay.com/v1/checkout.js"></script></head>
<body>
<div class="loading" id="rzp-loading">Opening secure Razorpay checkout…</div>
<script>
(function(){
  function send(obj){ try { if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(JSON.stringify(obj)); } catch(e) {} }
  if (!window.Razorpay) { send({ type: 'error', message: 'Could not load Razorpay Checkout. Check your internet connection.' }); return; }
  var options = ${json};
  options.handler = function(response){ send({ type: 'success', response: response }); };
  options.modal = { backdropclose: false, ondismiss: function(){ send({ type: 'dismiss' }); } };
  try {
    var rzp = new Razorpay(options);
    var loading = document.getElementById('rzp-loading');
    if (loading) loading.style.display = 'none';
    rzp.on('payment.failed', function(resp){ send({ type: 'failed', error: (resp && resp.error && resp.error.description) ? resp.error.description : 'Payment failed. Please try again.' }); });
    rzp.open();
  } catch (e) { send({ type: 'error', message: (e && e.message) ? e.message : 'Could not open Razorpay Checkout' }); }
})();
</script></body></html>`;
  }, [session]);

  if (!session) return null;

  const finish = (fn: () => void) => {
    if (settled.current) return;
    settled.current = true;
    fn();
  };

  const onMessage = (e: any) => {
    try {
      const data = JSON.parse(e.nativeEvent.data);
      if (data.type === 'success' && data.response) {
        finish(() => onSuccess(data.response));
      } else if (data.type === 'dismiss') {
        finish(onDismiss);
      } else if (data.type === 'failed' || data.type === 'error') {
        finish(() => onFailure(data.error || data.message || 'Payment failed. Please try again.'));
      }
    } catch {}
  };

  return (
    <Modal visible animationType="slide" presentationStyle="fullScreen" statusBarTranslucent onRequestClose={() => finish(onDismiss)}>
      <View style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <View style={styles.header}>
          <View style={styles.secure}>
            <Ionicons name="lock-closed" size={13} color={colors.success} />
            <Text style={styles.secureText}>RAZORPAY SECURE CHECKOUT</Text>
          </View>
          <Text style={styles.orderText}>Order {session.orderId}</Text>
          <Pressable onPress={() => finish(onDismiss)} style={styles.closeBtn} hitSlop={8} accessibilityLabel="Close payment">
            <Ionicons name="close" size={21} color={colors.ink} />
          </Pressable>
        </View>
        {Platform.OS === 'web' || !NativeWebView ? (
          <View style={styles.webFallback}>
            <Ionicons name="phone-portrait-outline" size={32} color={colors.goldDark} />
            <Text style={styles.webTitle}>Razorpay checkout runs in the Android app</Text>
            <Text style={styles.webSub}>Use the Android APK to complete Razorpay test payments.</Text>
          </View>
        ) : (
          <NativeWebView
            source={{ html, baseUrl: API_BASE }}
            originWhitelist={['*']}
            javaScriptEnabled
            domStorageEnabled
            thirdPartyCookiesEnabled
            cacheEnabled
            allowsBackForwardNavigationGestures={false}
            setSupportMultipleWindows={false}
            mixedContentMode="always"
            allowsInlineMediaPlayback
            startInLoadingState
            onMessage={onMessage}
            onError={() => finish(() => onFailure('Could not load Razorpay Checkout. Check your connection.'))}
            onHttpError={(e: any) => {
              const code = e?.nativeEvent?.statusCode;
              if (code && code >= 400 && code !== 404) finish(() => onFailure(`Razorpay page error (${code})`));
            }}
            renderLoading={() => <View style={styles.loading}><ActivityIndicator size="large" color={colors.gold} /><Text style={styles.loadingText}>Opening Razorpay…</Text></View>}
            style={{ flex: 1, backgroundColor: '#fff' }}
          />
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#fff' },
  header: { height: 54, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, borderBottomWidth: 1, borderColor: colors.line, backgroundColor: '#fff' },
  secure: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  secureText: { fontSize: 9.5, letterSpacing: 1.1, color: colors.success, fontFamily: fonts.medium, fontWeight: '800' },
  orderText: { flex: 1, textAlign: 'center', fontSize: 12, color: colors.muted, fontFamily: fonts.medium, fontWeight: '600' },
  closeBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.surfaceWarm, alignItems: 'center', justifyContent: 'center' },
  loading: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  loadingText: { marginTop: 12, color: colors.muted, fontSize: 13, fontFamily: fonts.sans },
  webFallback: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30 },
  webTitle: { fontFamily: fonts.display, fontSize: 22, fontWeight: '700', color: colors.ink, marginTop: 14, textAlign: 'center' },
  webSub: { fontSize: 13, color: colors.muted, textAlign: 'center', marginTop: 8, fontFamily: fonts.sans },
});
