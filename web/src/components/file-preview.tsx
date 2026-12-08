"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { useRef } from "react";
import { DocxFilePreview } from "@/components/docx-file-preview";
import { PptxFilePreview } from "@/components/pptx-file-preview";
import { SpreadsheetPreview } from "@/components/spreadsheet-preview";
import { TextFilePreview } from "@/components/text-file-preview";
import { XlsxFilePreview } from "@/components/xlsx-file-preview";

export function FilePreviewThumbnail({
  signedUrl,
  originalName,
  mimeType,
  fileSize,
  className = "",
}: {
  signedUrl: string;
  originalName: string;
  mimeType: string;
  fileSize: number;
  className?: string;
}) {
  const extension = originalName.split(".").pop()?.toLowerCase() ?? "";
  const badge = extension.startsWith("doc") ? "WORD"
    : extension.startsWith("xls") ? "EXCEL"
      : extension.startsWith("ppt") ? "PPT"
        : extension.toUpperCase() || "FILE";

  return (
    <div className={`file-preview-thumbnail ${className}`} aria-hidden="true" inert>
      {mimeType.startsWith("image/") ? (
        <Image src={signedUrl} alt="" width={600} height={400} unoptimized />
      ) : mimeType.startsWith("video/") ? (
        <video
          src={signedUrl}
          muted
          playsInline
          preload="metadata"
          onLoadedMetadata={(event) => {
            const video = event.currentTarget;
            if (Number.isFinite(video.duration) && video.duration > 0) {
              video.currentTime = Math.min(0.1, video.duration / 2);
            }
          }}
        />
      ) : ["xls", "xlsx"].includes(extension) ? (
        <XlsxFilePreview signedUrl={signedUrl} fileName={originalName} fileSize={fileSize} compact />
      ) : extension === "csv" ? (
        <SpreadsheetPreview signedUrl={signedUrl} fileSize={fileSize} />
      ) : mimeType === "application/pdf" ? (
        <span className="pdf-preview-thumbnail">
          <iframe src={signedUrl} title="" tabIndex={-1} loading="lazy" />
        </span>
      ) : extension === "docx" ? (
        <DocxFilePreview signedUrl={signedUrl} fileSize={fileSize} compact />
      ) : extension === "pptx" ? (
        <PptxFilePreview signedUrl={signedUrl} fileSize={fileSize} compact />
      ) : extension === "txt" ? (
        <TextFilePreview signedUrl={signedUrl} fileSize={fileSize} compact />
      ) : (
        <span className="file-preview-thumbnail-badge">{badge}</span>
      )}
    </div>
  );
}

export function FilePreview({
  fileId,
  kind,
  signedUrl,
  title,
  originalName,
  mimeType,
  fileSize,
  triggerContent,
  triggerClassName,
}: {
  fileId: string;
  kind: "media" | "documents";
  signedUrl: string;
  title: string;
  originalName: string;
  mimeType: string;
  fileSize: number;
  triggerContent?: ReactNode;
  triggerClassName?: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const image = mimeType.startsWith("image/");
  const video = mimeType.startsWith("video/");
  const pdf = mimeType === "application/pdf";
  const extension = originalName.split(".").pop()?.toLowerCase() ?? "";

  return (
    <>
      <div
        className={triggerClassName ?? "media-card-preview"}
        role="button"
        tabIndex={0}
        aria-label={`ดูตัวอย่าง ${originalName}`}
        onClick={() => dialogRef.current?.showModal()}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            dialogRef.current?.showModal();
          }
        }}
      >
        {triggerContent ?? (
          <FilePreviewThumbnail
            signedUrl={signedUrl}
            originalName={originalName}
            mimeType={mimeType}
            fileSize={fileSize}
          />
        )}
      </div>
      <dialog
        className="file-preview-dialog"
        ref={dialogRef}
        aria-labelledby={`preview-title-${fileId}`}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialogRef.current?.close();
        }}
      >
        <header className="file-preview-header">
          <div>
            <h2 id={`preview-title-${fileId}`}>{title}</h2>
            <p>{originalName}</p>
          </div>
          <button
            className="file-preview-close"
            type="button"
            aria-label="ปิดตัวอย่าง"
            onClick={() => dialogRef.current?.close()}
          >
            ×
          </button>
        </header>
        <div className="file-preview-content">
          {image ? (
            <Image src={signedUrl} alt={title} width={1200} height={900} unoptimized />
          ) : video ? (
            <video src={signedUrl} controls preload="metadata" />
          ) : pdf ? (
            <iframe src={signedUrl} title={`ตัวอย่าง ${originalName}`} />
          ) : ["xls", "xlsx"].includes(extension) ? (
            <XlsxFilePreview signedUrl={signedUrl} fileName={originalName} fileSize={fileSize} />
          ) : extension === "csv" ? (
            <SpreadsheetPreview signedUrl={signedUrl} fileSize={fileSize} maxRows={1000} maxColumns={30} />
          ) : extension === "docx" ? (
            <DocxFilePreview signedUrl={signedUrl} fileSize={fileSize} />
          ) : extension === "pptx" ? (
            <PptxFilePreview signedUrl={signedUrl} fileSize={fileSize} />
          ) : extension === "txt" ? (
            <TextFilePreview signedUrl={signedUrl} fileSize={fileSize} />
          ) : ["doc", "ppt"].includes(extension) ? (
            <p>ไฟล์ Office รุ่นเก่าไม่สามารถแสดงตัวอย่างในเบราว์เซอร์ได้ กรุณาดาวน์โหลดเพื่อเปิดดู</p>
          ) : (
            <p>ไฟล์ชนิดนี้ยังไม่รองรับการแสดงตัวอย่างในเบราว์เซอร์</p>
          )}
        </div>
        <footer className="file-preview-footer">
          <a className="button button-secondary" href={signedUrl} target="_blank" rel="noreferrer">เปิดไฟล์ต้นฉบับ</a>
          <a className="button button-primary" href={`/api/library/${kind}/${fileId}/download`}>ดาวน์โหลด</a>
        </footer>
      </dialog>
    </>
  );
}
