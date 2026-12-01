import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";

export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) {
    throw new Error("ตั้งค่า NEXT_PUBLIC_SUPABASE_URL และ SUPABASE_SERVICE_ROLE_KEY ฝั่งเซิร์ฟเวอร์ก่อนใช้งาน");
  }
  return createSupabaseClient<Database, "public">(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
