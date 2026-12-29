import { isAxiosError } from "axios";

export const PesanError = (error: unknown): string => {
  if (!isAxiosError(error) || !error.response) {
    return "Terjadi masalah saat menghubungi server";
  }

  if (error.response.status === 401) {
    return "Sesi login berakhir, silakan login kembali";
  }

  const errors = error.response.data?.errors;

  if (errors) {
    return Object.values(errors).flat().join("\n");
  }

  return error.response.data?.message ?? "Terjadi kesalahan pada server";
};
