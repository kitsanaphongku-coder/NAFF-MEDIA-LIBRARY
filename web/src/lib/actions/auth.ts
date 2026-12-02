"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function signIn(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) redirect(`/login?error=${encodeURIComponent("กรุณากรอกอีเมลและรหัสผ่าน")}`);

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect(`/login?error=${encodeURIComponent("อีเมลหรือรหัสผ่านไม่ถูกต้อง")}`);

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/login?error=${encodeURIComponent("เข้าสู่ระบบไม่สำเร็จ")}`);
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("is_active")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) throw new Error(`ตรวจสอบบัญชีไม่สำเร็จ: ${profileError.message}`);
  if (!profile?.is_active) {
    await supabase.auth.signOut();
    redirect(`/login?error=${encodeURIComponent("บัญชีนี้ถูกปิดใช้งาน")}`);
  }
  redirect("/dashboard");
}

export async function requestPasswordReset(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  if (!email) redirect(`/forgot-password?error=${encodeURIComponent("กรุณากรอกอีเมล")}`);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  if (!siteUrl) throw new Error("ตั้งค่า NEXT_PUBLIC_SITE_URL ก่อนส่งลิงก์รีเซ็ตรหัสผ่าน");

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${siteUrl}/reset-password`,
  });
  if (error) {
    redirect(`/forgot-password?error=${encodeURIComponent("ส่งลิงก์รีเซ็ตรหัสผ่านไม่สำเร็จ กรุณาลองใหม่")}`);
  }

  redirect("/forgot-password?sent=1");
}

export async function confirmPasswordRecovery(formData: FormData) {
  const tokenHash = String(formData.get("token_hash") ?? "");
  if (!tokenHash) {
    redirect(`/forgot-password?error=${encodeURIComponent("ลิงก์รีเซ็ตไม่ถูกต้อง กรุณาขอลิงก์ใหม่")}`);
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({
    type: "recovery",
    token_hash: tokenHash,
  });
  if (error) {
    redirect(`/forgot-password?error=${encodeURIComponent("ลิงก์รีเซ็ตไม่ถูกต้องหรือหมดอายุ กรุณาขอลิงก์ใหม่")}`);
  }

  redirect("/reset-password");
}

export async function signOut() {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(`ออกจากระบบไม่สำเร็จ: ${error.message}`);
  redirect("/login");
}
