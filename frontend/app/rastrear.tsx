import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChevronLeft, Search, AlertTriangle } from "lucide-react-native";
import { colors, radius, spacing } from "../src/theme";
import { trackOrder, Order, StatusLabels, StatusColors } from "../src/api";

export default function RastrearScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [code, setCode] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = async () => {
    if (!code.trim()) return;
    setLoading(true);
    setError(null);
    setOrder(null);
    try {
      const o = await trackOrder(code.trim().toUpperCase());
      setOrder(o);
    } catch (e: any) {
      setError("Código não encontrado.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity testID="back-btn" onPress={() => router.back()} style={styles.backBtn}>
          <ChevronLeft size={22} color={colors.textPrimary} strokeWidth={2.2} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Rastrear Ordem</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.xl }}>
        <Text style={styles.lead}>Digite o código de rastreio recebido após sua solicitação.</Text>
        <View style={styles.searchRow}>
          <TextInput
            testID="track-input"
            style={styles.input}
            placeholder="MG-XXXXXX"
            placeholderTextColor={colors.textTertiary}
            value={code}
            onChangeText={setCode}
            autoCapitalize="characters"
          />
          <TouchableOpacity testID="track-btn" style={styles.searchBtn} onPress={search}>
            {loading ? <ActivityIndicator color={colors.white} /> : <Search size={20} color={colors.white} />}
          </TouchableOpacity>
        </View>

        {error && (
          <View style={styles.errorCard} testID="track-error">
            <AlertTriangle size={20} color={colors.danger} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {order && (
          <View style={styles.resultCard} testID="track-result">
            <Text style={styles.resultCode}>{order.tracking_code}</Text>
            <View style={[styles.statusPill, { backgroundColor: StatusColors[order.status] + "15" }]}>
              <View style={[styles.statusDot, { backgroundColor: StatusColors[order.status] }]} />
              <Text style={[styles.statusText, { color: StatusColors[order.status] }]}>
                {StatusLabels[order.status]}
              </Text>
            </View>
            <Row label="Solicitante" value={order.name} />
            <Row label="Local" value={order.location} />
            <Row label="Categoria" value={order.category} />
            <Row label="Prioridade" value={order.priority} />
            {order.technician && <Row label="Responsável" value={order.technician} />}
            <Text style={styles.descLabel}>Descrição</Text>
            <Text style={styles.descText}>{order.description}</Text>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingBottom: 12,
    backgroundColor: colors.bg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backBtn: { width: 36, height: 36, borderRadius: radius.md, backgroundColor: colors.surfaceAlt, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 16, fontWeight: "700", color: colors.textPrimary },
  lead: { fontSize: 14, color: colors.textSecondary, marginBottom: 16 },
  searchRow: { flexDirection: "row", gap: 8, marginBottom: 16 },
  input: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
  },
  searchBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingHorizontal: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  errorCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#FBE9E9",
    padding: 14,
    borderRadius: radius.md,
  },
  errorText: { color: colors.danger, fontSize: 14, fontWeight: "500" },
  resultCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: 8,
  },
  resultCode: { fontSize: 22, fontWeight: "700", color: colors.primary, marginBottom: 10 },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 99,
    alignSelf: "flex-start",
    marginBottom: 14,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontSize: 12, fontWeight: "700" },
  row: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border },
  rowLabel: { fontSize: 13, color: colors.textSecondary },
  rowValue: { fontSize: 13, color: colors.textPrimary, fontWeight: "600" },
  descLabel: { fontSize: 12, fontWeight: "700", letterSpacing: 1, color: colors.textTertiary, marginTop: 14, marginBottom: 6 },
  descText: { fontSize: 14, color: colors.textPrimary, lineHeight: 20 },
});
