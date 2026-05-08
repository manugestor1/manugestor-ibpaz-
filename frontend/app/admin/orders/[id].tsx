import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Image,
  Modal,
  Pressable,
} from "react-native";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChevronLeft, MessageSquare, UserCog, Send } from "lucide-react-native";
import * as Haptics from "expo-haptics";
import { colors, radius, spacing } from "../../../src/theme";
import { Order, OrderStatus, StatusColors, StatusLabels, getOrder, updateOrder } from "../../../src/api";

const STATUS_OPTIONS: OrderStatus[] = ["pendente", "em_andamento", "concluida", "cancelada"];

export default function OrderDetail() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [tech, setTech] = useState("");
  const [comment, setComment] = useState("");
  const [photoZoom, setPhotoZoom] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    try {
      const o = await getOrder(String(id));
      setOrder(o);
      setTech(o.technician || "");
    } catch {
      Alert.alert("Erro", "Não foi possível carregar a ordem.");
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        setLoading(true);
        await load();
        if (active) setLoading(false);
      })();
      return () => { active = false; };
    }, [load])
  );

  const changeStatus = async (status: OrderStatus) => {
    if (!order || busy || order.status === status) return;
    setBusy(true);
    try {
      const u = await updateOrder(order.id, { status });
      setOrder(u);
      try { await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); } catch {}
    } catch (e: any) {
      Alert.alert("Erro", "Não foi possível atualizar.");
    } finally {
      setBusy(false);
    }
  };

  const saveTech = async () => {
    if (!order) return;
    setBusy(true);
    try {
      const u = await updateOrder(order.id, { technician: tech });
      setOrder(u);
    } finally {
      setBusy(false);
    }
  };

  const sendComment = async () => {
    if (!order || !comment.trim()) return;
    setBusy(true);
    try {
      const u = await updateOrder(order.id, { comment });
      setOrder(u);
      setComment("");
    } finally {
      setBusy(false);
    }
  };

  if (loading || !order) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity testID="back-btn" onPress={() => router.back()} style={styles.backBtn}>
          <ChevronLeft size={22} color={colors.textPrimary} strokeWidth={2.2} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{order.tracking_code}</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.xl, paddingBottom: 60 }}>
        <View style={[styles.statusPill, { backgroundColor: StatusColors[order.status] + "15" }]} testID="current-status">
          <View style={[styles.dot, { backgroundColor: StatusColors[order.status] }]} />
          <Text style={[styles.statusText, { color: StatusColors[order.status] }]}>
            {StatusLabels[order.status]}
          </Text>
        </View>

        <Text style={styles.location}>{order.location}</Text>
        <Text style={styles.category}>{order.category} · Prioridade {order.priority}</Text>

        <View style={styles.card}>
          <Text style={styles.sectionLabel}>SOLICITANTE</Text>
          <Text style={styles.detailVal}>{order.name}</Text>
          <Text style={styles.detailSub}>{order.phone}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionLabel}>DESCRIÇÃO</Text>
          <Text style={styles.descBody}>{order.description}</Text>
        </View>

        {order.photos && order.photos.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.sectionLabel}>FOTOS ({order.photos.length})</Text>
            <View style={styles.photosRow}>
              {order.photos.map((uri, i) => (
                <TouchableOpacity
                  key={i}
                  testID={`photo-${i}`}
                  onPress={() => setPhotoZoom(uri)}
                  activeOpacity={0.85}
                >
                  <Image source={{ uri }} style={styles.photoThumb} />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        <View style={styles.card}>
          <Text style={styles.sectionLabel}>ALTERAR STATUS</Text>
          <Text style={styles.hint}>Ao alterar, a ordem move automaticamente para a aba correspondente.</Text>
          <View style={styles.statusGrid}>
            {STATUS_OPTIONS.map((s) => {
              const active = order.status === s;
              return (
                <TouchableOpacity
                  key={s}
                  testID={`status-${s}`}
                  style={[
                    styles.statusOpt,
                    active && { backgroundColor: StatusColors[s], borderColor: StatusColors[s] },
                  ]}
                  onPress={() => changeStatus(s)}
                  disabled={busy}
                >
                  <Text style={[styles.statusOptText, active && { color: colors.white }]}>
                    {StatusLabels[s]}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
          {order.status !== "concluida" && (
            <TouchableOpacity
              testID="finish-btn"
              style={styles.completeBtn}
              onPress={() => changeStatus("concluida")}
              disabled={busy}
              activeOpacity={0.85}
            >
              <Text style={styles.completeBtnText}>Marcar como Concluída</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.card}>
          <View style={styles.rowHead}>
            <UserCog size={16} color={colors.primary} />
            <Text style={styles.sectionLabel}>RESPONSÁVEL TÉCNICO</Text>
          </View>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <TextInput
              testID="tech-input"
              style={[styles.input, { flex: 1 }]}
              placeholder="Nome do técnico"
              placeholderTextColor={colors.textTertiary}
              value={tech}
              onChangeText={setTech}
            />
            <TouchableOpacity testID="save-tech" style={styles.saveBtn} onPress={saveTech} disabled={busy}>
              <Text style={styles.saveBtnText}>Salvar</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.rowHead}>
            <MessageSquare size={16} color={colors.primary} />
            <Text style={styles.sectionLabel}>COMENTÁRIOS ({order.comments.length})</Text>
          </View>
          {order.comments.length === 0 ? (
            <Text style={styles.muted}>Nenhum comentário ainda.</Text>
          ) : (
            order.comments.map((c, i) => (
              <View key={i} style={styles.comment}>
                <Text style={styles.commentAuthor}>{c.author}</Text>
                <Text style={styles.commentText}>{c.text}</Text>
              </View>
            ))
          )}
          <View style={{ flexDirection: "row", gap: 8, marginTop: 10 }}>
            <TextInput
              testID="comment-input"
              style={[styles.input, { flex: 1 }]}
              placeholder="Adicionar comentário"
              placeholderTextColor={colors.textTertiary}
              value={comment}
              onChangeText={setComment}
              multiline
            />
            <TouchableOpacity testID="send-comment" style={styles.saveBtn} onPress={sendComment} disabled={busy || !comment.trim()}>
              <Send size={16} color={colors.white} />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      <Modal visible={!!photoZoom} transparent animationType="fade" onRequestClose={() => setPhotoZoom(null)}>
        <Pressable style={styles.zoomBackdrop} onPress={() => setPhotoZoom(null)}>
          {photoZoom && <Image source={{ uri: photoZoom }} style={styles.zoomImage} resizeMode="contain" />}
        </Pressable>
      </Modal>
    </KeyboardAvoidingView>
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
  headerTitle: { fontSize: 15, fontWeight: "700", color: colors.primary, letterSpacing: 1 },
  statusPill: {
    flexDirection: "row", alignItems: "center", gap: 6,
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 99,
    alignSelf: "flex-start", marginBottom: 12,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontSize: 12, fontWeight: "700" },
  location: { fontSize: 24, fontWeight: "700", color: colors.textPrimary, marginBottom: 4 },
  category: { fontSize: 13, color: colors.textSecondary, marginBottom: 20 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 14,
  },
  sectionLabel: { fontSize: 11, fontWeight: "700", letterSpacing: 1.2, color: colors.textTertiary, marginBottom: 8 },
  rowHead: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 4 },
  detailVal: { fontSize: 16, color: colors.textPrimary, fontWeight: "600" },
  detailSub: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  descBody: { fontSize: 14, color: colors.textPrimary, lineHeight: 21 },
  hint: { fontSize: 12, color: colors.textSecondary, marginBottom: 12 },
  statusGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  statusOpt: {
    paddingHorizontal: 14, paddingVertical: 10, borderRadius: 99,
    borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface,
  },
  statusOptText: { fontSize: 13, fontWeight: "600", color: colors.textPrimary },
  completeBtn: {
    backgroundColor: colors.primary, marginTop: 14, paddingVertical: 14,
    borderRadius: radius.lg, alignItems: "center",
  },
  completeBtnText: { color: colors.white, fontWeight: "700", fontSize: 14 },
  input: {
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 14,
    color: colors.textPrimary,
  },
  saveBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  saveBtnText: { color: colors.white, fontWeight: "700", fontSize: 13 },
  muted: { fontSize: 13, color: colors.textTertiary, fontStyle: "italic" },
  comment: { backgroundColor: colors.bg, borderRadius: radius.md, padding: 12, marginBottom: 8 },
  commentAuthor: { fontSize: 12, fontWeight: "700", color: colors.primary, marginBottom: 2 },
  commentText: { fontSize: 13, color: colors.textPrimary, lineHeight: 19 },
  photosRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  photoThumb: { width: 90, height: 90, borderRadius: radius.md, backgroundColor: colors.surfaceAlt },
  zoomBackdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.92)", alignItems: "center", justifyContent: "center" },
  zoomImage: { width: "100%", height: "80%" },
});
