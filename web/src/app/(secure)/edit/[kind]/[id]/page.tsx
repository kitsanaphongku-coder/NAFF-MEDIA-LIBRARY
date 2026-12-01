import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { updateLibraryFile } from "@/lib/actions/library";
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
      <section className="page-heading"><p className="eyebrow">EDIT LIBRARY FILE</p><h1>แก้ไขข้อมูลไฟล์</h1><p className="muted">ปรับชื่อ รายละเอียด หรือหมวดหมู่ของรายการ</p></section>
      <form action={updateLibraryFile} className="panel form-panel form-stack">
        <input type="hidden" name="kind" value={kind} />
        <input type="hidden" name="id" value={file.id} />
        <div className="form-grid">
          <label>ชื่อไฟล์<input name="title" defaultValue={file.title} maxLength={180} required /></label>
          <label>หมวดหมู่<select name="category_id" defaultValue={file.category_id} required>{categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}</select></label>
        </div>
        <label>รายละเอียด<textarea name="description" rows={4} defaultValue={file.description ?? ""} maxLength={5000} /></label>
        <p className="file-help">ไฟล์ต้นฉบับ: {file.original_name} · {(file.file_size / 1048576).toFixed(2)} MB</p>
        <div className="form-actions"><Link className="button button-quiet" href={`/${kind}`}>ยกเลิก</Link><button className="button button-primary" type="submit">บันทึกการแก้ไข</button></div>
      </form>
    </>
  );
}
