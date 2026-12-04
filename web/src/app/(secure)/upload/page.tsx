import { UploadTabs } from "@/components/upload-tabs";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { Category } from "@/lib/types";

export default async function UploadPage() {
  await requireProfile();
  const supabase = await createClient();
  const [mediaResult, documentResult] = await Promise.all([
    supabase.from("categories").select("*").order("name"),
    supabase.from("document_categories").select("*").order("name"),
  ]);
  if (mediaResult.error || documentResult.error) {
    throw new Error(`โหลดหมวดหมู่ไม่สำเร็จ: ${mediaResult.error?.message ?? documentResult.error?.message}`);
  }
  const mediaCategories = (mediaResult.data ?? []) as Category[];
  const documentCategories = (documentResult.data ?? []) as Category[];

  return (
    <>
      <section className="page-heading"><p className="eyebrow">ADD TO LIBRARY</p><h1>อัปโหลดไฟล์</h1><p className="muted">เพิ่มสื่อหรือเอกสารเข้าสู่คลัง NAFF</p></section>
      <UploadTabs mediaCategories={mediaCategories} documentCategories={documentCategories} />
    </>
  );
}
