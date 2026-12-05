"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface AuthFormState {
  error: string | null;
  email: string;
}

const signInSchema = z.object({
  email: z.email("Format email belum benar."),
  password: z.string().min(1, "Isi kata sandi."),
});

const signUpSchema = signInSchema.extend({
  password: z.string().min(8, "Kata sandi minimal 8 karakter."),
});

const AUTH_ERRORS: Record<string, string> = {
  invalid_credentials: "Email atau kata sandi salah.",
  user_already_exists: "Email ini sudah terdaftar. Masuk dengan kata sandinya.",
  weak_password: "Kata sandi terlalu lemah. Gunakan minimal 8 karakter.",
  over_request_rate_limit: "Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.",
  email_address_invalid: "Alamat email ini tidak bisa dipakai.",
};

export async function authenticate(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const isSignUp = formData.get("mode") === "signup";
  const email = String(formData.get("email") ?? "").trim();
  const parsed = (isSignUp ? signUpSchema : signInSchema).safeParse({
    email,
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message, email };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = isSignUp
    ? await supabase.auth.signUp(parsed.data)
    : await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    return {
      error:
        (error.code && AUTH_ERRORS[error.code]) ||
        "Gagal masuk. Periksa koneksi lalu coba lagi.",
      email,
    };
  }

  redirect("/");
}

export async function signOut() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/login");
}
