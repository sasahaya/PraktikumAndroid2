import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, Alert, FlatList, Modal, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import type { ComponentProps } from "react";
import { DeleteUser } from "../../api/DeleteUser";
import { GetUsersNew } from "../../api/GetUsersNew";
import { PesanError } from "../../api/PesanError";

const colors = {
  bg: "#F5F6F8", white: "#FFFFFF", navy: "#25354A", primary: "#2563EB",
  light: "#EAF0FF", text: "#172A43", muted: "#62738C", border: "#DCE5F0",
  danger: "#C33D4A", dangerLight: "#FFF0F1", green: "#087C64", greenLight: "#E6F8F1",
};

type User = { id: number; nama: string; email: string };

export default function UserPage() {
  const [data, setData] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [pesanError, setPesanError] = useState("");
  const [pesanAksi, setPesanAksi] = useState("");
  const [sukses, setSukses] = useState(false);
  const [selected, setSelected] = useState<User | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const ambilData = useCallback(() => {
    setIsLoading(true);
    GetUsersNew()
      .then(result => {
        setData(result.data.data);
        setPesanError("");
      })
      .catch(error => setPesanError(PesanError(error)))
      .finally(() => setIsLoading(false));
  }, []);

  useFocusEffect(ambilData);

  const handleUbah = (user: User) => {
    router.push({
      pathname: "/user-form",
      params: { id: String(user.id), nama: user.nama, email: user.email }
    });
  };

  const handleHapus = async () => {
    if (!selected || isDeleting) return;
    setIsDeleting(true);
    setPesanAksi("");
    try {
      await DeleteUser(selected.id);
      setSelected(null);
      setSukses(true);
      setPesanAksi("User berhasil dihapus.");
      ambilData();
    } catch (error) {
      setSelected(null);
      setSukses(false);
      const pesan = PesanError(error);
      setPesanAksi(pesan);
      notify("Gagal menghapus", pesan);
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading && !data.length) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={ui.subtitle}>Memuat data user...</Text>
      </View>
    );
  }
  if (pesanError) {
    return (
      <View style={styles.center}>
        <View style={[ui.card, { width: "100%", maxWidth: 400 }]}>
          <Message text={pesanError} />
          <Button title="Coba lagi" icon="refresh" onPress={ambilData} busy={isLoading} />
        </View>
      </View>
    );
  }

  const keyword = search.trim().toLowerCase();
  const filtered = data.filter(item =>
    item.nama.toLowerCase().includes(keyword) || item.email.toLowerCase().includes(keyword)
  );

  return (
    <View style={ui.screen}>
      <FlatList
        contentContainerStyle={ui.content}
        data={filtered}
        keyboardShouldPersistTaps="handled"
        keyExtractor={item => String(item.id)}
        refreshing={isLoading}
        onRefresh={ambilData}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        ListHeaderComponent={
          <View style={{ gap: 15, marginBottom: 1 }}>
            <View style={styles.toolbar}>
              <View style={{ flex: 1 }}>
                <Text style={ui.heading}>Data User</Text>
                <Text style={ui.subtitle}>{data.length} user terdaftar</Text>
              </View>
              <Pressable accessibilityRole="button" accessibilityLabel="Muat ulang" onPress={ambilData}
                disabled={isLoading} style={styles.refresh}>
                {isLoading ? <ActivityIndicator color={colors.primary} /> :
                  <FontAwesome name="refresh" size={18} color={colors.primary} />}
              </Pressable>
            </View>
            <Button title="Tambah User" icon="plus" onPress={() => router.push("/user-form")} />
            <View style={ui.inputRow}>
              <FontAwesome name="search" size={16} color={colors.muted} />
              <TextInput value={search} onChangeText={setSearch} placeholder="Cari nama atau email..."
                accessibilityLabel="Cari user" placeholderTextColor={colors.muted}
                autoCapitalize="none" autoCorrect={false} style={ui.input} />
              {!!search && <Pressable accessibilityLabel="Hapus pencarian" hitSlop={8} onPress={() => setSearch("")}>
                <FontAwesome name="times-circle" size={18} color={colors.muted} />
              </Pressable>}
            </View>
            <Message text={pesanAksi} error={!sukses} />
            {!!keyword && <Text style={ui.subtitle}>{filtered.length} hasil pencarian</Text>}
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.userCard}>
            <View style={styles.userInfo}>
              <View style={styles.avatar}>
                <Text style={styles.initial}>{item.nama.trim().charAt(0).toUpperCase() || "?"}</Text>
              </View>
              <View style={styles.identity}>
                <Text style={styles.nama}>{item.nama}</Text>
                <Text style={styles.email}>{item.email}</Text>
              </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.actions}>
              <Pressable accessibilityRole="button" onPress={() => handleUbah(item)}
                style={({ pressed }) => [styles.action, styles.edit, pressed && { opacity: 0.7 }]}>
                <FontAwesome name="pencil" size={13} color={colors.primary} />
                <Text style={[styles.actionText, { color: colors.primary }]}>Ubah</Text>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={() => setSelected(item)}
                style={({ pressed }) => [styles.action, styles.remove, pressed && { opacity: 0.7 }]}>
                <FontAwesome name="trash-o" size={14} color={colors.danger} />
                <Text style={[styles.actionText, { color: colors.danger }]}>Hapus</Text>
              </Pressable>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={[ui.card, { alignItems: "center", gap: 9, paddingVertical: 32 }]}>
            <Text style={ui.subtitle}>{keyword ? "User tidak ditemukan" : "Belum ada data user"}</Text>
          </View>
        }
      />
      <Dialog visible={!!selected} title="Hapus user" text={`Yakin ingin menghapus ${selected?.nama ?? ""}?`}
        confirmText="Hapus" cancelText="Batal" danger busy={isDeleting} onConfirm={handleHapus}
        onCancel={() => setSelected(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, backgroundColor: colors.bg, justifyContent: "center", alignItems: "center", gap: 12, padding: 18 },
  toolbar: { flexDirection: "row", alignItems: "center", gap: 12 },
  refresh: { width: 44, height: 44, borderRadius: 8, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white, alignItems: "center", justifyContent: "center" },
  avatar: { height: 44, width: 44, borderRadius: 22, backgroundColor: colors.light, alignItems: "center", justifyContent: "center" },
  initial: { fontSize: 18, fontWeight: "700", color: colors.primary },
  userCard: { backgroundColor: "#FFFFFF", borderColor: colors.border, borderWidth: 1, borderRadius: 9, padding: 14, gap: 12 },
  userInfo: { flexDirection: "row", alignItems: "center", gap: 12 },
  identity: { flex: 1, gap: 3 },
  nama: { fontSize: 16, color: colors.text, fontWeight: "600" },
  email: { fontSize: 13, color: colors.muted },
  divider: { height: 1, backgroundColor: colors.border },
  actions: { flexDirection: "row", gap: 8 },
  action: { flex: 1, flexDirection: "row", gap: 7, borderRadius: 6, minHeight: 40, alignItems: "center", justifyContent: "center" },
  edit: { backgroundColor: colors.light },
  remove: { backgroundColor: colors.dangerLight },
  actionText: { fontSize: 13, fontWeight: "600" },
});

