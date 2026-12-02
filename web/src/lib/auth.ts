import { cache } from "react";
import { redirect } from "next/navigation";
import type { Profile } from "@/lib/types";
import { createClient } from "@/lib/supabase/server";

export const getProfile = cache(async function getProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return null;

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("id, email, name, role, is_active")
    .eq("id", user.id)
    .maybeSingle();

  if (error) throw new Error(`โหลดข้อมูลบัญชีไม่สำเร็จ: ${error.message}`);
  if (!profile || !profile.is_active) return null;
  return profile as Profile;
});

export async function requireProfile(): Promise<Profile> {
  const profile = await getProfile();
  if (!profile) redirect("/login");
  return profile;
}

export async function requireAdmin(): Promise<Profile> {
  const profile = await requireProfile();
  if (profile.role !== "admin") redirect("/dashboard");
  return profile;
}
