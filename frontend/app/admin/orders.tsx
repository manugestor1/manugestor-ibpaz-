import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  FlatList,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChevronLeft, ChevronRight, Inbox } from "lucide-react-native";
import { colors, radius, spacing } from "../../src/theme";
import { listOrders, Order, OrderStatus, StatusLabels, StatusColors, PriorityColors } from "../../src/api";

const TABS: { key: OrderStatus; label: string }[] = [
  { key: "pendente", label: "Pendente" },
  { key: "em_andamento", label: "Em Andamento" },
  { key: "concluida", label: "Concluída" },
  { key: "cancelada", label: "Cancelada" },
];

export default function OrdersList() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<OrderStatus>("pendente");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (status: OrderStatus) => {
    try {
      const list = await listOrders(status);
      setOrders(list);
    } catch {}
  }, []);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        setLoading(true);
        await load(activeTab);
        if (active) setLoading(false);
      })();
      return () => { active = false; };
    }, [activeTab, load])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await load(activeTab);
    setRefreshing(false);
  };

  const renderItem = ({ item }: { item: Order }) => (
    <TouchableOpacity
      testID={`order-card-${item.tracking_code}`}
      style={styles.card}
      onPress={() => router.push(`/admin/orders/${item.id}`)}
      activeOpacity={0.85}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.code}>{item.tracking_code}</Text>
        <View style={[styles.priorityPill, { backgroundColor: (PriorityColors[item.priority] || colors.textSecondary) + "20" }]}>
          <Text style={[styles.priorityText, { color: PriorityColors[item.priority] || colors.textSecondary }]}>
            {item.priority}
          </Text>
        </View>
      </View>
      <Text style={styles.cardTitle} numberOfLines={1}>{item.location}</Text>
      <Text style={styles.cardCategory}>{item.category}</Text>
      <Text style={styles.cardDesc} numberOfLines={2}>{item.description}</Text>
      <View style={styles.cardFooter}>
        <Text style={styles.cardName}>{item.name}</Text>
        <ChevronRight size={16} color={colors.textTertiary} />
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity testID="back-btn" onPress={() => router.back()} style={styles.backBtn}>
          <ChevronLeft size={22} color={colors.textPrimary} strokeWidth={2.2} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Ordens de Serviço</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabsRow}
      >
        {TABS.map((t) => {
          const active = activeTab === t.key;
          return (
            <TouchableOpacity
              key={t.key}
              testID={`tab-${t.key}`}
              style={[styles.tab, active && { backgroundColor: colors.primary }]}
              onPress={() => setActiveTab(t.key)}
            >
              <View style={[styles.tabDot, { backgroundColor: StatusColors[t.key] }]} />
              <Text style={[styles.tabText, active && { color: colors.white }]}>{t.label}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {loading ? (
        <View style={{ paddingTop: 60, alignItems: "center" }}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : orders.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}>
            <Inbox size={36} color={colors.textTertiary} strokeWidth={1.5} />
          </View>
          <Text style={styles.emptyTitle}>Nenhuma ordem nesta aba</Text>
          <Text style={styles.emptyDesc}>
            As ordens com status "{StatusLabels[activeTab]}" aparecerão aqui automaticamente.
          </Text>
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(o) => o.id}
          renderItem={renderItem}
          contentContainerStyle={{ padding: spacing.xl, paddingTop: 8, paddingBottom: 40 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          testID="orders-list"
        />
      )}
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
  tabsRow: { paddingHorizontal: spacing.xl, paddingVertical: 14, gap: 8 },
  tab: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 99,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tabDot: { width: 8, height: 8, borderRadius: 4 },
  tabText: { fontSize: 13, fontWeight: "600", color: colors.textPrimary },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
  },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  code: { fontSize: 13, fontWeight: "700", color: colors.primary, letterSpacing: 1 },
  priorityPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  priorityText: { fontSize: 11, fontWeight: "700" },
  cardTitle: { fontSize: 16, fontWeight: "700", color: colors.textPrimary, marginBottom: 2 },
  cardCategory: { fontSize: 12, color: colors.textSecondary, marginBottom: 8, fontWeight: "500" },
  cardDesc: { fontSize: 13, color: colors.textSecondary, lineHeight: 19, marginBottom: 12 },
  cardFooter: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 10 },
  cardName: { fontSize: 13, color: colors.textPrimary, fontWeight: "600" },
  empty: { flex: 1, alignItems: "center", padding: 40, paddingTop: 80 },
  emptyIcon: {
    width: 80, height: 80, borderRadius: 40, backgroundColor: colors.surfaceAlt,
    alignItems: "center", justifyContent: "center", marginBottom: 16,
  },
  emptyTitle: { fontSize: 16, fontWeight: "700", color: colors.textPrimary, marginBottom: 6 },
  emptyDesc: { fontSize: 13, color: colors.textSecondary, textAlign: "center", lineHeight: 19 },
});
