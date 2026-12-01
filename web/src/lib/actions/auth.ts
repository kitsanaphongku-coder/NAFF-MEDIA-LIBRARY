"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function signIn(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) redirect("/login?error=กรุณากรอกอีเมลและรหัสผ่าน");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect("/login?error=อีเมลหรือรหัสผ่านไม่ถูกต้อง");

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?error=เข้าสู่ระบบไม่สำเร็จ");
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("is_active")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) throw new Error(`ตรวจสอบบัญชีไม่สำเร็จ: ${profileError.message}`);
  if (!profile?.is_active) {
    await supabase.auth.signOut();
    redirect("/login?error=บัญชีนี้ถูกปิดใช้งาน");
  }
  redirect("/dashboard");
}

export async function signOut() {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(`ออกจากระบบไม่สำเร็จ: ${error.message}`);
  redirect("/login");
}
