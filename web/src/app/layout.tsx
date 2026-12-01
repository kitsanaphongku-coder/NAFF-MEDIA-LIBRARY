import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NAFF Media Library",
  description: "คลังสื่อและเอกสารประชาสัมพันธ์ NAFF",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
