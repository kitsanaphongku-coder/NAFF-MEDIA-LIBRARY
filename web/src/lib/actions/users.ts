"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin, requireProfile } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export async function createStaffUser(formData: FormData) {
  await requireAdmin();
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    redirect(`/settings/users?error=${encodeURIComponent("ตั้งค่า SUPABASE_SERVICE_ROLE_KEY ใน Vercel ก่อนสร้างบัญชี")}`);
  }
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!name || name.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8) {
    redirect(`/settings/users?error=${encodeURIComponent("กรุณาตรวจสอบชื่อ อีเมล และรหัสผ่านอย่างน้อย 8 ตัวอักษร")}`);
  }

  const admin = createAdminClient();
  const { error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { name },
  });
  if (error) {
    const message = error.code === "user_already_exists" ? "อีเมลนี้มีบัญชีอยู่แล้ว" : `สร้างบัญชีไม่สำเร็จ: ${error.message}`;
    redirect(`/settings/users?error=${encodeURIComponent(message)}`);
  }
  revalidatePath("/settings/users");
  redirect("/settings/users?saved=1");
}

export async function updateUserName(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    redirect(`/settings/users?error=${encodeURIComponent("บัญชีไม่ถูกต้อง")}`);
  }
  if (!name || name.length > 120) {
    redirect(`/settings/users?error=${encodeURIComponent("กรุณากรอกชื่อไม่เกิน 120 ตัวอักษร")}`);
  }

  const supabase = await createClient();
  const { data: target, error: targetError } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", id)
    .maybeSingle();
  if (targetError) throw new Error(`ตรวจสอบบัญชีไม่สำเร็จ: ${targetError.message}`);
  if (!target) redirect(`/settings/users?error=${encodeURIComponent("ไม่พบบัญชีนี้")}`);

  const { error } = await supabase.from("profiles").update({ name }).eq("id", id);
  if (error) {
    redirect(`/settings/users?error=${encodeURIComponent(`เปลี่ยนชื่อไม่สำเร็จ: ${error.message}`)}`);
  }

  revalidatePath("/settings/users");
  revalidatePath("/dashboard");
  redirect("/settings/users?nameChanged=1");
}

export async function resetUserPassword(formData: FormData) {
  await requireAdmin();
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    redirect(`/settings/users?error=${encodeURIComponent("ตั้งค่า Supabase Admin key ใน Vercel ก่อนเปลี่ยนรหัสผ่าน")}`);
  }

  const id = String(formData.get("id") ?? "");
  const password = String(formData.get("password") ?? "");
  const confirmation = String(formData.get("confirmation") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    redirect(`/settings/users?error=${encodeURIComponent("บัญชีไม่ถูกต้อง")}`);
  }
  if (password.length < 8) {
    redirect(`/settings/users?error=${encodeURIComponent("รหัสผ่านใหม่ต้องมีอย่างน้อย 8 ตัวอักษร")}`);
  }
  if (password !== confirmation) {
    redirect(`/settings/users?error=${encodeURIComponent("รหัสผ่านทั้งสองช่องไม่ตรงกัน")}`);
  }

  const supabase = await createClient();
  const { data: target, error: targetError } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", id)
    .maybeSingle();
  if (targetError) throw new Error(`ตรวจสอบบัญชีไม่สำเร็จ: ${targetError.message}`);
  if (!target) redirect(`/settings/users?error=${encodeURIComponent("ไม่พบบัญชีนี้")}`);

  const admin = createAdminClient();
  const { error } = await admin.auth.admin.updateUserById(id, { password });
  if (error) {
    redirect(`/settings/users?error=${encodeURIComponent(`เปลี่ยนรหัสผ่านไม่สำเร็จ: ${error.message}`)}`);
  }

  revalidatePath("/settings/users");
  redirect("/settings/users?passwordChanged=1");
}

