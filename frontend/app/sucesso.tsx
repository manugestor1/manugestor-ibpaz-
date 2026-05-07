import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CheckCircle2, Copy, Home } from "lucide-react-native";
import * as Clipboard from "expo-clipboard";
import { colors, radius, spacing } from "../src/theme";

export default function SucessoScreen() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const copy = async () => {
    if (code) await Clipboard.setStringAsync(String(code));
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={[styles.container, { paddingTop: insets.top + 60, paddingBottom: insets.bottom + 24 }]}>
      <View style={styles.iconWrap} testID="success-icon">
        <CheckCircle2 size={56} color={colors.primary} strokeWidth={1.6} />
      </View>
      <Text style={styles.title}>Solicitação enviada!</Text>
      <Text style={styles.subtitle}>
        Recebemos sua solicitação. Nossa equipe irá analisá-la e dar continuidade em breve.
      </Text>

      <View style={styles.codeCard}>
        <Text style={styles.codeLabel}>SEU CÓDIGO DE RASTREIO</Text>
        <Text style={styles.codeValue} testID="tracking-code">{code}</Text>
        <TouchableOpacity style={styles.copyBtn} onPress={copy} testID="copy-code">
          <Copy size={16} color={colors.primary} />
          <Text style={styles.copyText}>Copiar código</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.tip}>
        Guarde este código. Você pode usá-lo para acompanhar o andamento da sua solicitação.
      </Text>

      <TouchableOpacity
        testID="home-btn"
        style={styles.primaryBtn}
        onPress={() => router.replace("/")}
        activeOpacity={0.85}
      >
        <Home size={18} color={colors.white} />
        <Text style={styles.primaryBtnText}>Voltar ao início</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.xl, alignItems: "center" },
  iconWrap: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.surfaceAlt,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  title: { fontSize: 26, fontWeight: "700", color: colors.textPrimary, marginBottom: 8, textAlign: "center" },
  subtitle: { fontSize: 14, color: colors.textSecondary, textAlign: "center", lineHeight: 20, marginBottom: 28, paddingHorizontal: 8 },
  codeCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 24,
    width: "100%",
    alignItems: "center",
    marginBottom: 16,
  },
  codeLabel: { fontSize: 11, fontWeight: "700", letterSpacing: 1.5, color: colors.textTertiary, marginBottom: 10 },
  codeValue: { fontSize: 30, fontWeight: "700", color: colors.primary, letterSpacing: 2, marginBottom: 14 },
  copyBtn: { flexDirection: "row", alignItems: "center", gap: 6, paddingVertical: 8, paddingHorizontal: 12 },
  copyText: { color: colors.primary, fontSize: 13, fontWeight: "600" },
  tip: { fontSize: 13, color: colors.textTertiary, textAlign: "center", marginBottom: 32, paddingHorizontal: 12, lineHeight: 19 },
  primaryBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    paddingVertical: 15,
    paddingHorizontal: 24,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    width: "100%",
    justifyContent: "center",
  },
  primaryBtnText: { color: colors.white, fontWeight: "700", fontSize: 15 },
});
