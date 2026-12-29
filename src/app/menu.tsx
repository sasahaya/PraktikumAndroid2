import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import type { ComponentProps } from "react";
import { setToken } from "../../api/Token";

const colors = {
  bg: "#F5F6F8", white: "#FFFFFF", navy: "#25354A", primary: "#2563EB",
  light: "#EAF0FF", text: "#172A43", muted: "#62738C", border: "#DCE5F0",
  danger: "#C33D4A", dangerLight: "#FFF0F1", green: "#087C64", greenLight: "#E6F8F1",
};

export default function MenuUtama() {
  const [namaMenu, setNamaMenu] = useState("");
  const [confirmLogout, setConfirmLogout] = useState(false);

  const handleLogout = () => {
    setConfirmLogout(false);
    setToken("");
    // Pertahankan rute yang sudah berhasil. Jika folder tabs tanpa kurung, gunakan "/tabs/login".
    router.replace("/login");
  };

  const menus: { title: string; icon: ComponentProps<typeof FontAwesome>["name"]; color: string; tint: string; onPress: () => void }[] = [
    { title: "Prodi", icon: "graduation-cap", color: colors.primary, tint: colors.light, onPress: () => setNamaMenu("Prodi") },
    { title: "User", icon: "users", color: colors.green, tint: colors.greenLight, onPress: () => router.push("/user") },
    { title: "Kosong", icon: "folder-o", color: colors.muted, tint: "#EEF1F5", onPress: () => setNamaMenu("Kosong") },
    { title: "Logout", icon: "sign-out", color: colors.danger, tint: colors.dangerLight, onPress: () => setConfirmLogout(true) },
  ];

  return (
    <ScrollView style={ui.screen} contentContainerStyle={ui.content}>
      <View style={styles.grid}>
        {menus.map(item => (
          <Pressable key={item.title} accessibilityRole="button" onPress={item.onPress}
            style={({ pressed }) => [styles.button, pressed && { opacity: 0.7 }]}>
            <View style={[styles.icon, { backgroundColor: item.tint }]}>
              <FontAwesome name={item.icon} size={23} color={item.color} />
            </View>
            <Text style={[styles.text, item.title === "Logout" && { color: colors.danger }]}>{item.title}</Text>
          </Pressable>
        ))}
      </View>
      <Dialog visible={!!namaMenu} title={namaMenu} text="Halaman ini belum tersedia"
        onConfirm={() => setNamaMenu("")} onCancel={() => setNamaMenu("")} />
      <Dialog visible={confirmLogout} title="Logout" text="Yakin ingin keluar?"
        confirmText="Logout" cancelText="Batal" danger onConfirm={handleLogout}
        onCancel={() => setConfirmLogout(false)} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 14 },
  button: { width: "48%", minHeight: 128, backgroundColor: colors.white, borderRadius: 10,
    borderWidth: 1, borderColor: colors.border, alignItems: "center", justifyContent: "center", gap: 12, padding: 12 },
  icon: { width: 48, height: 48, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  text: { color: colors.text, fontSize: 16, fontWeight: "600" },
});

// Komponen tampilan lokal, khusus halaman ini.
function Button({ title, onPress, icon, busy, disabled, danger, secondary }: {
  title: string; onPress: () => void;
  icon?: ComponentProps<typeof FontAwesome>["name"];
  busy?: boolean; disabled?: boolean; danger?: boolean; secondary?: boolean;
}) {
  const fg = secondary ? colors.navy : colors.white;
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || busy}
      onPress={onPress}
      style={({ pressed }) => [ui.button, danger && ui.dangerButton, secondary && ui.secondaryButton,
        (pressed || disabled || busy) && { opacity: pressed ? 0.78 : 0.65 }]}
    >
      {busy ? <ActivityIndicator color={fg} /> : icon ? <FontAwesome name={icon} size={17} color={fg} /> : null}
      <Text style={[ui.buttonText, { color: fg }]}>{title}</Text>
    </Pressable>
  );
}

function Dialog({ visible, title, text, confirmText = "OK", cancelText, danger, busy, onConfirm, onCancel }: {
  visible: boolean; title: string; text: string; confirmText?: string; cancelText?: string;
  danger?: boolean; busy?: boolean; onConfirm: () => void; onCancel: () => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={() => { if (!busy) onCancel(); }}>
      <View style={ui.modalOverlay}>
        <View style={ui.modalPanel}>
          <Text style={ui.dialogTitle}>{title}</Text>
          <Text style={ui.dialogText}>{text}</Text>
          <View style={{ gap: 10 }}>
            <Button title={busy ? "Memproses..." : confirmText} onPress={onConfirm} danger={danger} busy={busy} />
            {!!cancelText && <Button title={cancelText} onPress={onCancel} secondary disabled={busy} />}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const ui = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { width: "100%", maxWidth: 700, alignSelf: "center", padding: 20, gap: 18 },
  button: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 9,
    borderRadius: 7, paddingVertical: 12, paddingHorizontal: 16, backgroundColor: colors.primary, minHeight: 44 },
  buttonText: { color: colors.white, fontWeight: "700", fontSize: 15, textAlign: "center" },
  dangerButton: { backgroundColor: colors.danger },
  secondaryButton: { backgroundColor: colors.light, borderColor: colors.border, borderWidth: 1 },
  modalOverlay: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "rgba(13,31,55,0.58)", padding: 22 },
  modalPanel: { backgroundColor: colors.white, width: "100%", maxWidth: 340, borderRadius: 10, padding: 20, gap: 13 },
  dialogTitle: { fontSize: 21, fontWeight: "800", color: colors.text },
  dialogText: { fontSize: 15, color: colors.muted, lineHeight: 23 },
});