export async function deleteUserAccount(formData: FormData) {
  const adminProfile = await requireAdmin();
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    redirect(`/settings/users?error=${encodeURIComponent("ตั้งค่า Supabase Admin key ใน Vercel ก่อนลบบัญชี")}`);
  }

  const id = String(formData.get("id") ?? "");
  const confirmationEmail = String(formData.get("confirmation_email") ?? "").trim().toLowerCase();
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    redirect(`/settings/users?error=${encodeURIComponent("บัญชีไม่ถูกต้อง")}`);
  }
  if (id === adminProfile.id) {
    redirect(`/settings/users?error=${encodeURIComponent("ไม่สามารถลบบัญชีแอดมินที่กำลังเข้าสู่ระบบ")}`);
  }

  const supabase = await createClient();
  const { data: target, error: targetError } = await supabase
    .from("profiles")
    .select("id,email,role,is_active")
    .eq("id", id)
    .maybeSingle();
  if (targetError) throw new Error(`ตรวจสอบบัญชีไม่สำเร็จ: ${targetError.message}`);
  if (!target) redirect(`/settings/users?error=${encodeURIComponent("ไม่พบบัญชีนี้")}`);
  if (confirmationEmail !== target.email.toLowerCase()) {
    redirect(`/settings/users?error=${encodeURIComponent("อีเมลยืนยันไม่ตรงกับบัญชีที่เลือก")}`);
  }

  if (target.role === "admin" && target.is_active) {
    const { count, error: countError } = await supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("role", "admin")
      .eq("is_active", true);
    if (countError) throw new Error(`ตรวจสอบผู้ดูแลระบบไม่สำเร็จ: ${countError.message}`);
    if ((count ?? 0) <= 1) {
      redirect(`/settings/users?error=${encodeURIComponent("ต้องมีผู้ดูแลระบบที่เปิดใช้งานอย่างน้อยหนึ่งบัญชี")}`);
    }
  }

  const admin = createAdminClient();
  const { error } = await admin.auth.admin.deleteUser(id, false);
  if (error) {
    redirect(`/settings/users?error=${encodeURIComponent(`ลบบัญชีไม่สำเร็จ: ${error.message}`)}`);
  }

  revalidatePath("/settings/users");
  revalidatePath("/dashboard");
  revalidatePath("/media");
  revalidatePath("/documents");
  redirect("/settings/users?deleted=1");
}

export async function updateUserAccess(formData: FormData) {
  const adminProfile = await requireProfile();
  if (adminProfile.role !== "admin") redirect("/dashboard");
  const id = String(formData.get("id") ?? "");
  const role = formData.get("role") === "admin" ? "admin" : "staff";
  const isActive = formData.get("is_active") === "true";
  if (!/^[0-9a-f-]{36}$/i.test(id)) redirect(`/settings/users?error=${encodeURIComponent("บัญชีไม่ถูกต้อง")}`);
  if (id === adminProfile.id && (!isActive || role !== "admin")) {
    redirect(`/settings/users?error=${encodeURIComponent("ไม่สามารถปิดใช้งานหรือลดสิทธิ์บัญชีที่กำลังเข้าสู่ระบบ")}`);
  }

  const supabase = await createClient();
  const { data: target, error: targetError } = await supabase
    .from("profiles")
    .select("role,is_active")
    .eq("id", id)
    .maybeSingle();
  if (targetError) throw new Error(`โหลดบัญชีไม่สำเร็จ: ${targetError.message}`);
  if (!target) redirect(`/settings/users?error=${encodeURIComponent("ไม่พบบัญชีนี้")}`);
  if (target.role === "admin" && target.is_active && (role !== "admin" || !isActive)) {
    const { count, error: countError } = await supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("role", "admin")
      .eq("is_active", true);
    if (countError) throw new Error(`ตรวจสอบผู้ดูแลระบบไม่สำเร็จ: ${countError.message}`);
    if ((count ?? 0) <= 1) redirect(`/settings/users?error=${encodeURIComponent("ต้องมีผู้ดูแลระบบที่เปิดใช้งานอย่างน้อยหนึ่งบัญชี")}`);
  }

  const { error } = await supabase.from("profiles").update({ role, is_active: isActive }).eq("id", id);
  if (error) throw new Error(`ปรับสิทธิ์บัญชีไม่สำเร็จ: ${error.message}`);
  revalidatePath("/settings/users");
  redirect("/settings/users?saved=1");
}
