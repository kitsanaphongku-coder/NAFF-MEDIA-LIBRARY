import Link from "next/link";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const profile = await requireProfile();
  const supabase = await createClient();
  const [mediaCount, documentCount, categoryCount, userCount, mediaResult, documentResult, categoryResult] =
    await Promise.all([
      supabase.from("media_files").select("*", { count: "exact", head: true }).eq("status", "published"),
      supabase.from("documents").select("*", { count: "exact", head: true }).eq("status", "published"),
      supabase.from("categories").select("*", { count: "exact", head: true }),
      supabase.from("profiles").select("*", { count: "exact", head: true }).eq("is_active", true),
      supabase.from("media_files").select("id,title,original_name,created_at,category_id").eq("status", "published").order("created_at", { ascending: false }).limit(5),
      supabase.from("documents").select("id,title,original_name,created_at,category_id").eq("status", "published").order("created_at", { ascending: false }).limit(5),
      supabase.from("categories").select("id,name").order("name"),
    ]);

  for (const result of [mediaCount, documentCount, categoryCount, userCount, mediaResult, documentResult, categoryResult]) {
    if (result.error) throw new Error(`โหลดข้อมูลภาพรวมไม่สำเร็จ: ${result.error.message}`);
  }

  const categoryNames = new Map((categoryResult.data ?? []).map((category) => [category.id, category.name]));
  const stats = [
    { label: "ไฟล์สื่อทั้งหมด", value: mediaCount.count ?? 0, note: "ไฟล์ในคลังสื่อ" },
    { label: "เอกสารทั้งหมด", value: documentCount.count ?? 0, note: "ไฟล์ในคลังเอกสาร" },
    { label: "หมวดหมู่สื่อ", value: categoryCount.count ?? 0, note: "กลุ่มจัดเก็บสื่อ" },
    { label: "ผู้ใช้งานที่เปิดใช้", value: userCount.count ?? 0, note: "บัญชีที่ใช้งานได้" },
  ];

  return (
    <>
      <section className="page-heading heading-row">
        <div><p className="eyebrow">คลังสื่อและเอกสารประชาสัมพันธ์</p><h1>สวัสดี, {profile.name}</h1><p className="muted">ภาพรวมไฟล์สื่อ เอกสาร และกิจกรรมล่าสุดในระบบ NAFF Media Library</p></div>
        <div className="heading-actions"><Link className="button button-primary" href="/upload">＋ อัปโหลดไฟล์</Link><Link className="button button-secondary" href="/settings/categories">จัดการหมวดหมู่</Link></div>
      </section>
      <section className="stats-grid" aria-label="สถิติระบบ">
        {stats.map((stat) => <article className="stat-card" key={stat.label}><span className="stat-label">{stat.label}</span><strong>{stat.value.toLocaleString("th-TH")}</strong><span className="muted">{stat.note}</span></article>)}
      </section>
      <section className="dashboard-grid">
        <article className="panel">
          <div className="panel-heading"><div><h2>สื่อล่าสุด</h2><p>รายการสื่อที่เผยแพร่ล่าสุด</p></div><Link className="text-link" href="/media">ดูคลังสื่อ →</Link></div>
          <RecentList items={mediaResult.data ?? []} categoryNames={categoryNames} empty="ยังไม่มีไฟล์ในคลังสื่อ" />
        </article>
        <article className="panel">
          <div className="panel-heading"><div><h2>เอกสารล่าสุด</h2><p>เอกสารที่เผยแพร่ล่าสุด</p></div><Link className="text-link" href="/documents">ดูคลังเอกสาร →</Link></div>
          <RecentList items={documentResult.data ?? []} categoryNames={categoryNames} empty="ยังไม่มีเอกสารในคลัง" />
        </article>
      </section>
    </>
  );
}

type RecentItem = { id: string; title: string; original_name: string; created_at: string; category_id: number };

function RecentList({
  items,
  categoryNames,
  empty,
}: {
  items: RecentItem[];
  categoryNames: Map<number, string>;
  empty: string;
}) {
  if (!items.length) return <div className="empty-inline"><h3>{empty}</h3><p>เริ่มต้นด้วยการอัปโหลดไฟล์ชิ้นแรก</p><Link className="button button-secondary button-small" href="/upload">อัปโหลดไฟล์</Link></div>;
  return <ul className="recent-list">{items.map((item) => <li key={item.id}><div><strong>{item.title}</strong><small>{item.original_name} · {categoryNames.get(item.category_id) ?? "ไม่ระบุหมวดหมู่"}</small></div><time dateTime={item.created_at}>{new Date(item.created_at).toLocaleDateString("th-TH")}</time></li>)}</ul>;
}
