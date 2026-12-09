import { notFound, redirect } from "next/navigation";
import { EditLibraryFileForm } from "@/components/edit-library-file-form";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { Category, LibraryFile } from "@/lib/types";

export default async function EditFilePage({
  params,
}: {
  params: Promise<{ kind: string; id: string }>;
}) {
  const profile = await requireProfile();
  const { kind: rawKind, id } = await params;
  if (rawKind !== "media" && rawKind !== "documents") notFound();
  const kind = rawKind;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const table = kind === "media" ? "media_files" : "documents";
  const categoryTable = kind === "media" ? "categories" : "document_categories";
  const supabase = await createClient();
  const { data, error } = await supabase.from(table).select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(`โหลดข้อมูลไฟล์ไม่สำเร็จ: ${error.message}`);
  if (!data) notFound();
  const file = data as LibraryFile;
  if (profile.role !== "admin" && file.uploaded_by !== profile.id) redirect(`/${kind}`);
  const { data: categoriesData, error: categoriesError } = await supabase.from(categoryTable).select("id,name,description").order("name");
  if (categoriesError) throw new Error(`โหลดหมวดหมู่ไม่สำเร็จ: ${categoriesError.message}`);
  const categories = (categoriesData ?? []) as Category[];

  return (
    <>
      <section className="page-heading"><p className="eyebrow">EDIT LIBRARY FILE</p><h1>แก้ไขข้อมูลไฟล์</h1><p className="muted">ปรับชื่อ รายละเอียด หมวดหมู่ หรือเปลี่ยนไฟล์ต้นฉบับ</p></section>
      <EditLibraryFileForm
        kind={kind}
        file={file}
        categories={categories.map(({ id: categoryId, name }) => ({ id: categoryId, name }))}
      />
    </>
  );
}
