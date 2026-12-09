import Link from "next/link";
import { redirect } from "next/navigation";
import { changeFileStatus, deleteLibraryFile } from "@/lib/actions/library";
import { BatchDownload } from "@/components/batch-download";
import { ConfirmSubmitButton } from "@/components/confirm-submit-button";
import { FilePreview } from "@/components/file-preview";
import { createClient } from "@/lib/supabase/server";
import type { Category, LibraryFile, Profile } from "@/lib/types";

type LibraryKind = "media" | "documents";
const PAGE_SIZE = 10;

function validDate(value: string | undefined) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return "";
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
    ? value
    : "";
}

export async function LibraryPage({
  kind,
  profile,
  searchParams,
}: {
  kind: LibraryKind;
  profile: Profile;
  searchParams: Promise<{ q?: string; category?: string; status?: string; from?: string; to?: string; page?: string; saved?: string; deleted?: string; error?: string; warning?: string }>;
}) {
  const params = await searchParams;
  const status = params.status === "draft" ? "draft" : "published";
  const queryText = (params.q ?? "").trim().slice(0, 180);
  const requestedPage = Number(params.page);
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 && requestedPage <= Number.MAX_SAFE_INTEGER / PAGE_SIZE
    ? requestedPage
    : 1;
  const categoryId = Number(params.category);
  const validCategoryId = Number.isInteger(categoryId) && categoryId > 0 ? categoryId : null;
  const from = validDate(params.from);
  const to = validDate(params.to);
  const table = kind === "media" ? "media_files" : "documents";
  const categoryTable = kind === "media" ? "categories" : "document_categories";
  const title = kind === "media" ? "คลังสื่อ" : "คลังเอกสาร";
  const uploadLabel = kind === "media" ? "อัปโหลดสื่อ" : "อัปโหลดเอกสาร";
  const uploadHref = kind === "media" ? "/upload#media" : "/upload#documents";
  const supabase = await createClient();
  const pageHref = (targetPage: number) => {
    const search = new URLSearchParams();
    if (status === "draft") search.set("status", status);
    if (queryText) search.set("q", queryText);
    if (validCategoryId) search.set("category", String(validCategoryId));
    if (from) search.set("from", from);
    if (to) search.set("to", to);
    if (targetPage > 1) search.set("page", String(targetPage));
    const queryString = search.toString();
    return `/${kind}${queryString ? `?${queryString}` : ""}`;
  };

  let query = supabase.from(table).select("*", { count: "exact" })
    .eq("status", status)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  if (queryText) query = query.ilike("title", `%${queryText}%`);
  if (validCategoryId) query = query.eq("category_id", validCategoryId);
  if (from) query = query.gte("created_at", new Date(`${from}T00:00:00+07:00`).toISOString());
  if (to) {
    const nextDay = new Date(`${to}T00:00:00+07:00`);
    nextDay.setUTCDate(nextDay.getUTCDate() + 1);
    query = query.lt("created_at", nextDay.toISOString());
  }

  const [filesResult, categoriesResult, publishedCountResult, draftCountResult] = await Promise.all([
    query,
    supabase.from(categoryTable).select("id,name").order("name"),
    supabase.from(table).select("id", { count: "exact", head: true }).eq("status", "published"),
    supabase.from(table).select("id", { count: "exact", head: true }).eq("status", "draft"),
  ]);
  const failed = [filesResult, categoriesResult, publishedCountResult, draftCountResult].find((result) => result.error);
  if (failed?.error) throw new Error(`โหลด${title}ไม่สำเร็จ: ${failed.error.message}`);

  const files = (filesResult.data ?? []) as LibraryFile[];
  const categories = (categoriesResult.data ?? []) as Pick<Category, "id" | "name">[];
  const categoryNames = new Map(categories.map((category) => [category.id, category.name]));
  const resultCount = filesResult.count ?? 0;
  const pageCount = Math.ceil(resultCount / PAGE_SIZE);
  if (page > Math.max(1, pageCount)) redirect(pageHref(Math.max(1, pageCount)));
  const canManage = (file: LibraryFile) => profile.role === "admin" || file.uploaded_by === profile.id;
  const signedUrlResult = files.length > 0
    ? await supabase.storage.from("library").createSignedUrls(files.map((file) => file.stored_name), 300)
    : { data: [], error: null };
  if (signedUrlResult.error) throw new Error(`สร้างลิงก์ไฟล์ใน${title}ไม่สำเร็จ: ${signedUrlResult.error.message}`);

  const signedUrlByPath = new Map<string, string>();
  for (const signedFile of signedUrlResult.data) {
    if (signedFile.error || !signedFile.path || !signedFile.signedUrl) {
      throw new Error(`สร้างลิงก์ไฟล์ ${signedFile.path ?? ""} ไม่สำเร็จ: ${signedFile.error ?? "ไม่พบลิงก์"}`);
    }
    signedUrlByPath.set(signedFile.path, signedFile.signedUrl);
  }

  return (
    <>
      <section className="page-heading heading-row"><div><p className="eyebrow">{kind === "media" ? "MEDIA LIBRARY" : "DOCUMENT LIBRARY"}</p><h1>{title}</h1><p className="muted">ค้นหา ดูตัวอย่าง และจัดการไฟล์ในคลัง</p></div><Link className="button button-primary" href={uploadHref}>＋ {uploadLabel}</Link></section>
      {params.error && <div className="alert alert-error" role="alert">{params.error}</div>}
      {params.warning && <div className="alert alert-info" role="status">{params.warning}</div>}
      {params.deleted && <div className="alert alert-success" role="status">ลบไฟล์เรียบร้อยแล้ว</div>}
      {params.saved && <div className="alert alert-success" role="status">บันทึกเรียบร้อยแล้ว</div>}
      <div className="library-tabs">
        <Link className={`library-tab ${status === "published" ? "active" : ""}`} href={`/${kind}`}>เผยแพร่แล้ว <span>{publishedCountResult.count ?? 0}</span></Link>
        <Link className={`library-tab ${status === "draft" ? "active" : ""}`} href={`/${kind}?status=draft`}>แบบร่าง <span>{draftCountResult.count ?? 0}</span></Link>
      </div>
      <form className="filter-panel" method="get">
        {status === "draft" && <input type="hidden" name="status" value="draft" />}
        <label>ค้นหาชื่อ<input type="search" name="q" defaultValue={queryText} placeholder="ค้นหาชื่อไฟล์" /></label>
        <label>หมวดหมู่<select name="category" defaultValue={validCategoryId ?? ""}><option value="">ทุกหมวดหมู่</option>{categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}</select></label>
        <label>ตั้งแต่วันที่<input type="date" name="from" defaultValue={from} /></label>
        <label>ถึงวันที่<input type="date" name="to" defaultValue={to} /></label>
        <button className="button button-secondary" type="submit">ค้นหา</button>
      </form>
      <div className="batch-toolbar"><BatchDownload kind={kind} /><span className="file-help">ดาวน์โหลด ZIP ได้สูงสุด 10 ไฟล์ และขนาดรวมไม่เกิน 150 MB</span></div>
      {files.length === 0 ? (
        <div className="panel empty-state"><h2>{status === "draft" ? "ยังไม่มีไฟล์แบบร่าง" : "ไม่พบไฟล์ในคลัง"}</h2><p>{status === "draft" ? "ไฟล์ที่บันทึกเป็นแบบร่างจะแสดงที่นี่" : "ลองเปลี่ยนคำค้นหาหรือตัวกรอง หรืออัปโหลดไฟล์แรก"}</p><Link className="button button-secondary" href={uploadHref}>{uploadLabel}</Link></div>
      ) : (
        <section className="media-grid">
          {files.map((file) => {
            const signedUrl = signedUrlByPath.get(file.stored_name);
            if (!signedUrl) throw new Error(`ไม่พบลิงก์ไฟล์ ${file.original_name}`);
            return (
              <article className="media-card" key={file.id}>
                <label className="batch-select"><input className="batch-file-checkbox" type="checkbox" value={file.id} /><span>เลือกไฟล์</span></label>
                <FilePreview fileId={file.id} kind={kind} signedUrl={signedUrl} title={file.title} originalName={file.original_name} mimeType={file.mime_type} fileSize={file.file_size} />
                <div className="media-card-body">
                  <h2 title={file.title}>{file.title}</h2>
                  {status === "draft" && <span className="draft-badge">แบบร่าง</span>}
                  <span className="category-tag">{categoryNames.get(file.category_id) ?? "ไม่ระบุหมวดหมู่"}</span>
                  <p title={file.original_name}>{file.original_name}</p>
                  <div className="media-meta"><span>{(file.file_size / 1048576).toFixed(2)} MB</span><time dateTime={file.created_at}>{new Date(file.created_at).toLocaleDateString("th-TH", { timeZone: "Asia/Bangkok" })}</time></div>
                  <div className="media-actions">
                    <a className="button button-quiet button-small" href={`/api/library/${kind}/${file.id}/download`}>ดาวน์โหลด</a>
                    {canManage(file) && (
                      <>
                        <Link className="button button-quiet button-small" href={`/edit/${kind}/${file.id}`}>แก้ไข</Link>
                        <form action={changeFileStatus}><input type="hidden" name="kind" value={kind} /><input type="hidden" name="id" value={file.id} /><input type="hidden" name="status" value={status === "draft" ? "published" : "draft"} /><button className="button button-secondary button-small" type="submit">{status === "draft" ? "เผยแพร่" : "ทำเป็นร่าง"}</button></form>
                        <form action={deleteLibraryFile}>
                          <input type="hidden" name="kind" value={kind} />
                          <input type="hidden" name="id" value={file.id} />
                          <ConfirmSubmitButton
                            className="button button-quiet button-small"
                            message={`ยืนยันการลบไฟล์ “${file.title}” หรือไม่? เมื่อลบแล้วจะกู้คืนไม่ได้`}
                          >
                            ลบ
                          </ConfirmSubmitButton>
                        </form>
                      </>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}
      {pageCount > 1 && (
        <nav className="library-pagination" aria-label="เปลี่ยนหน้ารายการไฟล์">
          {page > 1 ? (
            <Link className="button button-secondary" href={pageHref(page - 1)}>ก่อนหน้า</Link>
          ) : (
            <span className="button button-secondary pagination-disabled" aria-disabled="true">ก่อนหน้า</span>
          )}
          <span>หน้า {page} / {pageCount}</span>
          {page < pageCount ? (
            <Link className="button button-secondary" href={pageHref(page + 1)}>ถัดไป</Link>
          ) : (
            <span className="button button-secondary pagination-disabled" aria-disabled="true">ถัดไป</span>
          )}
        </nav>
      )}
      <p className="muted results-note">
        แสดง {resultCount === 0 ? 0 : (page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, resultCount)} จาก {resultCount} ไฟล์
      </p>
    </>
  );
}
