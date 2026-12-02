import Image from "next/image";
import Link from "next/link";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { Category, LibraryFile } from "@/lib/types";

type DashboardMedia = Pick<
  LibraryFile,
  "id" | "title" | "original_name" | "mime_type" | "stored_name" | "created_at" | "category_id" | "uploaded_by"
> & { signedUrl: string };

type DashboardDocument = {
  id: string;
  title: string;
  original_name: string;
  extension: string;
  stored_name: string;
  created_at: string;
  category_id: number;
  uploaded_by: string | null;
  signedUrl: string;
};

function formattedDate(value: string) {
  return new Date(value).toLocaleDateString("th-TH", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Asia/Bangkok",
  });
}

function StatIcon({ kind }: { kind: "media" | "document" | "category" | "users" | "uploads" }) {
  if (kind === "media" || kind === "document") {
    return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z" /><path d="M14 2v4a2 2 0 0 0 2 2h4M10 9H8M16 13H8M16 17H8" /></svg>;
  }
  if (kind === "category") {
    return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9l-.8-1.2A2 2 0 0 0 9.9 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2z" /></svg>;
  }
  if (kind === "users") {
    return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></svg>;
  }
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12" /></svg>;
}

function DocumentBadge({ extension }: { extension: string }) {
  const normalized = extension.toLowerCase();
  const label = normalized.startsWith("doc") ? "WORD"
    : normalized.startsWith("xls") ? "EXCEL"
      : normalized.startsWith("ppt") ? "PPT"
        : normalized === "txt" || normalized === "csv" ? "TEXT"
          : normalized === "pdf" ? "PDF" : "FILE";
  return <span className={`file-type file-type-document file-type-${normalized}`}>{label}</span>;
}

