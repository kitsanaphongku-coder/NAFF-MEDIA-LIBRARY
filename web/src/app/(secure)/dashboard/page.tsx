import Image from "next/image";
import Link from "next/link";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { Category, LibraryFile } from "@/lib/types";

// Supabase rounds org usage; the other-project baseline is estimated, this project's files are recalculated.
const STORAGE_QUOTA_BYTES = 1_000_000_000;
const ORGANIZATION_USAGE_BASELINE_BYTES = 10_000_000;
const PROJECT_USAGE_BASELINE_BYTES = 640_686;
const OTHER_PROJECTS_USAGE_ESTIMATE_BYTES = Math.max(
  0,
  ORGANIZATION_USAGE_BASELINE_BYTES - PROJECT_USAGE_BASELINE_BYTES,
);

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

function validMonth(value: string | undefined) {
  if (!value || !/^\d{4}-\d{2}$/.test(value)) return "";
  const month = Number(value.slice(5, 7));
  return month >= 1 && month <= 12 ? value : "";
}

function shiftMonth(value: string, offset: number) {
  const [year, month] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1 + offset, 1));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

function currentBangkokMonth() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    timeZone: "Asia/Bangkok",
  }).formatToParts(new Date());
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  if (!year || !month) throw new Error("อ่านเดือนปัจจุบันไม่สำเร็จ");
  return `${year}-${month}`;
}

function monthLabel(value: string) {
  return new Date(`${value}-01T00:00:00+07:00`).toLocaleDateString("th-TH", {
    month: "short",
    year: "2-digit",
    timeZone: "Asia/Bangkok",
  });
}

function activityDateLabel(value: string) {
  return new Date(`${value}T00:00:00+07:00`).toLocaleDateString("th-TH", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Bangkok",
  });
}

function formatStorageGb(bytes: number) {
  return `${(bytes / STORAGE_QUOTA_BYTES).toFixed(3)} GB`;
}

async function sumFileSizes(
  supabase: Awaited<ReturnType<typeof createClient>>,
  table: "media_files" | "documents",
) {
  const pageSize = 1000;
  let total = 0;

  for (let offset = 0; ; offset += pageSize) {
    const result = table === "media_files"
      ? await supabase.from("media_files").select("id,file_size").order("id").range(offset, offset + pageSize - 1)
      : await supabase.from("documents").select("id,file_size").order("id").range(offset, offset + pageSize - 1);
    if (result.error) {
      const label = table === "media_files" ? "สื่อ" : "เอกสาร";
      throw new Error(`โหลดขนาดไฟล์${label}ไม่สำเร็จ: ${result.error.message}`);
    }

    const files = result.data ?? [];
    total += files.reduce((sum, file) => sum + file.file_size, 0);
    if (files.length < pageSize) return total;
  }
}

function bangkokDateKey(value: string) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "Asia/Bangkok",
  }).formatToParts(new Date(value));
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;
  if (!year || !month || !day) throw new Error("อ่านวันที่อัปโหลดไม่สำเร็จ");
  return `${year}-${month}-${day}`;
}

async function getPublishedUploadDates(
  supabase: Awaited<ReturnType<typeof createClient>>,
  table: "media_files" | "documents",
  start: string,
  end: string,
) {
  const pageSize = 1000;
  const dates: string[] = [];

  for (let offset = 0; ; offset += pageSize) {
    const result = table === "media_files"
      ? await supabase.from("media_files").select("id,created_at").eq("status", "published")
        .gte("created_at", start).lt("created_at", end).order("created_at").order("id")
        .range(offset, offset + pageSize - 1)
      : await supabase.from("documents").select("id,created_at").eq("status", "published")
        .gte("created_at", start).lt("created_at", end).order("created_at").order("id")
        .range(offset, offset + pageSize - 1);
    if (result.error) {
      const label = table === "media_files" ? "สื่อ" : "เอกสาร";
      throw new Error(`โหลดวันที่อัปโหลด${label}ไม่สำเร็จ: ${result.error.message}`);
    }

    const rows = result.data ?? [];
    dates.push(...rows.map((row) => row.created_at));
    if (rows.length < pageSize) return dates;
  }
}

