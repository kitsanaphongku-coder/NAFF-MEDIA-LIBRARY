"use client";

import type { ComponentType } from "react";
import { useEffect, useRef, useState } from "react";
import type { XlsxViewerProps } from "@extend-ai/react-xlsx";

const MAX_PREVIEW_BYTES = 8 * 1024 * 1024;
type XlsxModule = typeof import("@extend-ai/react-xlsx");
type PreviewStatus = "waiting" | "loading" | "ready" | "too-large" | "error";

let xlsxModulePromise: Promise<XlsxModule> | null = null;

function loadXlsxModule() {
  if (!xlsxModulePromise) {
    xlsxModulePromise = import("@extend-ai/react-xlsx").then((module) => {
      module.setWasmSource("/duke_sheets_wasm_bg.wasm");
      return module;
    });
  }
  return xlsxModulePromise;
}

export function XlsxFilePreview({
  signedUrl,
  fileName,
  fileSize,
  compact = false,
}: {
  signedUrl: string;
  fileName: string;
  fileSize: number;
  compact?: boolean;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [file, setFile] = useState<ArrayBuffer | null>(null);
  const [Viewer, setViewer] = useState<ComponentType<XlsxViewerProps> | null>(null);
  const [status, setStatus] = useState<PreviewStatus>("waiting");

  useEffect(() => {
    if (fileSize > MAX_PREVIEW_BYTES) return;
    const root = rootRef.current;
    if (!root) return;

    const controller = new AbortController();
    let disposed = false;
    async function loadWorkbook() {
      setStatus("loading");
      try {
        const [response, module] = await Promise.all([
          fetch(signedUrl, { signal: controller.signal }),
          loadXlsxModule(),
        ]);
        if (!response.ok) throw new Error("โหลดไฟล์ Excel ไม่สำเร็จ");
        const buffer = await response.arrayBuffer();
        if (buffer.byteLength > MAX_PREVIEW_BYTES) {
          if (!disposed) setStatus("too-large");
          return;
        }
        if (disposed) return;
        setFile(buffer);
        setViewer(() => module.XlsxViewer);
        setStatus("ready");
      } catch {
        if (!disposed && !controller.signal.aborted) setStatus("error");
      }
    }

    let observer: IntersectionObserver | undefined;
    if (typeof IntersectionObserver === "undefined") {
      void loadWorkbook();
    } else {
      observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer?.disconnect();
          void loadWorkbook();
        }
      }, { rootMargin: "100px" });
      observer.observe(root);
    }
    return () => {
      disposed = true;
      controller.abort();
      observer?.disconnect();
    };
  }, [fileSize, signedUrl]);

  const rootClass = `xlsx-preview-root${compact ? " xlsx-preview-root-compact" : ""}`;
  if (fileSize > MAX_PREVIEW_BYTES) {
    return <div className={rootClass}>ไฟล์ใหญ่เกินไปสำหรับตัวอย่าง (รองรับไม่เกิน 8 MB)</div>;
  }
  if (status !== "ready" || !file || !Viewer) {
    const message = status === "error"
      ? "แสดงตัวอย่าง Excel ไม่สำเร็จ กรุณาดาวน์โหลดเพื่อเปิดดู"
      : status === "too-large"
        ? "ไฟล์ใหญ่เกินไปสำหรับตัวอย่าง (รองรับไม่เกิน 8 MB)"
        : "กำลังเตรียมสมุดงาน Excel...";
    return <div className={rootClass} ref={rootRef}>{message}</div>;
  }

  return (
    <div className={rootClass} ref={rootRef} aria-hidden={compact || undefined} inert={compact}>
      <Viewer
        file={file}
        fileName={fileName}
        height={compact ? 170 : "100%"}
        locale="th-TH"
        maxFileSizeBytes={MAX_PREVIEW_BYTES}
        readOnly
        rounded={false}
        showDefaultToolbar={!compact}
        useWorker
      />
    </div>
  );
}
