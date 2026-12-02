"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { AppRole } from "@/lib/types";

const mainLinks = [
  { href: "/dashboard", icon: "▦", label: "ภาพรวม" },
  { href: "/media", icon: "▧", label: "คลังสื่อ" },
  { href: "/documents", icon: "▤", label: "คลังเอกสาร" },
  { href: "/upload", icon: "＋", label: "อัปโหลดไฟล์" },
];

const adminLinks = [
  { href: "/settings/categories", icon: "◇", label: "หมวดหมู่" },
  { href: "/settings/users", icon: "♙", label: "ผู้ใช้งาน" },
];

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppNavigation({ role, mobile = false }: { role: AppRole; mobile?: boolean }) {
  const pathname = usePathname();
  const navClass = mobile ? "mobile-nav" : "side-nav";

  return (
    <nav className={navClass} aria-label="เมนูหลัก">
      {mainLinks.map((link) => (
        <Link className={`nav-link${isActive(pathname, link.href) ? " active" : ""}`} href={link.href} key={link.href} aria-current={isActive(pathname, link.href) ? "page" : undefined}>
          <span className="nav-icon" aria-hidden="true">{link.icon}</span>{link.label}
        </Link>
      ))}
      {role === "admin" && !mobile && <div className="sidebar-label sidebar-label-spaced">ตั้งค่าระบบ</div>}
      {role === "admin" && adminLinks.map((link) => (
        <Link className={`nav-link${isActive(pathname, link.href) ? " active" : ""}`} href={link.href} key={link.href} aria-current={isActive(pathname, link.href) ? "page" : undefined}>
          <span className="nav-icon" aria-hidden="true">{link.icon}</span>{link.label}
        </Link>
      ))}
    </nav>
  );
}

export function RouteTitle() {
  const pathname = usePathname();
  const title = [...mainLinks, ...adminLinks].find((link) => isActive(pathname, link.href))?.label
    ?? (pathname.startsWith("/edit/") ? "แก้ไขรายการ" : "NAFF Media Library");

  return <span className="topbar-title">{title}</span>;
}
