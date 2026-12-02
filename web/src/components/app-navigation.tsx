"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { AppRole } from "@/lib/types";

type NavigationItem = { href: string; icon: string; label: string };

const mainLinks: NavigationItem[] = [
  { href: "/dashboard", icon: "▦", label: "ภาพรวม" },
  { href: "/media", icon: "▧", label: "คลังสื่อ" },
  { href: "/documents", icon: "▤", label: "คลังเอกสาร" },
  { href: "/upload", icon: "＋", label: "อัปโหลดไฟล์" },
];

const adminLinks: NavigationItem[] = [
  { href: "/settings/categories", icon: "◇", label: "หมวดหมู่" },
  { href: "/settings/users", icon: "♙", label: "ผู้ใช้งาน" },
];

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavigationLinks({
  items,
  pathname,
  onNavigate,
}: {
  items: NavigationItem[];
  pathname: string;
  onNavigate?: () => void;
}) {
  return items.map((link) => {
    const active = isActive(pathname, link.href);
    return (
      <Link
        className={`nav-link${active ? " active" : ""}`}
        href={link.href}
        key={link.href}
        aria-current={active ? "page" : undefined}
        onClick={onNavigate}
      >
        <span className="nav-icon" aria-hidden="true">{link.icon}</span>{link.label}
      </Link>
    );
  });
}

export function AppNavigation({ role, mobile = false }: { role: AppRole; mobile?: boolean }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (mobile) {
    return (
      <div className="mobile-menu">
        <button
          className="mobile-menu-toggle"
          type="button"
          aria-expanded={mobileOpen}
          aria-controls="mobile-primary-navigation"
          aria-label={mobileOpen ? "ปิดเมนู" : "เปิดเมนู"}
          onClick={() => setMobileOpen((open) => !open)}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            {mobileOpen ? <path d="m6 6 12 12M18 6 6 18" /> : <path d="M4 6h16M4 12h16M4 18h16" />}
          </svg>
          <span>เมนู</span>
          <span className="mobile-menu-state" aria-hidden="true">{mobileOpen ? "ปิด" : "เปิด"}</span>
        </button>
        <nav
          id="mobile-primary-navigation"
          className="mobile-nav"
          aria-label="เมนูหลัก"
          hidden={!mobileOpen}
        >
          <NavigationLinks items={mainLinks} pathname={pathname} onNavigate={() => setMobileOpen(false)} />
          {role === "admin" && (
            <>
              <span className="mobile-nav-group-title">ตั้งค่าระบบ</span>
              <NavigationLinks items={adminLinks} pathname={pathname} onNavigate={() => setMobileOpen(false)} />
            </>
          )}
        </nav>
      </div>
    );
  }

  return (
    <nav className="side-nav" aria-label="เมนูหลัก">
      <NavigationLinks items={mainLinks} pathname={pathname} />
      {role === "admin" && <div className="sidebar-label sidebar-label-spaced">ตั้งค่าระบบ</div>}
      {role === "admin" && <NavigationLinks items={adminLinks} pathname={pathname} />}
    </nav>
  );
}

export function RouteTitle() {
  const pathname = usePathname();
  const title = [...mainLinks, ...adminLinks].find((link) => isActive(pathname, link.href))?.label
    ?? (pathname.startsWith("/edit/") ? "แก้ไขรายการ" : "NAFF Media Library");

  return <span className="topbar-title">{title}</span>;
}
