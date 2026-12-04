"use client";

import { useEffect, useRef, useState } from "react";

const MAX_PREVIEW_BYTES = 8 * 1024 * 1024;
const MAX_PREVIEW_CHARACTERS = 500_000;

export function TextFilePreview({
  signedUrl,
  fileSize,
  compact = false,
}: {
  signedUrl: string;
  fileSize: number;
  compact?: boolean;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [text, setText] = useState("");
  const [status, setStatus] = useState<"waiting" | "loading" | "ready" | "error">("waiting");

  useEffect(() => {
    if (fileSize > MAX_PREVIEW_BYTES) return;
    const root = rootRef.current;
    if (!root) return;
    const controller = new AbortController();
    let disposed = false;
    async function loadText() {
      setStatus("loading");
      try {
        const response = await fetch(signedUrl, { signal: controller.signal });
        if (!response.ok) throw new Error("โหลดไฟล์ข้อความไม่สำเร็จ");
        const buffer = await response.arrayBuffer();
        if (buffer.byteLength > MAX_PREVIEW_BYTES) throw new Error("ไฟล์ใหญ่เกินขนาดตัวอย่าง");
        const content = new TextDecoder().decode(buffer);
        if (!disposed) {
          setText(content.slice(0, compact ? 400 : MAX_PREVIEW_CHARACTERS));
          setStatus("ready");
        }
      } catch {
        if (!disposed && !controller.signal.aborted) setStatus("error");
      }
    }

    let observer: IntersectionObserver | undefined;
    if (typeof IntersectionObserver === "undefined") {
      void loadText();
    } else {
      observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer?.disconnect();
          void loadText();
        }
      }, { rootMargin: "100px" });
      observer.observe(root);
    }
    return () => {
      disposed = true;
      controller.abort();
      observer?.disconnect();
    };
  }, [compact, fileSize, signedUrl]);

  const rootClass = `office-preview-root${compact ? " office-preview-compact" : ""}`;
  if (fileSize > MAX_PREVIEW_BYTES) return <div className={rootClass}>ไฟล์ใหญ่เกินไปสำหรับตัวอย่าง (รองรับไม่เกิน 8 MB)</div>;
  if (status === "error") return <div className={rootClass} ref={rootRef}>แสดงตัวอย่างข้อความไม่สำเร็จ</div>;
  if (status !== "ready") return <div className={rootClass} ref={rootRef} role={status === "loading" ? "status" : undefined}>กำลังโหลดตัวอย่าง...</div>;

  return (
    <div className={rootClass} ref={rootRef}>
      <div className={compact ? "office-text-preview office-text-preview-compact" : "office-text-preview"}>
        <pre>{text}</pre>
        {!compact && text.length >= MAX_PREVIEW_CHARACTERS && <p>แสดงเนื้อหาได้สูงสุด {MAX_PREVIEW_CHARACTERS.toLocaleString("th-TH")} ตัวอักษร</p>}
      </div>
    </div>
  );
}
