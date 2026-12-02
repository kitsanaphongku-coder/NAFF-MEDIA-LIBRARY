import Image from "next/image";
import Link from "next/link";
import type { Profile } from "@/lib/types";
import { AppNavigation, RouteTitle } from "@/components/app-navigation";
import { signOut } from "@/lib/actions/auth";

export function AppShell({ profile, children }: { profile: Profile; children: React.ReactNode }) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="brand" href="/dashboard">
          <Image className="brand-logo-sidebar" src="/naff-logo.png" alt="" width={96} height={96} priority />
          <span><strong>NAFF</strong><small>MEDIA LIBRARY</small></span>
        </Link>
        <div className="sidebar-label">เมนูหลัก</div>
        <AppNavigation role={profile.role} />
        <div className="sidebar-bottom"><span className="status-dot" />ระบบจัดเก็บสื่อภายใน</div>
      </aside>
      <div className="app-main">
        <header className="topbar">
          <RouteTitle />
          <div className="topbar-user">
            <span className="avatar">{profile.name.slice(0, 1)}</span>
            <span className="user-meta"><strong>{profile.name}</strong><small>{profile.role === "admin" ? "ผู้ดูแลระบบ" : "เจ้าหน้าที่"}</small></span>
            <form action={signOut}><button className="button button-quiet" type="submit">ออกจากระบบ</button></form>
          </div>
        </header>
        <AppNavigation role={profile.role} mobile />
        <main className="page-content">{children}</main>
        <footer className="footer">NAFF Media Library <span>จัดการสื่ออย่างเป็นระบบ</span></footer>
      </div>
    </div>
  );
}
