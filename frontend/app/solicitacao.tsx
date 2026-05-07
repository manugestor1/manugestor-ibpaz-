import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Modal,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChevronLeft, ChevronDown, Check } from "lucide-react-native";
import { colors, radius, spacing } from "../src/theme";
import { Categories, Priorities, createOrder } from "../src/api";

export default function SolicitacaoScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState<string>("");
  const [priority, setPriority] = useState<string>("Media");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [pickerOpen, setPickerOpen] = useState<null | "category" | "priority">(null);

  const valid =
    name.trim() && phone.trim() && location.trim() && category && priority && description.trim();

  const submit = async () => {
    if (!valid) {
      Alert.alert("Atenção", "Preencha todos os campos obrigatórios.");
      return;
    }
    setSubmitting(true);
    try {
      const order = await createOrder({
        name,
        phone,
        location,
        category,
        priority,
        description,
      });
      router.replace({ pathname: "/sucesso", params: { code: order.tracking_code } });
    } catch (e: any) {
      Alert.alert("Erro", e?.message || "Não foi possível enviar sua solicitação.");
    } finally {
      setSubmitting(false);
    }
  };

  const options = pickerOpen === "category" ? Categories : pickerOpen === "priority" ? Priorities : [];

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bg }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity testID="back-btn" onPress={() => router.back()} style={styles.backBtn}>
          <ChevronLeft size={22} color={colors.textPrimary} strokeWidth={2.2} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Nova Solicitação</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView
        contentContainerStyle={{ padding: spacing.xl, paddingBottom: 120 }}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.lead}>
          Preencha o formulário abaixo para abrir uma ordem de serviço de manutenção.
        </Text>

        <Field label="Nome Completo" required>
          <TextInput
            testID="input-name"
            style={styles.input}
            placeholder="Seu nome completo"
            placeholderTextColor={colors.textTertiary}
            value={name}
            onChangeText={setName}
          />
        </Field>

        <Field label="Telefone" required>
          <TextInput
            testID="input-phone"
            style={styles.input}
            placeholder="(11) 99999-9999"
            placeholderTextColor={colors.textTertiary}
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
          />
        </Field>

        <Field label="Local" required>
          <TextInput
            testID="input-location"
            style={styles.input}
            placeholder="Ex: Sala de aula 3, Banheiro masculino, etc."
            placeholderTextColor={colors.textTertiary}
            value={location}
            onChangeText={setLocation}
          />
        </Field>

        <Field label="Categoria" required>
          <TouchableOpacity
            testID="picker-category"
            style={styles.select}
            onPress={() => setPickerOpen("category")}
          >
            <Text style={[styles.selectText, !category && { color: colors.textTertiary }]}>
              {category || "Selecione a categoria"}
            </Text>
            <ChevronDown size={18} color={colors.textSecondary} />
          </TouchableOpacity>
        </Field>

        <Field label="Prioridade" required>
          <TouchableOpacity
            testID="picker-priority"
            style={styles.select}
            onPress={() => setPickerOpen("priority")}
          >
            <Text style={styles.selectText}>{priority}</Text>
            <ChevronDown size={18} color={colors.textSecondary} />
          </TouchableOpacity>
        </Field>

        <Field label="Descrição do Problema" required>
          <TextInput
            testID="input-description"
            style={[styles.input, styles.textarea]}
            placeholder="Descreva o problema com o máximo de detalhes."
            placeholderTextColor={colors.textTertiary}
            multiline
            numberOfLines={5}
            value={description}
            onChangeText={setDescription}
            textAlignVertical="top"
          />
        </Field>
      </ScrollView>

      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 12 }]}>
        <TouchableOpacity
          testID="submit-btn"
          style={[styles.primaryBtn, (!valid || submitting) && { opacity: 0.5 }]}
          onPress={submit}
          disabled={!valid || submitting}
          activeOpacity={0.85}
        >
          {submitting ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <Text style={styles.primaryBtnText}>Enviar Solicitação</Text>
          )}
        </TouchableOpacity>
      </View>

      <Modal visible={!!pickerOpen} animationType="slide" transparent onRequestClose={() => setPickerOpen(null)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setPickerOpen(null)}>
          <Pressable style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>
              {pickerOpen === "category" ? "Categoria" : "Prioridade"}
            </Text>
            <ScrollView style={{ maxHeight: 400 }}>
              {options.map((opt) => {
                const selected = pickerOpen === "category" ? category === opt : priority === opt;
                return (
                  <TouchableOpacity
                    key={opt}
                    testID={`opt-${opt}`}
                    style={styles.option}
                    onPress={() => {
                      if (pickerOpen === "category") setCategory(opt);
                      else setPriority(opt);
                      setPickerOpen(null);
                    }}
                  >
                    <Text style={[styles.optionText, selected && { fontWeight: "700", color: colors.primary }]}>
                      {opt}
                    </Text>
                    {selected && <Check size={18} color={colors.primary} />}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </KeyboardAvoidingView>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={styles.label}>
        {label} {required && <Text style={{ color: colors.danger }}>*</Text>}
      </Text>
      {children}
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
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: { fontSize: 16, fontWeight: "700", color: colors.textPrimary },
  lead: { fontSize: 14, color: colors.textSecondary, marginBottom: 24, lineHeight: 20 },
  label: { fontSize: 13, fontWeight: "600", color: colors.textPrimary, marginBottom: 8 },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
    color: colors.textPrimary,
  },
  textarea: { minHeight: 110, paddingTop: 12 },
  select: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  selectText: { fontSize: 15, color: colors.textPrimary },
  bottomBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.xl,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  primaryBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    paddingVertical: 16,
    alignItems: "center",
  },
  primaryBtnText: { color: colors.white, fontSize: 16, fontWeight: "700" },
  modalBackdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "flex-end" },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    alignSelf: "center",
    marginBottom: 14,
  },
  sheetTitle: { fontSize: 18, fontWeight: "700", color: colors.textPrimary, marginBottom: 12 },
  option: {
    paddingVertical: 14,
    paddingHorizontal: 4,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  optionText: { fontSize: 15, color: colors.textPrimary },
});
