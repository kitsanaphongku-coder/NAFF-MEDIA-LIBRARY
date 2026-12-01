import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { deleteCategory, saveCategory } from "@/lib/actions/library";
import { createClient } from "@/lib/supabase/server";
import type { Category } from "@/lib/types";

export default async function CategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ kind?: string; error?: string; saved?: string }>;
}) {
  await requireAdmin();
  const { kind, error, saved } = await searchParams;
  const documentMode = kind === "documents";
  const table = documentMode ? "document_categories" : "categories";
  const supabase = await createClient();
  const { data, error: queryError } = await supabase.from(table).select("*").order("name");
  if (queryError) throw new Error(`โหลดหมวดหมู่ไม่สำเร็จ: ${queryError.message}`);
  const categories = (data ?? []) as Category[];
  const heading = documentMode ? "หมวดหมู่เอกสาร" : "หมวดหมู่สื่อ";

  return (
    <>
      <section className="page-heading"><p className="eyebrow">LIBRARY SETTINGS</p><h1>จัดการ{heading}</h1><p className="muted">เพิ่ม แก้ไข และจัดระเบียบรายการในคลัง</p></section>
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {saved && <div className="alert alert-success" role="status">บันทึกเรียบร้อยแล้ว</div>}
      <div className="library-tabs">
        <Link className={`library-tab ${!documentMode ? "active" : ""}`} href="/settings/categories">หมวดหมู่สื่อ</Link>
        <Link className={`library-tab ${documentMode ? "active" : ""}`} href="/settings/categories?kind=documents">หมวดหมู่เอกสาร</Link>
      </div>
      <div className="dashboard-grid settings-grid">
        <section className="panel form-panel">
          <div className="panel-heading"><div><h2>เพิ่ม{documentMode ? "หมวดหมู่เอกสาร" : "หมวดหมู่สื่อ"}</h2><p>กำหนดชื่อและคำอธิบาย</p></div></div>
          <form action={saveCategory} className="form-stack">
            <input type="hidden" name="kind" value={documentMode ? "documents" : "media"} />
            <label>ชื่อหมวดหมู่<input name="name" maxLength={100} required /></label>
            <label>คำอธิบาย<textarea name="description" maxLength={255} rows={3} /></label>
            <button className="button button-primary" type="submit">เพิ่มหมวดหมู่</button>
          </form>
        </section>
        <section className="panel">
          <div className="panel-heading"><div><h2>หมวดหมู่ทั้งหมด</h2><p>{categories.length} หมวดหมู่</p></div></div>
          {!categories.length ? <p className="muted">ยังไม่มีหมวดหมู่</p> : (
            <div className="table-wrap"><table><thead><tr><th>ชื่อ</th><th>คำอธิบาย</th><th>จัดการ</th></tr></thead><tbody>
              {categories.map((category) => (
                <tr key={category.id}>
                  <td><strong>{category.name}</strong></td>
                  <td>{category.description || "—"}</td>
                  <td><div className="row-actions">
                    <details>
                      <summary className="text-link">แก้ไข</summary>
                      <form action={saveCategory} className="inline-edit form-stack">
                        <input type="hidden" name="kind" value={documentMode ? "documents" : "media"} />
                        <input type="hidden" name="id" value={category.id} />
                        <label>ชื่อ<input name="name" defaultValue={category.name} maxLength={100} required /></label>
                        <label>คำอธิบาย<input name="description" defaultValue={category.description ?? ""} maxLength={255} /></label>
                        <button className="button button-secondary button-small" type="submit">บันทึก</button>
                      </form>
                    </details>
                    <form action={deleteCategory}>
                      <input type="hidden" name="kind" value={documentMode ? "documents" : "media"} />
                      <input type="hidden" name="id" value={category.id} />
                      <button className="button button-quiet button-small" type="submit">ลบ</button>
                    </form>
                  </div></td>
                </tr>
              ))}
            </tbody></table></div>
          )}
        </section>
      </div>
    </>
  );
}