// Komponen tampilan lokal, khusus halaman ini.
function notify(title: string, message: string) {
  if (Platform.OS !== "web") Alert.alert(title, message);
}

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

function Message({ text, error = true }: { text: string; error?: boolean }) {
  if (!text) return null;
  return (
    <View accessibilityRole="alert" style={[ui.message, !error && ui.messageSuccess]}>
      <FontAwesome name={error ? "exclamation-circle" : "check-circle"} size={18} color={error ? colors.danger : colors.green} />
      <Text style={[ui.messageText, !error && { color: colors.green }]}>{text}</Text>
    </View>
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
  card: { backgroundColor: colors.white, borderRadius: 10, borderWidth: 1, borderColor: colors.border, padding: 18 },
  heading: { fontSize: 22, fontWeight: "700", color: colors.text },
  subtitle: { fontSize: 14, color: colors.muted, lineHeight: 21 },
  inputRow: { flexDirection: "row", alignItems: "center", backgroundColor: "#FFFFFF", borderWidth: 1,
    borderColor: colors.border, borderRadius: 6, gap: 10, paddingHorizontal: 12, minHeight: 46 },
  input: { flex: 1, minWidth: 0, color: colors.text, fontSize: 15, paddingVertical: 11 },
  button: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 9,
    borderRadius: 7, paddingVertical: 12, paddingHorizontal: 16, backgroundColor: colors.primary, minHeight: 44 },
  buttonText: { color: colors.white, fontWeight: "700", fontSize: 15, textAlign: "center" },
  dangerButton: { backgroundColor: colors.danger },
  secondaryButton: { backgroundColor: colors.light, borderColor: colors.border, borderWidth: 1 },
  message: { flexDirection: "row", alignItems: "flex-start", gap: 10, borderRadius: 11, padding: 13,
    backgroundColor: colors.dangerLight, borderWidth: 1, borderColor: "#F6D4D8", marginBottom: 15 },
  messageSuccess: { backgroundColor: colors.greenLight, borderColor: "#B9E6D8" },
  messageText: { flex: 1, color: colors.danger, lineHeight: 20, fontSize: 13 },
  modalOverlay: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "rgba(13,31,55,0.58)", padding: 22 },
  modalPanel: { backgroundColor: colors.white, width: "100%", maxWidth: 340, borderRadius: 10, padding: 20, gap: 13 },
  dialogTitle: { fontSize: 21, fontWeight: "800", color: colors.text },
  dialogText: { fontSize: 15, color: colors.muted, lineHeight: 23 },
});
