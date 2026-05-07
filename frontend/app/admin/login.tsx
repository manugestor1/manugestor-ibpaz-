/**
 * Admin login - uses Emergent Google Auth.
 * REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
 */
import React, { useEffect } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Linking, Platform } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as WebBrowser from "expo-web-browser";
import { ChevronLeft, ShieldCheck } from "lucide-react-native";
import { colors, radius, spacing } from "../../src/theme";
import { useAuth, BACKEND_URL } from "../../src/auth";

export default function AdminLogin() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, loading, signInWithSessionId } = useAuth();

  useEffect(() => {
    if (!loading && user) router.replace("/admin");
  }, [user, loading, router]);

  // On web, when redirected back with #session_id=, exchange it.
  useEffect(() => {
    if (Platform.OS !== "web") return;
    const w: any = (globalThis as any).window;
    if (!w?.location?.hash?.includes("session_id=")) return;
    const hash: string = w.location.hash;
    const m = hash.match(/session_id=([^&]+)/);
    if (!m) return;
    const sid = decodeURIComponent(m[1]);
    // Clear hash before exchange
    try { w.history.replaceState(null, "", w.location.pathname + w.location.search); } catch {}
    signInWithSessionId(sid)
      .then(() => router.replace("/admin"))
      .catch(() => {});
  }, [signInWithSessionId, router]);

  const startLogin = async () => {
    // Redirect URL must point to the same /admin/login screen (web preview environment).
    // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    let redirectUrl: string;
    if (Platform.OS === "web") {
      const w: any = (globalThis as any).window;
      redirectUrl = w.location.origin + "/admin/login";
    } else {
      // Mobile: use backend public URL with /admin/login path which the Expo app serves.
      redirectUrl = `${BACKEND_URL}/admin/login`;
    }
    const authUrl = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
    if (Platform.OS === "web") {
      const w: any = (globalThis as any).window;
      w.location.href = authUrl;
    } else {
      const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectUrl);
      if (result.type === "success" && result.url) {
        const m = result.url.match(/session_id=([^&]+)/);
        if (m) {
          try {
            await signInWithSessionId(decodeURIComponent(m[1]));
            router.replace("/admin");
          } catch {}
        }
      } else {
        // Fallback: opener
        await Linking.openURL(authUrl);
      }
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: "center", alignItems: "center" }]}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top + 12 }]}>
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => router.replace("/")} style={styles.backBtn} testID="back-home">
          <ChevronLeft size={22} color={colors.textPrimary} strokeWidth={2.2} />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <View style={styles.iconWrap}>
          <ShieldCheck size={56} color={colors.primary} strokeWidth={1.6} />
        </View>
        <Text style={styles.title}>Acesso Administrativo</Text>
        <Text style={styles.subtitle}>
          Faça login com sua conta Google para acessar o painel administrativo do Manugestor IBPAZ.
        </Text>

        <TouchableOpacity testID="google-login" style={styles.googleBtn} onPress={startLogin} activeOpacity={0.85}>
          <Text style={styles.googleIcon}>G</Text>
          <Text style={styles.googleText}>Entrar com Google</Text>
        </TouchableOpacity>

        <Text style={styles.warn}>Apenas administradores autorizados podem acessar o sistema.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: spacing.xl },
  headerRow: { flexDirection: "row", marginBottom: 24 },
  backBtn: { width: 36, height: 36, borderRadius: radius.md, backgroundColor: colors.surfaceAlt, alignItems: "center", justifyContent: "center" },
  content: { flex: 1, alignItems: "center", paddingTop: 60 },
  iconWrap: {
    width: 96, height: 96, borderRadius: 48, backgroundColor: colors.surfaceAlt,
    alignItems: "center", justifyContent: "center", marginBottom: 24,
  },
  title: { fontSize: 26, fontWeight: "700", color: colors.textPrimary, marginBottom: 10, textAlign: "center" },
  subtitle: { fontSize: 14, color: colors.textSecondary, textAlign: "center", lineHeight: 20, marginBottom: 32, paddingHorizontal: 12 },
  googleBtn: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingVertical: 14,
    paddingHorizontal: 24,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    width: "100%",
    justifyContent: "center",
    marginBottom: 24,
  },
  googleIcon: {
    fontSize: 20,
    fontWeight: "800",
    color: "#4285F4",
  },
  googleText: { fontSize: 15, fontWeight: "700", color: colors.textPrimary },
  warn: { fontSize: 12, color: colors.textTertiary, textAlign: "center", paddingHorizontal: 20 },
});
