import FontAwesome from "@expo/vector-icons/FontAwesome";
import { router, Stack, useLocalSearchParams } from "expo-router";
import type { ComponentProps, ReactNode } from "react";
import { useState } from "react";
import type { TextInputProps } from "react-native";
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { AddUser } from "../../api/AddUser";
import { PesanError } from "../../api/PesanError";
import { UpdateUser } from "../../api/UpdateUser";

const colors = {
  bg: "#F5F6F8",
  white: "#FFFFFF",
  navy: "#25354A",
  primary: "#2563EB",
  light: "#EAF0FF",
  text: "#172A43",
  muted: "#62738C",
  border: "#DCE5F0",
  danger: "#C33D4A",
  dangerLight: "#FFF0F1",
  green: "#087C64",
  greenLight: "#E6F8F1",
};

export default function UserForm() {
  const params = useLocalSearchParams<{
    id?: string;
    nama?: string;
    email?: string;
  }>();
  const isUbah = !!params.id;
  const [nama, setNama] = useState(params.nama ?? "");
  const [email, setEmail] = useState(params.email ?? "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [pesan, setPesan] = useState("");

  const showError = (title: string, message: string) => {
    setPesan(message);
    notify(title, message);
  };

  const handleSimpan = async () => {
    if (isLoading) return;
    setPesan("");
    if (!nama.trim() || !email.trim()) {
      showError("Kosong", "Isi nama dan email");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      showError("Email tidak valid", "Masukkan alamat email yang benar");
      return;
    }
    if (!isUbah && !password) {
      showError("Kosong", "Isi password");
      return;
    }
    if (password && password.length < 8) {
      showError("Password terlalu pendek", "Gunakan minimal 8 karakter");
      return;
    }
    const data = {
      nama: nama.trim(),
      email: email.trim().toLowerCase(),
      password,
    };
    setIsLoading(true);
    try {
      if (isUbah) await UpdateUser(Number(params.id), data);
      else await AddUser(data);
      router.back();
    } catch (error) {
      showError("Gagal menyimpan", PesanError(error));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={ui.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Stack.Screen
        options={{ headerTitle: isUbah ? "Ubah User" : "Tambah User" }}
      />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={ui.content}
      >
        <View style={ui.card}>
          <Message text={pesan} />
          <Field
            icon="user-o"
            label="Nama"
            value={nama}
            onChangeText={setNama}
            placeholder="Nama lengkap"
            editable={!isLoading}
          />
          <Field
            icon="envelope-o"
            label="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="nama@kampus.ac.id"
            editable={!isLoading}
          />
          <Field
            icon="lock"
            label="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            placeholder={
              isUbah ? "Kosongkan jika tidak diganti" : "Minimal 8 karakter"
            }
            editable={!isLoading}
            suffix={
              <Pressable
                accessibilityLabel={
                  showPassword ? "Sembunyikan password" : "Tampilkan password"
                }
                hitSlop={10}
                onPress={() => setShowPassword(!showPassword)}
              >
                <FontAwesome
                  name={showPassword ? "eye-slash" : "eye"}
                  size={20}
                  color={colors.muted}
                />
              </Pressable>
            }
          />
          <View style={{ gap: 10, marginTop: 3 }}>
            <Button
              title={isLoading ? "Menyimpan..." : "Simpan"}
              icon="check"
              busy={isLoading}
              onPress={handleSimpan}
            />
            <Button
              title="Batal"
              secondary
              onPress={() => router.back()}
              disabled={isLoading}
            />
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// Komponen tampilan lokal, khusus halaman ini.
function notify(title: string, message: string) {
  if (Platform.OS !== "web") Alert.alert(title, message);
}

function Field({
  label,
  icon,
  suffix,
  ...props
}: TextInputProps & {
  label: string;
  icon?: ComponentProps<typeof FontAwesome>["name"];
  suffix?: ReactNode;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={ui.field}>
      <Text style={ui.label}>{label}</Text>
      <View style={[ui.inputRow, focused && { borderColor: colors.primary }]}>
        {icon && <FontAwesome name={icon} size={16} color={colors.muted} />}
        <TextInput
          placeholderTextColor="#8998AC"
          {...props}
          onFocus={(event) => {
            setFocused(true);
            props.onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            props.onBlur?.(event);
          }}
          style={[ui.input, props.style]}
        />
        {suffix}
      </View>
    </View>
  );
}

function Button({
  title,
  onPress,
  icon,
  busy,
  disabled,
  danger,
  secondary,
}: {
  title: string;
  onPress: () => void;
  icon?: ComponentProps<typeof FontAwesome>["name"];
  busy?: boolean;
  disabled?: boolean;
  danger?: boolean;
  secondary?: boolean;
}) {
  const fg = secondary ? colors.navy : colors.white;
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || busy}
      onPress={onPress}
      style={({ pressed }) => [
        ui.button,
        danger && ui.dangerButton,
        secondary && ui.secondaryButton,
        (pressed || disabled || busy) && { opacity: pressed ? 0.78 : 0.65 },
      ]}
    >
      {busy ? (
        <ActivityIndicator color={fg} />
      ) : icon ? (
        <FontAwesome name={icon} size={17} color={fg} />
      ) : null}
      <Text style={[ui.buttonText, { color: fg }]}>{title}</Text>
    </Pressable>
  );
}

function Message({ text, error = true }: { text: string; error?: boolean }) {
  if (!text) return null;
  return (
    <View
      accessibilityRole="alert"
      style={[ui.message, !error && ui.messageSuccess]}
    >
      <FontAwesome
        name={error ? "exclamation-circle" : "check-circle"}
        size={18}
        color={error ? colors.danger : colors.green}
      />
      <Text style={[ui.messageText, !error && { color: colors.green }]}>
        {text}
      </Text>
    </View>
  );
}

const ui = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: {
    width: "100%",
    maxWidth: 700,
    alignSelf: "center",
    padding: 20,
    gap: 18,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 18,
  },
  field: { gap: 8, marginBottom: 17 },
  label: { fontSize: 14, fontWeight: "700", color: colors.text },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 6,
    gap: 10,
    paddingHorizontal: 12,
    minHeight: 46,
  },
  input: {
    flex: 1,
    minWidth: 0,
    color: colors.text,
    fontSize: 15,
    paddingVertical: 11,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    borderRadius: 7,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: colors.primary,
    minHeight: 44,
  },
  buttonText: {
    color: colors.white,
    fontWeight: "700",
    fontSize: 15,
    textAlign: "center",
  },
  dangerButton: { backgroundColor: colors.danger },
  secondaryButton: {
    backgroundColor: colors.light,
    borderColor: colors.border,
    borderWidth: 1,
  },
  message: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    borderRadius: 11,
    padding: 13,
    backgroundColor: colors.dangerLight,
    borderWidth: 1,
    borderColor: "#F6D4D8",
    marginBottom: 15,
  },
  messageSuccess: {
    backgroundColor: colors.greenLight,
    borderColor: "#B9E6D8",
  },
  messageText: { flex: 1, color: colors.danger, lineHeight: 20, fontSize: 13 },
});
