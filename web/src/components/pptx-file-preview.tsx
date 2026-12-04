"use client";

import { useEffect, useRef, useState } from "react";
import type { Presentation } from "pptx-wasm";

const MAX_PREVIEW_BYTES = 8 * 1024 * 1024;
type PreviewStatus = "waiting" | "loading" | "ready" | "error";

export function PptxFilePreview({
  signedUrl,
  fileSize,
  compact = false,
}: {
  signedUrl: string;
  fileSize: number;
  compact?: boolean;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const presentationRef = useRef<Presentation | null>(null);
  const [status, setStatus] = useState<PreviewStatus>("waiting");
  const [slideCount, setSlideCount] = useState(0);
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    if (fileSize > MAX_PREVIEW_BYTES) return;
    const root = rootRef.current;
    if (!root) return;

    const controller = new AbortController();
    let disposed = false;
    async function loadPresentation() {
      setStatus("loading");
      try {
        const response = await fetch(signedUrl, { signal: controller.signal });
        if (!response.ok) throw new Error("โหลดงานนำเสนอไม่สำเร็จ");
        const buffer = await response.arrayBuffer();
        if (buffer.byteLength > MAX_PREVIEW_BYTES) throw new Error("ไฟล์ใหญ่เกินขนาดตัวอย่าง");
        const { Presentation } = await import("pptx-wasm");
        const presentation = await Presentation.open(buffer, { signal: controller.signal });
        if (disposed) {
          presentation.destroy();
          return;
        }
        presentationRef.current = presentation;
        setSlideCount(presentation.slideCount);
        setCurrentSlide(0);
        setStatus("ready");
      } catch {
        if (!disposed && !controller.signal.aborted) setStatus("error");
      }
    }

    let observer: IntersectionObserver | undefined;
    if (typeof IntersectionObserver === "undefined") {
      void loadPresentation();
    } else {
      observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer?.disconnect();
          void loadPresentation();
        }
      }, { rootMargin: "100px" });
      observer.observe(root);
    }

    return () => {
      disposed = true;
      controller.abort();
      observer?.disconnect();
      presentationRef.current?.destroy();
      presentationRef.current = null;
    };
  }, [fileSize, signedUrl]);

  useEffect(() => {
    const presentation = presentationRef.current;
    const canvas = canvasRef.current;
    if (status !== "ready" || !presentation || !canvas) return;

    let disposed = false;
    const renderSlide = () => {
      void presentation.render(currentSlide, canvas, { fit: "contain" })
        .catch(() => {
          if (!disposed) setStatus("error");
        });
    };
    const unsubscribe = presentation.onAssetsReady(renderSlide);
    const resizeObserver = typeof ResizeObserver === "undefined"
      ? undefined
      : new ResizeObserver(renderSlide);
    resizeObserver?.observe(canvas);
    renderSlide();

    return () => {
      disposed = true;
      unsubscribe();
      resizeObserver?.disconnect();
    };
  }, [currentSlide, status]);

  const rootClass = `pptx-preview-root${compact ? " pptx-preview-root-compact" : ""}`;
  if (fileSize > MAX_PREVIEW_BYTES) {
    return <div className={rootClass}>ไฟล์ใหญ่เกินไปสำหรับตัวอย่าง (รองรับไม่เกิน 8 MB)</div>;
  }
  if (status !== "ready") {
    return (
      <div className={rootClass} ref={rootRef}>
        {status === "error" ? "แสดงตัวอย่าง PowerPoint ไม่สำเร็จ กรุณาดาวน์โหลดเพื่อเปิดดู" : "กำลังเตรียมสไลด์..."}
      </div>
    );
  }

  return (
    <div className={rootClass} ref={rootRef}>
      <canvas aria-label={`ตัวอย่างสไลด์ ${currentSlide + 1} จาก ${slideCount}`} className="pptx-preview-canvas" ref={canvasRef} />
      {!compact && (
        <div className="pptx-preview-controls">
          <button type="button" className="button button-secondary button-small" disabled={currentSlide <= 0} onClick={() => setCurrentSlide((slide) => slide - 1)}>ก่อนหน้า</button>
          <span>สไลด์ {currentSlide + 1} / {slideCount}</span>
          <button type="button" className="button button-secondary button-small" disabled={currentSlide >= slideCount - 1} onClick={() => setCurrentSlide((slide) => slide + 1)}>ถัดไป</button>
        </div>
      )}
    </div>
  );
}