async function getDailyUploadActivity(
  supabase: Awaited<ReturnType<typeof createClient>>,
  month: string,
) {
  const start = new Date(`${month}-01T00:00:00+07:00`).toISOString();
  const end = new Date(`${shiftMonth(month, 1)}-01T00:00:00+07:00`).toISOString();
  const [mediaDates, documentDates] = await Promise.all([
    getPublishedUploadDates(supabase, "media_files", start, end),
    getPublishedUploadDates(supabase, "documents", start, end),
  ]);
  const [year, monthNumber] = month.split("-").map(Number);
  const daysInMonth = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  const activity = Array.from({ length: daysInMonth }, (_, index) => {
    const day = String(index + 1).padStart(2, "0");
    return { month: `${month}-${day}`, label: String(index + 1), media: 0, documents: 0 };
  });
  const indexByDate = new Map(activity.map((item, index) => [item.month, index]));

  for (const date of mediaDates) {
    const index = indexByDate.get(bangkokDateKey(date));
    if (index !== undefined) activity[index].media += 1;
  }
  for (const date of documentDates) {
    const index = indexByDate.get(bangkokDateKey(date));
    if (index !== undefined) activity[index].documents += 1;
  }

  return activity;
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

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string }>;
}) {
  const params = await searchParams;
  const profile = await requireProfile();
  const supabase = await createClient();
  const currentMonth = currentBangkokMonth();
  const defaultFrom = shiftMonth(currentMonth, -5);
  let fromMonth = validMonth(params.from) || defaultFrom;
  let toMonth = validMonth(params.to) || currentMonth;
  let activityFilterError = "";
  if (
    (params.from && !validMonth(params.from)) ||
    (params.to && !validMonth(params.to)) ||
    fromMonth > toMonth ||
    (Number(toMonth.slice(0, 4)) - Number(fromMonth.slice(0, 4))) * 12 +
      Number(toMonth.slice(5, 7)) - Number(fromMonth.slice(5, 7)) >= 12
  ) {
    activityFilterError = "เลือกช่วงเวลาไม่ถูกต้อง โดยเลือกได้สูงสุด 12 เดือน";
    fromMonth = defaultFrom;
    toMonth = currentMonth;
  }
  const activityMonths: string[] = [];
  for (let month = fromMonth; month <= toMonth; month = shiftMonth(month, 1)) {
    activityMonths.push(month);
  }
  const isDailyActivity = fromMonth === toMonth;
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
    storageBytes,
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
    Promise.all([
      sumFileSizes(supabase, "media_files"),
      sumFileSizes(supabase, "documents"),
    ]).then(([mediaBytes, documentBytes]) => mediaBytes + documentBytes),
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
  const uploaderQuery = (async () => {
    if (uploaderIds.length === 0) return { data: [], error: null };
    const result = await supabase.rpc("get_published_uploader_names", { p_uploader_ids: uploaderIds });
    if (result.error?.code === "PGRST202") {
      return supabase.from("profiles").select("id,name").in("id", uploaderIds);
    }
    return result;
  })();
  const signedUrlQuery = storagePaths.length > 0
    ? supabase.storage.from("library").createSignedUrls(storagePaths, 300)
    : Promise.resolve({ data: [], error: null });
  const uploadActivityQuery = isDailyActivity
    ? getDailyUploadActivity(supabase, fromMonth)
    : Promise.all(activityMonths.map(async (month) => {
      const start = new Date(`${month}-01T00:00:00+07:00`).toISOString();
      const nextMonth = shiftMonth(month, 1);
      const end = new Date(`${nextMonth}-01T00:00:00+07:00`).toISOString();
      const [media, documents] = await Promise.all([
        supabase.from("media_files").select("id", { count: "exact", head: true })
          .eq("status", "published").gte("created_at", start).lt("created_at", end),
        supabase.from("documents").select("id", { count: "exact", head: true })
          .eq("status", "published").gte("created_at", start).lt("created_at", end),
      ]);
      if (media.error) throw new Error(`โหลดจำนวนสื่อของเดือน ${month} ไม่สำเร็จ: ${media.error.message}`);
      if (documents.error) throw new Error(`โหลดจำนวนเอกสารของเดือน ${month} ไม่สำเร็จ: ${documents.error.message}`);
      return {
        month,
        label: monthLabel(month),
        media: media.count ?? 0,
        documents: documents.count ?? 0,
      };
    }));
  const [categoryStats, uploaderResult, signedUrlResult, uploadActivity] = await Promise.all([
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
    uploadActivityQuery,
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
  const maxMonthlyUploads = Math.max(1, ...uploadActivity.flatMap((item) => [item.media, item.documents]));
  const dailyUploadDays = uploadActivity.filter((item) => item.media + item.documents > 0);
  const dailyUploadTotals = dailyUploadDays.reduce(
    (totals, item) => ({
      media: totals.media + item.media,
      documents: totals.documents + item.documents,
    }),
    { media: 0, documents: 0 },
  );
  const mediaCategoryCount = categoryCount.count ?? 0;
  const documentCategoryCount = documentCategories.length;
  const organizationStorageUsedBytes = OTHER_PROJECTS_USAGE_ESTIMATE_BYTES + storageBytes;
  const organizationStorageRemainingBytes = Math.max(0, STORAGE_QUOTA_BYTES - organizationStorageUsedBytes);
  const stats = [
    { kind: "media" as const, label: "ไฟล์สื่อทั้งหมด", value: mediaCount.count ?? 0, note: "ไฟล์ในคลังสื่อ", color: "stat-blue" },
    { kind: "document" as const, label: "เอกสารทั้งหมด", value: documentCount.count ?? 0, note: "ไฟล์ในคลังเอกสาร", color: "stat-orange" },
    {
      kind: "category" as const,
      label: "หมวดหมู่ทั้งหมด",
      value: mediaCategoryCount + documentCategoryCount,
      note: `สื่อ ${mediaCategoryCount} · เอกสาร ${documentCategoryCount}`,
      color: "stat-violet",
    },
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

      <section className="panel storage-usage-panel" aria-label="พื้นที่จัดเก็บ">
        <h2 className="storage-usage-title">พื้นที่จัดเก็บ</h2>
        <p className="storage-usage-summary">
          <span>ใช้ไปแล้ว</span>
          <strong>{formatStorageGb(organizationStorageUsedBytes)}</strong>
          <span className="storage-usage-divider" aria-hidden="true">/</span>
          <span>เหลือ</span>
          <strong>{formatStorageGb(organizationStorageRemainingBytes)}</strong>
        </p>
      </section>

      <section className="panel activity-panel" aria-labelledby="activity-heading">
        <div className="panel-heading activity-heading">
          <div>
            <h2 id="activity-heading">{isDailyActivity ? "การอัปโหลดรายวัน" : "การอัปโหลดรายเดือน"}</h2>
            <p>{isDailyActivity ? `วันที่และจำนวนไฟล์ที่เผยแพร่ในเดือน ${monthLabel(fromMonth)}` : "จำนวนไฟล์ที่เผยแพร่ แยกตามประเภท"}</p>
          </div>
          {!isDailyActivity && (
            <div className="activity-legend" aria-label="คำอธิบายกราฟ">
              <span><i className="activity-legend-media" />สื่อ</span>
              <span><i className="activity-legend-documents" />เอกสาร</span>
            </div>
          )}
        </div>
        {activityFilterError && <p className="alert alert-error" role="alert">{activityFilterError}</p>}
        <form className="activity-filters" method="get">
          <label>จากเดือน<input type="month" name="from" defaultValue={fromMonth} required /></label>
          <label>ถึงเดือน<input type="month" name="to" defaultValue={toMonth} required /></label>
          <button className="button button-secondary" type="submit">แสดงผล</button>
          <Link className="text-link" href="/dashboard">6 เดือนล่าสุด</Link>
        </form>
        {isDailyActivity ? (
          <div className="activity-daily-table-wrap">
            <table className="activity-daily-table">
              <thead>
                <tr><th scope="col">วันที่</th><th scope="col">สื่อ</th><th scope="col">เอกสาร</th><th scope="col">รวม</th></tr>
              </thead>
              <tbody>
                {dailyUploadDays.length > 0 ? dailyUploadDays.map((item) => (
                  <tr key={item.month}>
                    <th scope="row">{activityDateLabel(item.month)}</th>
                    <td>{item.media.toLocaleString("th-TH")}</td>
                    <td>{item.documents.toLocaleString("th-TH")}</td>
                    <td>{(item.media + item.documents).toLocaleString("th-TH")}</td>
                  </tr>
                )) : (
                  <tr><td className="activity-daily-empty" colSpan={4}>ไม่มีไฟล์เผยแพร่ในเดือนนี้</td></tr>
                )}
              </tbody>
              {dailyUploadDays.length > 0 && (
                <tfoot>
                  <tr>
                    <th scope="row">รวม</th>
                    <td>{dailyUploadTotals.media.toLocaleString("th-TH")}</td>
                    <td>{dailyUploadTotals.documents.toLocaleString("th-TH")}</td>
                    <td>{(dailyUploadTotals.media + dailyUploadTotals.documents).toLocaleString("th-TH")}</td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        ) : (
          <div className="activity-chart-scroll">
            <div className="activity-chart" role="img" aria-label="กราฟจำนวนไฟล์สื่อและเอกสารที่เผยแพร่ในแต่ละเดือน">
              {uploadActivity.map((item) => (
                <div className="activity-month" key={item.month} aria-label={`${item.label}: สื่อ ${item.media} ไฟล์, เอกสาร ${item.documents} ไฟล์`}>
                  <span className="activity-month-total">{(item.media + item.documents).toLocaleString("th-TH")}</span>
                  <div className="activity-bars" aria-hidden="true">
                    <span className="activity-bar activity-bar-media" style={{ height: `${item.media ? Math.max(4, item.media / maxMonthlyUploads * 100) : 0}%` }} />
                    <span className="activity-bar activity-bar-documents" style={{ height: `${item.documents ? Math.max(4, item.documents / maxMonthlyUploads * 100) : 0}%` }} />
                  </div>
                  <span className="activity-month-label">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        )}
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
                      <small>{documentCategoryNames.get(item.category_id) ?? "ไม่ระบุหมวดหมู่"} · {item.original_name}</small>
                      <span className="recent-uploader"><span aria-hidden="true">♙</span> อัปโหลดโดย <strong>{item.uploaded_by ? uploaderNames.get(item.uploaded_by) ?? "ไม่ระบุชื่อ" : "ไม่ระบุชื่อ"}</strong></span>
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
                      <small>{mediaCategoryNames.get(item.category_id) ?? "ไม่ระบุหมวดหมู่"}</small>
                      <span className="recent-uploader"><span aria-hidden="true">♙</span> อัปโหลดโดย <strong>{item.uploaded_by ? uploaderNames.get(item.uploaded_by) ?? "ไม่ระบุชื่อ" : "ไม่ระบุชื่อ"}</strong></span>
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
