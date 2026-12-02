"use client";

import { useEffect, useRef, useState } from "react";

const MAX_PREVIEW_BYTES = 8 * 1024 * 1024;
const DEFAULT_PREVIEW_ROWS = 5;
const DEFAULT_PREVIEW_COLUMNS = 5;

type Preview =
  | { kind: "waiting" | "loading" | "too-large" | "error" }
  | { kind: "ready"; sheetName: string; rows: string[][] };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function cellText(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  if (value instanceof Date) return value.toLocaleDateString("th-TH");
  if (!isRecord(value)) return "";
  if (typeof value.text === "string") return value.text;
  if (Array.isArray(value.richText)) {
    return value.richText.map((part) => isRecord(part) && typeof part.text === "string" ? part.text : "").join("");
  }
  return "result" in value ? cellText(value.result) : "";
}

export function SpreadsheetPreview({
  signedUrl,
  fileSize,
  maxRows = DEFAULT_PREVIEW_ROWS,
  maxColumns = DEFAULT_PREVIEW_COLUMNS,
}: {
  signedUrl: string;
  fileSize: number;
  maxRows?: number;
  maxColumns?: number;
}) {
  const previewRef = useRef<HTMLDivElement>(null);
  const [preview, setPreview] = useState<Preview>({ kind: "waiting" });
  const rowLimit = Math.min(maxRows, 20);
  const columnLimit = Math.min(maxColumns, 10);

  useEffect(() => {
    if (fileSize > MAX_PREVIEW_BYTES) return;

    let cancelled = false;
    let controller: AbortController | undefined;

    async function loadPreview() {
      controller = new AbortController();
      setPreview({ kind: "loading" });

      try {
        const response = await fetch(signedUrl, { signal: controller.signal });
        if (!response.ok) throw new Error("ไฟล์ตัวอย่างโหลดไม่สำเร็จ");
        const buffer = await response.arrayBuffer();
        if (buffer.byteLength > MAX_PREVIEW_BYTES) {
          if (!cancelled) setPreview({ kind: "too-large" });
          return;
        }

        const XLSX = await import("@e965/xlsx");
        const workbook = XLSX.read(buffer, { type: "array", sheetRows: rowLimit });
        const sheetName = workbook.SheetNames[0];
        const worksheet = sheetName ? workbook.Sheets[sheetName] : undefined;
        if (!worksheet) throw new Error("ไม่พบชีตในไฟล์");

        const rawRows = XLSX.utils.sheet_to_json<unknown[]>(worksheet, {
          header: 1,
          defval: "",
          raw: false,
          blankrows: true,
        });
        const rows = rawRows.slice(0, rowLimit).map((row) =>
          Array.from({ length: columnLimit }, (_, index) => cellText(row[index])),
        );

        if (!cancelled) setPreview({ kind: "ready", sheetName, rows });
      } catch {
        if (!cancelled && !controller?.signal.aborted) setPreview({ kind: "error" });
      }
    }

    const element = previewRef.current;
    if (!element) return;

    if (typeof IntersectionObserver === "undefined") {
      void loadPreview();
    } else {
      const observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          void loadPreview();
        }
      }, { rootMargin: "160px" });
      observer.observe(element);
      return () => {
        cancelled = true;
        controller?.abort();
        observer.disconnect();
      };
    }

    return () => {
      cancelled = true;
      controller?.abort();
    };
  }, [columnLimit, fileSize, rowLimit, signedUrl]);

  return (
    <div className="spreadsheet-preview" ref={previewRef} aria-label="ตัวอย่างข้อมูลในไฟล์ Excel">
      {fileSize > MAX_PREVIEW_BYTES ? (
        <div className="spreadsheet-preview-message">ไฟล์ใหญ่เกินไปสำหรับตัวอย่าง</div>
      ) : preview.kind === "ready" ? (
        <>
          <div className="spreadsheet-sheet-name">{preview.sheetName}</div>
          <table className="spreadsheet-table">
            <thead><tr><th aria-hidden="true" />{Array.from({ length: columnLimit }, (_, index) => <th key={index}>{String.fromCharCode(65 + index)}</th>)}</tr></thead>
            <tbody>
              {preview.rows.length === 0 ? (
                <tr><td colSpan={columnLimit + 1}>ชีตนี้ยังไม่มีข้อมูล</td></tr>
              ) : preview.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  <th scope="row">{rowIndex + 1}</th>
                  {row.map((cell, columnIndex) => <td key={columnIndex} title={cell}>{cell}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </>
      ) : (
        <div className="spreadsheet-preview-message" role={preview.kind === "loading" ? "status" : undefined}>
          {preview.kind === "waiting" || preview.kind === "loading" ? "กำลังเตรียมตัวอย่าง..." :
            preview.kind === "too-large" ? "ไฟล์ใหญ่เกินไปสำหรับตัวอย่าง" :
              "แสดงตัวอย่างไฟล์นี้ไม่ได้"}
        </div>
      )}
    </div>
  );
}
