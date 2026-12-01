import Link from "next/link";
import type { Profile } from "@/lib/types";
import { signOut } from "@/lib/actions/auth";

const links = [
  { href: "/dashboard", icon: "▦", label: "ภาพรวม" },
  { href: "/media", icon: "▧", label: "คลังสื่อ" },
  { href: "/documents", icon: "▤", label: "คลังเอกสาร" },
  { href: "/upload", icon: "＋", label: "อัปโหลดไฟล์" },
];

export function AppShell({ profile, children }: { profile: Profile; children: React.ReactNode }) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="brand" href="/dashboard">
          <span className="brand-mark">N</span>
          <span><strong>NAFF</strong><small>MEDIA LIBRARY</small></span>
        </Link>
        <div className="sidebar-label">เมนูหลัก</div>
        <nav className="side-nav" aria-label="เมนูหลัก">
          {links.map((link) => (
            <Link className="nav-link" href={link.href} key={link.href}>
              <span className="nav-icon" aria-hidden="true">{link.icon}</span>{link.label}
            </Link>
          ))}
          {profile.role === "admin" && (
            <>
              <div className="sidebar-label sidebar-label-spaced">ตั้งค่าระบบ</div>
              <Link className="nav-link" href="/settings/categories"><span className="nav-icon">◇</span>หมวดหมู่</Link>
              <Link className="nav-link" href="/settings/users"><span className="nav-icon">♙</span>ผู้ใช้งาน</Link>
            </>
          )}
        </nav>
        <div className="sidebar-bottom"><span className="status-dot" />ระบบจัดเก็บสื่อภายใน</div>
      </aside>
      <div className="app-main">
        <header className="topbar">
          <span className="topbar-title">NAFF Media Library</span>
          <div className="topbar-user">
            <span className="avatar">{profile.name.slice(0, 1)}</span>
            <span className="user-meta"><strong>{profile.name}</strong><small>{profile.role === "admin" ? "ผู้ดูแลระบบ" : "เจ้าหน้าที่"}</small></span>
            <form action={signOut}><button className="button button-quiet" type="submit">ออกจากระบบ</button></form>
          </div>
        </header>
        <main className="page-content">{children}</main>
        <footer className="footer">NAFF Media Library <span>จัดการสื่ออย่างเป็นระบบ</span></footer>
      </div>
    </div>
  );
}
