"use client";

import { useEffect, useRef, useState } from "react";

const MAX_PREVIEW_BYTES = 8 * 1024 * 1024;
type PreviewStatus = "waiting" | "loading" | "ready" | "error";

export function DocxFilePreview({
  signedUrl,
  fileSize,
  compact = false,
}: {
  signedUrl: string;
  fileSize: number;
  compact?: boolean;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<PreviewStatus>("waiting");

  useEffect(() => {
    if (fileSize > MAX_PREVIEW_BYTES) return;
    const root = rootRef.current;
    const body = bodyRef.current;
    if (!root || !body) return;

    const controller = new AbortController();
    let disposed = false;
    async function renderDocument(target: HTMLDivElement) {
      setStatus("loading");
      try {
        const response = await fetch(signedUrl, { signal: controller.signal });
        if (!response.ok) throw new Error("โหลดเอกสารไม่สำเร็จ");
        const buffer = await response.arrayBuffer();
        if (buffer.byteLength > MAX_PREVIEW_BYTES) throw new Error("ไฟล์ใหญ่เกินขนาดตัวอย่าง");
        const { renderAsync } = await import("docx-preview");
        if (disposed) return;
        target.replaceChildren();
        await renderAsync(buffer, target, target, {
          className: "docx-rendered",
          inWrapper: true,
          breakPages: true,
          ignoreLastRenderedPageBreak: false,
        });
        if (!disposed) setStatus("ready");
      } catch {
        if (!disposed && !controller.signal.aborted) setStatus("error");
      }
    }

    let observer: IntersectionObserver | undefined;
    if (typeof IntersectionObserver === "undefined") {
      void renderDocument(body);
    } else {
      observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer?.disconnect();
          void renderDocument(body);
        }
      }, { rootMargin: "100px" });
      observer.observe(root);
    }

    return () => {
      disposed = true;
      controller.abort();
      observer?.disconnect();
      for (const element of body.querySelectorAll<HTMLElement>("[src], [href]")) {
        for (const attribute of ["src", "href"]) {
          const value = element.getAttribute(attribute);
          if (value?.startsWith("blob:")) URL.revokeObjectURL(value);
        }
      }
      body.replaceChildren();
    };
  }, [fileSize, signedUrl]);

  const rootClass = `docx-preview-root${compact ? " docx-preview-root-compact" : ""}`;
  const message = fileSize > MAX_PREVIEW_BYTES
    ? "ไฟล์ใหญ่เกินไปสำหรับตัวอย่าง (รองรับไม่เกิน 8 MB)"
    : status === "error"
      ? "แสดงตัวอย่าง Word ไม่สำเร็จ กรุณาดาวน์โหลดเพื่อเปิดดู"
      : status !== "ready"
        ? "กำลังเตรียมหน้า Word..."
        : "";

  return (
    <div className={rootClass} ref={rootRef}>
      {message && <div className="office-preview-message" role={status === "loading" ? "status" : undefined}>{message}</div>}
      <div className="docx-preview-body" ref={bodyRef} />
    </div>
  );
}