export default async function DashboardPage() {
  const profile = await requireProfile();
  const supabase = await createClient();
  const [
    mediaCount,
    documentCount,
    categoryCount,
    userCount,
    mediaResult,
    documentResult,
    categoryResult,
    documentCategoryResult,
    ownCounts,
  ] = await Promise.all([
    supabase.from("media_files").select("*", { count: "exact", head: true }).eq("status", "published"),
    supabase.from("documents").select("*", { count: "exact", head: true }).eq("status", "published"),
    supabase.from("categories").select("*", { count: "exact", head: true }),
    supabase.from("profiles").select("*", { count: "exact", head: true }).eq("is_active", true),
    supabase.from("media_files")
      .select("id,title,original_name,mime_type,stored_name,created_at,category_id,uploaded_by")
      .eq("status", "published").order("created_at", { ascending: false }).limit(5),
    supabase.from("documents")
      .select("id,title,original_name,extension,stored_name,created_at,category_id,uploaded_by")
      .eq("status", "published").order("created_at", { ascending: false }).limit(5),
    supabase.from("categories").select("id,name").order("name"),
    supabase.from("document_categories").select("id,name").order("name"),
    profile.role === "admin" ? Promise.resolve(null) : Promise.all([
      supabase.from("media_files").select("*", { count: "exact", head: true }).eq("uploaded_by", profile.id),
      supabase.from("documents").select("*", { count: "exact", head: true }).eq("uploaded_by", profile.id),
    ]),
  ]);

  for (const result of [mediaCount, documentCount, categoryCount, userCount, mediaResult, documentResult, categoryResult, documentCategoryResult]) {
    if (result.error) throw new Error(`โหลดข้อมูลภาพรวมไม่สำเร็จ: ${result.error.message}`);
  }

  const mediaItems = (mediaResult.data ?? []) as Omit<DashboardMedia, "signedUrl">[];
  const documentItems = (documentResult.data ?? []) as Omit<DashboardDocument, "signedUrl">[];
  const categories = (categoryResult.data ?? []) as Pick<Category, "id" | "name">[];
  const documentCategories = (documentCategoryResult.data ?? []) as Pick<Category, "id" | "name">[];
  if (ownCounts?.some((result) => result.error)) {
    const failed = ownCounts.find((result) => result.error);
    throw new Error(`โหลดจำนวนไฟล์ที่อัปโหลดไม่สำเร็จ: ${failed?.error?.message}`);
  }

  const uploaderIds = [...new Set([...mediaItems, ...documentItems].map((item) => item.uploaded_by).filter((id): id is string => Boolean(id)))];
  const storagePaths = [...mediaItems, ...documentItems].map((item) => item.stored_name);
  const uploaderQuery = uploaderIds.length > 0
    ? supabase.from("profiles").select("id,name").in("id", uploaderIds)
    : Promise.resolve({ data: [], error: null });
  const signedUrlQuery = storagePaths.length > 0
    ? supabase.storage.from("library").createSignedUrls(storagePaths, 300)
    : Promise.resolve({ data: [], error: null });
  const [categoryStats, uploaderResult, signedUrlResult] = await Promise.all([
    Promise.all(categories.map(async (category) => {
      const result = await supabase.from("media_files")
        .select("id", { count: "exact", head: true })
        .eq("status", "published")
        .eq("category_id", category.id);
      if (result.error) throw new Error(`โหลดจำนวนสื่อในหมวด ${category.name} ไม่สำเร็จ: ${result.error.message}`);
      return { ...category, count: result.count ?? 0 };
    })),
    uploaderQuery,
    signedUrlQuery,
  ]);

  if (uploaderResult.error) throw new Error(`โหลดชื่อผู้เพิ่มไฟล์ไม่สำเร็จ: ${uploaderResult.error.message}`);
  if (signedUrlResult.error) throw new Error(`สร้างลิงก์ไฟล์ล่าสุดไม่สำเร็จ: ${signedUrlResult.error.message}`);

  const mediaCategoryNames = new Map(categories.map((category) => [category.id, category.name]));
  const documentCategoryNames = new Map(documentCategories.map((category) => [category.id, category.name]));
  const uploaderNames = new Map((uploaderResult.data ?? []).map((uploader) => [uploader.id, uploader.name]));
  const signedUrlByPath = new Map<string, string>();
  for (const signedFile of signedUrlResult.data ?? []) {
    if (signedFile.error || !signedFile.path || !signedFile.signedUrl) {
      throw new Error(`สร้างลิงก์ไฟล์ ${signedFile.path ?? ""} ไม่สำเร็จ: ${signedFile.error ?? "ไม่พบลิงก์"}`);
    }
    signedUrlByPath.set(signedFile.path, signedFile.signedUrl);
  }
  const recentMedia = mediaItems.map((item) => {
    const signedUrl = signedUrlByPath.get(item.stored_name);
    if (!signedUrl) throw new Error(`ไม่พบลิงก์สื่อ ${item.title}`);
    return { ...item, signedUrl };
  });
  const recentDocuments = documentItems.map((item) => {
    const signedUrl = signedUrlByPath.get(item.stored_name);
    if (!signedUrl) throw new Error(`ไม่พบลิงก์เอกสาร ${item.title}`);
    return { ...item, signedUrl };
  });
  const topCategories = categoryStats
    .sort((left, right) => right.count - left.count || left.name.localeCompare(right.name, "th"))
    .slice(0, 5);
  const topCategoryCount = topCategories[0]?.count ?? 0;
  const stats = [
    { kind: "media" as const, label: "ไฟล์สื่อทั้งหมด", value: mediaCount.count ?? 0, note: "ไฟล์ในคลังสื่อ", color: "stat-blue" },
    { kind: "document" as const, label: "เอกสารทั้งหมด", value: documentCount.count ?? 0, note: "ไฟล์ในคลังเอกสาร", color: "stat-orange" },
    { kind: "category" as const, label: "หมวดหมู่", value: categoryCount.count ?? 0, note: "กลุ่มจัดเก็บสื่อ", color: "stat-violet" },
    profile.role === "admin"
      ? { kind: "users" as const, label: "ผู้ใช้งานที่เปิดใช้", value: userCount.count ?? 0, note: "บัญชีที่ใช้งานได้", color: "stat-green" }
      : {
          kind: "uploads" as const,
          label: "ไฟล์ที่ฉันอัปโหลด",
          value: (ownCounts?.[0].count ?? 0) + (ownCounts?.[1].count ?? 0),
          note: `สื่อ ${ownCounts?.[0].count ?? 0} · เอกสาร ${ownCounts?.[1].count ?? 0}`,
          color: "stat-green",
        },
  ];

  return (
    <div className="dashboard-page">
      <section className="welcome-row">
        <div>
          <p className="eyebrow">คลังสื่อและเอกสารประชาสัมพันธ์</p>
          <h1>สวัสดี, {profile.name}</h1>
          <p className="muted">ภาพรวมไฟล์สื่อ เอกสาร และกิจกรรมล่าสุดในระบบ NAFF Media Library</p>
        </div>
        <div className="dashboard-heading-actions">
          <Link className="button button-primary" href="/upload#media"><span aria-hidden="true">＋</span> อัปโหลดสื่อ</Link>
          <Link className="button button-secondary" href="/upload#documents"><span aria-hidden="true">⬆</span> อัปโหลดเอกสาร</Link>
        </div>
      </section>

      <section className="stats-grid" aria-label="สถิติระบบ">
        {stats.map((stat) => (
          <article className="stat-card" key={stat.label}>
            <span className={`stat-icon ${stat.color}`}><StatIcon kind={stat.kind} /></span>
            <div className="stat-content">
              <span className="stat-label">{stat.label}</span>
              <strong>{stat.value.toLocaleString("th-TH")}</strong>
              <small>{stat.note}</small>
            </div>
          </article>
        ))}
      </section>

      <section className="dashboard-grid">
        <div className="dashboard-primary-column">
          <article className="panel latest-panel">
            <div className="panel-heading">
              <div><h2>เอกสารล่าสุด</h2><p>ไฟล์เอกสารที่เพิ่งเพิ่มเข้าสู่ระบบ</p></div>
              <Link className="text-link" href="/documents">ดูคลังเอกสาร <span aria-hidden="true">→</span></Link>
            </div>
            {recentDocuments.length === 0 ? (
              <div className="empty-state">
                <span aria-hidden="true">📄</span>
                <h3>ยังไม่มีเอกสารในคลัง</h3>
                <p>เริ่มต้นด้วยการอัปโหลดไฟล์เอกสารฉบับแรก</p>
                <Link className="button button-secondary" href="/upload#documents">อัปโหลดเอกสาร</Link>
              </div>
            ) : (
              <div className="recent-list">
                {recentDocuments.map((item) => (
                  <a className="recent-item" href={item.signedUrl} key={item.id} target="_blank" rel="noreferrer">
                    <DocumentBadge extension={item.extension} />
                    <span className="recent-info">
                      <strong>{item.title}</strong>
                      <small>{documentCategoryNames.get(item.category_id) ?? "ไม่ระบุหมวดหมู่"} · {item.original_name} · โดย {item.uploaded_by ? uploaderNames.get(item.uploaded_by) ?? "ไม่ระบุ" : "ไม่ระบุ"}</small>
                    </span>
                    <time dateTime={item.created_at}>{formattedDate(item.created_at)}</time>
                  </a>
                ))}
              </div>
            )}
          </article>

          <article className="panel latest-panel">
            <div className="panel-heading">
              <div><h2>สื่อล่าสุด</h2><p>รูปภาพและวิดีโอที่เพิ่มเข้าสู่คลังสื่อล่าสุด</p></div>
              <Link className="text-link" href="/media">ดูคลังสื่อ <span aria-hidden="true">→</span></Link>
            </div>
            {recentMedia.length === 0 ? (
              <div className="empty-state">
                <span aria-hidden="true">▧</span>
                <h3>ยังไม่มีไฟล์ในคลังสื่อ</h3>
                <p>เริ่มต้นด้วยการอัปโหลดสื่อชิ้นแรก</p>
                <Link className="button button-secondary" href="/upload#media">อัปโหลดสื่อ</Link>
              </div>
            ) : (
              <div className="recent-list">
                {recentMedia.map((item) => (
                  <a className="recent-item" href={item.signedUrl} key={item.id} target="_blank" rel="noreferrer">
                    {item.mime_type.startsWith("image/") ? (
                      <span className="file-type file-type-image">
                        <Image src={item.signedUrl} alt="" width={74} height={78} unoptimized />
                      </span>
                    ) : item.mime_type.startsWith("video/") ? (
                      <span className="file-type file-type-video">MP4</span>
                    ) : (
                      <span className="file-type file-type-document">FILE</span>
                    )}
                    <span className="recent-info">
                      <strong>{item.title}</strong>
                      <small>{mediaCategoryNames.get(item.category_id) ?? "ไม่ระบุหมวดหมู่"} · โดย {item.uploaded_by ? uploaderNames.get(item.uploaded_by) ?? "ไม่ระบุ" : "ไม่ระบุ"}</small>
                    </span>
                    <time dateTime={item.created_at}>{formattedDate(item.created_at)}</time>
                  </a>
                ))}
              </div>
            )}
          </article>
        </div>

        <aside className="panel category-panel">
          <div className="panel-heading">
            <div><h2>หมวดหมู่ยอดนิยม</h2><p>จำนวนสื่อในแต่ละหมวด</p></div>
          </div>
          {topCategories.length > 0 ? (
            <div className="category-list">
              {topCategories.map((category, index) => {
                const percentage = topCategoryCount > 0 ? Math.round(category.count / topCategoryCount * 100) : 0;
                return (
                  <div className="category-stat" key={category.id}>
                    <span className="category-number">{String(index + 1).padStart(2, "0")}</span>
                    <div className="category-detail">
                      <span className="category-name">{category.name}</span>
                      <span className="category-progress" role="progressbar" aria-label={`สัดส่วนไฟล์ในหมวด ${category.name}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percentage}>
                        <span style={{ width: `${percentage}%` }} />
                      </span>
                    </div>
                    <strong>{category.count.toLocaleString("th-TH")}</strong>
                  </div>
                );
              })}
            </div>
          ) : <p className="muted">ยังไม่มีหมวดหมู่</p>}
        </aside>
      </section>
    </div>
  );
}
