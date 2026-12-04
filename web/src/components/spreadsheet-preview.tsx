"use client";

import { useEffect, useRef, useState } from "react";

const MAX_PREVIEW_BYTES = 8 * 1024 * 1024;
const MAX_PREVIEW_ROWS = 1000;
const MAX_PREVIEW_COLUMNS = 30;
const MAX_PREVIEW_SHEETS = 10;
const DEFAULT_PREVIEW_ROWS = 5;
const DEFAULT_PREVIEW_COLUMNS = 5;

type Preview =
  | { kind: "waiting" | "loading" | "too-large" | "error" }
  | { kind: "ready"; sheets: { name: string; rows: string[][]; columnCount: number }[]; activeSheet: number; totalSheets: number };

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

function columnLabel(index: number) {
  let value = index + 1;
  let label = "";
  while (value > 0) {
    value -= 1;
    label = String.fromCharCode(65 + value % 26) + label;
    value = Math.floor(value / 26);
  }
  return label;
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
  const rowLimit = Math.min(maxRows, MAX_PREVIEW_ROWS);
  const columnLimit = Math.min(maxColumns, MAX_PREVIEW_COLUMNS);
  const fullPreview = maxRows > DEFAULT_PREVIEW_ROWS || maxColumns > DEFAULT_PREVIEW_COLUMNS;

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
        const sheetNames = workbook.SheetNames;
        if (sheetNames.length === 0) throw new Error("ไม่พบชีตในไฟล์");
        const sheets = sheetNames.slice(0, MAX_PREVIEW_SHEETS).map((name) => {
          const worksheet = workbook.Sheets[name];
          const rawRows = XLSX.utils.sheet_to_json<unknown[]>(worksheet, {
            header: 1,
            defval: "",
            raw: false,
            blankrows: true,
          });
          const rows = rawRows.slice(0, rowLimit).map((row) =>
            row.slice(0, columnLimit).map((cell) => cellText(cell)),
          );
          const columnCount = Math.max(1, ...rows.map((row) => row.length));
          return {
            name,
            columnCount,
            rows: rows.map((row) => Array.from(
              { length: columnCount },
              (_, index) => row[index] ?? "",
            )),
          };
        });

        if (!cancelled) setPreview({ kind: "ready", sheets, activeSheet: 0, totalSheets: sheetNames.length });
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
    <div className={fullPreview ? "spreadsheet-preview spreadsheet-preview-full" : "spreadsheet-preview"} ref={previewRef} aria-label="ตัวอย่างข้อมูลในไฟล์ Excel">
      {fileSize > MAX_PREVIEW_BYTES ? (
        <div className="spreadsheet-preview-message">ไฟล์ใหญ่เกินไปสำหรับตัวอย่าง</div>
      ) : preview.kind === "ready" ? (
        <>
          {fullPreview ? (
            <div className="spreadsheet-sheet-tabs" role="tablist" aria-label="ชีตในไฟล์ Excel">
              {preview.sheets.map((sheet, index) => (
                <button
                  aria-selected={preview.activeSheet === index}
                  className={preview.activeSheet === index ? "spreadsheet-sheet-tab active" : "spreadsheet-sheet-tab"}
                  id={`spreadsheet-tab-${index}`}
                  key={sheet.name}
                  role="tab"
                  type="button"
                  aria-controls={`spreadsheet-panel-${index}`}
                  onClick={() => setPreview({ ...preview, activeSheet: index })}
                >
                  {sheet.name}
                </button>
              ))}
            </div>
          ) : (
            <div className="spreadsheet-sheet-name">{preview.sheets[preview.activeSheet].name}</div>
          )}
          {preview.sheets.map((sheet, index) => index === preview.activeSheet && (
            <div
              aria-labelledby={`spreadsheet-tab-${index}`}
              className="spreadsheet-sheet-content"
              id={`spreadsheet-panel-${index}`}
              key={sheet.name}
              role="tabpanel"
            >
              <table className="spreadsheet-table">
                <thead><tr><th aria-hidden="true" />{Array.from({ length: sheet.columnCount }, (_, columnIndex) => <th key={columnIndex}>{columnLabel(columnIndex)}</th>)}</tr></thead>
                <tbody>
                  {sheet.rows.length === 0 ? (
                    <tr><td colSpan={sheet.columnCount + 1}>ชีตนี้ยังไม่มีข้อมูล</td></tr>
                  ) : sheet.rows.map((row, rowIndex) => (
                    <tr key={rowIndex}>
                      <th scope="row">{rowIndex + 1}</th>
                      {row.map((cell, columnIndex) => <td key={columnIndex} title={cell}>{cell}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
          {fullPreview && (preview.totalSheets > MAX_PREVIEW_SHEETS || preview.sheets.some((sheet) => sheet.rows.length >= rowLimit || sheet.columnCount >= columnLimit)) && (
            <div className="spreadsheet-preview-limit">
              {preview.totalSheets > MAX_PREVIEW_SHEETS && `แสดง ${MAX_PREVIEW_SHEETS} ชีตแรก · `}
              แสดงได้สูงสุด {rowLimit.toLocaleString("th-TH")} แถว และ {columnLimit} คอลัมน์ต่อชีต
            </div>
          )}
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
