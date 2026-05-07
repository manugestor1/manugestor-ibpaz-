import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LogOut, ListChecks, Clock, CheckCircle2, XCircle, ChevronRight } from "lucide-react-native";
import { colors, radius, spacing } from "../../src/theme";
import { getStats, Stats } from "../../src/api";
import { useAuth } from "../../src/auth";

export default function AdminDashboard() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, signOut } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const s = await getStats();
      setStats(s);
    } catch {}
  }, []);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        if (active) {
          setLoading(true);
          await load();
          if (active) setLoading(false);
        }
      })();
      return () => { active = false; };
    }, [load])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const handleLogout = async () => {
    await signOut();
    router.replace("/admin/login");
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <View>
          <Text style={styles.brand}>Manugestor</Text>
          <Text style={styles.welcome} testID="welcome-name">Olá, {user?.name?.split(" ")[0] || "Admin"}</Text>
        </View>
        <TouchableOpacity testID="logout-btn" onPress={handleLogout} style={styles.iconBtn}>
          <LogOut size={18} color={colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: spacing.xl, paddingBottom: 40 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {loading && !stats ? (
          <View style={{ paddingTop: 60 }}><ActivityIndicator color={colors.primary} /></View>
        ) : (
          <>
            <View style={styles.totalCard}>
              <Text style={styles.totalLabel}>TOTAL DE ORDENS</Text>
              <Text style={styles.totalValue} testID="stat-total">{stats?.total ?? 0}</Text>
              <Text style={styles.totalSub}>Acompanhe o desempenho geral</Text>
            </View>

            <View style={styles.grid}>
              <StatCard
                label="Pendentes" value={stats?.pendente ?? 0} color="#D99C5B"
                icon={<Clock size={18} color="#D99C5B" />}
                testID="stat-pendente"
              />
              <StatCard
                label="Em Andamento" value={stats?.em_andamento ?? 0} color="#4F46E5"
                icon={<ListChecks size={18} color="#4F46E5" />}
                testID="stat-andamento"
              />
              <StatCard
                label="Concluídas" value={stats?.concluida ?? 0} color={colors.primary}
                icon={<CheckCircle2 size={18} color={colors.primary} />}
                testID="stat-concluida"
              />
              <StatCard
                label="Canceladas" value={stats?.cancelada ?? 0} color={colors.danger}
                icon={<XCircle size={18} color={colors.danger} />}
                testID="stat-cancelada"
              />
            </View>

            <TouchableOpacity
              testID="open-orders"
              style={styles.cta}
              onPress={() => router.push("/admin/orders")}
              activeOpacity={0.85}
            >
              <View>
                <Text style={styles.ctaTitle}>Gerenciar Ordens</Text>
                <Text style={styles.ctaSub}>Visualize, atualize e organize todas as solicitações</Text>
              </View>
              <ChevronRight size={22} color={colors.white} strokeWidth={2.2} />
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </View>
  );
}

function StatCard({ label, value, color, icon, testID }: any) {
  return (
    <View style={[styles.statCard, { borderLeftColor: color }]} testID={testID}>
      <View style={styles.statHeader}>
        <View style={[styles.statIconWrap, { backgroundColor: color + "15" }]}>{icon}</View>
        <Text style={styles.statLabel}>{label}</Text>
      </View>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.xl,
    paddingBottom: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    backgroundColor: colors.bg,
  },
  brand: { fontSize: 13, color: colors.textTertiary, fontWeight: "600", letterSpacing: 1 },
  welcome: { fontSize: 22, fontWeight: "700", color: colors.textPrimary, marginTop: 2 },
  iconBtn: {
    width: 40, height: 40, borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt, alignItems: "center", justifyContent: "center",
  },
  totalCard: {
    backgroundColor: colors.primary,
    borderRadius: radius.xl,
    padding: 22,
    marginBottom: 16,
  },
  totalLabel: { color: "rgba(255,255,255,0.7)", fontSize: 11, letterSpacing: 1.5, fontWeight: "700" },
  totalValue: { color: colors.white, fontSize: 48, fontWeight: "700", marginTop: 8, marginBottom: 2 },
  totalSub: { color: "rgba(255,255,255,0.8)", fontSize: 13 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginBottom: 20 },
  statCard: {
    flexBasis: "48%",
    flexGrow: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 4,
    minHeight: 100,
  },
  statHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 10 },
  statIconWrap: { width: 30, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  statLabel: { fontSize: 12, color: colors.textSecondary, fontWeight: "600", flexShrink: 1 },
  statValue: { fontSize: 28, fontWeight: "700", color: colors.textPrimary },
  cta: {
    backgroundColor: colors.primary,
    borderRadius: radius.xl,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  ctaTitle: { color: colors.white, fontSize: 17, fontWeight: "700", marginBottom: 4 },
  ctaSub: { color: "rgba(255,255,255,0.8)", fontSize: 12, maxWidth: 230 },
});
