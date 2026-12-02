"use client";

import Image from "next/image";
import { useRef } from "react";
import { SpreadsheetPreview } from "@/components/spreadsheet-preview";

export function FilePreview({
  fileId,
  signedUrl,
  title,
  originalName,
  mimeType,
  fileSize,
}: {
  fileId: string;
  signedUrl: string;
  title: string;
  originalName: string;
  mimeType: string;
  fileSize: number;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const image = mimeType.startsWith("image/");
  const video = mimeType.startsWith("video/");
  const pdf = mimeType === "application/pdf";
  const spreadsheet = originalName.toLowerCase().endsWith(".xlsx");
  const extension = originalName.split(".").pop()?.toUpperCase() ?? "FILE";

  return (
    <>
      <button
        className="media-card-preview"
        type="button"
        aria-label={`ดูตัวอย่าง ${originalName}`}
        onClick={() => dialogRef.current?.showModal()}
      >
        {image ? (
          <Image src={signedUrl} alt="" width={600} height={400} unoptimized />
        ) : video ? (
          <video src={signedUrl} muted preload="metadata" />
        ) : spreadsheet ? (
          <SpreadsheetPreview signedUrl={signedUrl} fileSize={fileSize} />
        ) : (
          <span>{pdf ? "PDF" : extension}</span>
        )}
      </button>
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
          ) : spreadsheet ? (
            <SpreadsheetPreview signedUrl={signedUrl} fileSize={fileSize} maxRows={20} maxColumns={8} />
          ) : (
            <p>ไฟล์ชนิดนี้ยังไม่รองรับการแสดงตัวอย่างในเบราว์เซอร์</p>
          )}
        </div>
        <footer className="file-preview-footer">
          <a className="button button-secondary" href={signedUrl} target="_blank" rel="noreferrer">เปิดไฟล์ต้นฉบับ</a>
          <a className="button button-primary" href={signedUrl} download={originalName}>ดาวน์โหลด</a>
        </footer>
      </dialog>
    </>
  );
}
