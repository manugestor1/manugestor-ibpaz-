import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ImageBackground,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Wrench, Shield, Clock, ChevronRight, UserCog } from "lucide-react-native";
import { colors, radius, spacing } from "../src/theme";

const HERO_IMG =
  "https://images.unsplash.com/photo-1762967028624-d93c7b343701?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzMjV8MHwxfHNlYXJjaHwyfHxtb2Rlcm4lMjBjaHVyY2glMjBidWlsZGluZyUyMGFyY2hpdGVjdHVyZXxlbnwwfHx8fDE3NzgxOTQ5OTJ8MA&ixlib=rb-4.1.0&q=85";

export default function PublicHome() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={{ paddingBottom: 40 }}>
      <ImageBackground
        source={{ uri: HERO_IMG }}
        style={[styles.hero, { paddingTop: insets.top + 24 }]}
        imageStyle={{ opacity: 0.55 }}
      >
        <View style={styles.heroOverlay} />
        <View style={styles.heroContent}>
          <Text style={styles.brandTag} testID="brand-tag">IGREJA BATISTA DA PAZ</Text>
          <Text style={styles.heroTitle}>Manugestor</Text>
          <Text style={styles.heroSubtitle}>
            Solicite manutenções com agilidade e acompanhe cada etapa do atendimento.
          </Text>

          <TouchableOpacity
            testID="cta-new-request"
            style={styles.heroCta}
            onPress={() => router.push("/solicitacao")}
            activeOpacity={0.85}
          >
            <Text style={styles.heroCtaText}>Nova Solicitação</Text>
            <ChevronRight size={20} color={colors.white} strokeWidth={2.2} />
          </TouchableOpacity>
        </View>
      </ImageBackground>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Como funciona</Text>
        <Text style={styles.sectionDesc}>
          Um processo simples para que sua solicitação seja resolvida com rapidez.
        </Text>

        <View style={styles.featureGrid}>
          <Feature
            icon={<Wrench size={22} color={colors.primary} strokeWidth={2} />}
            title="Fácil de usar"
            desc="Preencha um formulário rápido com as informações essenciais."
          />
          <Feature
            icon={<Clock size={22} color={colors.primary} strokeWidth={2} />}
            title="Acompanhamento"
            desc="Receba um código e acompanhe o andamento do início ao fim."
          />
          <Feature
            icon={<Shield size={22} color={colors.primary} strokeWidth={2} />}
            title="Seguro"
            desc="Apenas administradores autorizados gerenciam as ordens."
          />
        </View>
      </View>

      <View style={[styles.section, { paddingTop: 0 }]}>
        <View style={styles.trackCard}>
          <Text style={styles.trackTitle}>Já fez uma solicitação?</Text>
          <Text style={styles.trackDesc}>Use seu código de rastreio para verificar o andamento.</Text>
          <TouchableOpacity
            testID="track-link"
            style={styles.trackButton}
            onPress={() => router.push("/rastrear")}
          >
            <Text style={styles.trackButtonText}>Rastrear ordem</Text>
            <ChevronRight size={18} color={colors.primary} strokeWidth={2} />
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity
        testID="admin-access"
        style={styles.adminLink}
        onPress={() => router.push("/admin/login")}
      >
        <UserCog size={16} color={colors.textSecondary} strokeWidth={2} />
        <Text style={styles.adminLinkText}>Acesso administrativo</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function Feature({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <View style={styles.featureCard}>
      <View style={styles.featureIcon}>{icon}</View>
      <Text style={styles.featureTitle}>{title}</Text>
      <Text style={styles.featureDesc}>{desc}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.bg },
  hero: { minHeight: 380, backgroundColor: colors.primaryDark, justifyContent: "flex-end" },
  heroOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(22,40,31,0.55)" },
  heroContent: { padding: spacing.xl, paddingBottom: 32 },
  brandTag: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 11,
    letterSpacing: 2,
    fontWeight: "600",
    marginBottom: 8,
  },
  heroTitle: {
    color: colors.white,
    fontSize: 42,
    fontWeight: "700",
    letterSpacing: -1,
    marginBottom: 8,
    ...Platform.select({ default: {} }),
  },
  heroSubtitle: {
    color: "rgba(255,255,255,0.9)",
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 24,
  },
  heroCta: {
    backgroundColor: colors.white,
    paddingVertical: 16,
    paddingHorizontal: 22,
    borderRadius: radius.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    alignSelf: "flex-start",
  },
  heroCtaText: { color: colors.primary, fontWeight: "700", fontSize: 16, marginRight: 8 },
  section: { padding: spacing.xl, paddingTop: 32 },
  sectionTitle: { fontSize: 24, fontWeight: "700", color: colors.textPrimary, marginBottom: 6 },
  sectionDesc: { fontSize: 14, color: colors.textSecondary, marginBottom: 20, lineHeight: 20 },
  featureGrid: { gap: 12 },
  featureCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  featureIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  featureTitle: { fontSize: 16, fontWeight: "700", color: colors.textPrimary, marginBottom: 4 },
  featureDesc: { fontSize: 13, color: colors.textSecondary, lineHeight: 19 },
  trackCard: {
    backgroundColor: colors.primary,
    borderRadius: radius.xl,
    padding: 20,
  },
  trackTitle: { color: colors.white, fontSize: 18, fontWeight: "700", marginBottom: 4 },
  trackDesc: { color: "rgba(255,255,255,0.85)", fontSize: 13, marginBottom: 14 },
  trackButton: {
    backgroundColor: colors.white,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: radius.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  trackButtonText: { color: colors.primary, fontWeight: "700", fontSize: 14 },
  adminLink: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    gap: 6,
  },
  adminLinkText: { color: colors.textSecondary, fontSize: 13, fontWeight: "500" },
});
