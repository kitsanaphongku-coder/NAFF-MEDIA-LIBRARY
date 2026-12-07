"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import JSZip from "jszip";
import { deleteSelectedLibraryFiles, getBatchDownloadLinks } from "@/lib/actions/library";

export function BatchDownload({ kind }: { kind: "media" | "documents" }) {
  const router = useRouter();
  const [busyAction, setBusyAction] = useState<"download" | "delete" | null>(null);
  const [message, setMessage] = useState("");

  function selectedFileIds() {
    return Array.from(document.querySelectorAll<HTMLInputElement>(".batch-file-checkbox:checked"))
      .map((checkbox) => checkbox.value);
  }

  async function downloadSelected() {
    setMessage("");
    const ids = selectedFileIds();
    if (ids.length < 1 || ids.length > 10) {
      setMessage("เลือกไฟล์ 1–10 รายการ");
      return;
    }

    setBusyAction("download");
    try {
      const result = await getBatchDownloadLinks(kind, ids);
      if (result.error || !result.files) throw new Error(result.error ?? "ไม่สามารถเตรียมไฟล์ดาวน์โหลดได้");
      const zip = new JSZip();
      const usedNames = new Set<string>();
      let totalSize = 0;
      for (const file of result.files) {
        const response = await fetch(file.url);
        if (!response.ok) throw new Error(`ดาวน์โหลด ${file.name} ไม่สำเร็จ`);
        const content = await response.blob();
        totalSize += content.size;
        if (totalSize > 150 * 1024 * 1024) throw new Error("ขนาดไฟล์รวมเกิน 150 MB");
        const baseName = file.name.replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_").replace(/[. ]+$/g, "").slice(0, 255) || "file";
        const dot = baseName.lastIndexOf(".");
        const stem = dot > 0 ? baseName.slice(0, dot) : baseName;
        const extension = dot > 0 ? baseName.slice(dot) : "";
        let safeName = baseName;
        let suffix = 2;
        while (usedNames.has(safeName)) safeName = `${stem} (${suffix++})${extension}`;
        usedNames.add(safeName);
        zip.file(safeName, content);
      }
      const archive = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(archive);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${kind === "media" ? "naff-media" : "naff-documents"}-${new Date().toISOString().slice(0, 10)}.zip`;
      anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMessage(`เตรียมไฟล์ ${result.files.length} รายการแล้ว`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "ดาวน์โหลดไม่สำเร็จ");
    } finally {
      setBusyAction(null);
    }
  }

  async function deleteSelected() {
    setMessage("");
    const ids = selectedFileIds();
    if (ids.length < 1 || ids.length > 10) {
      setMessage("เลือกไฟล์ 1–10 รายการ");
      return;
    }
    if (!window.confirm(`ยืนยันการลบไฟล์ที่เลือก ${ids.length} รายการหรือไม่? เมื่อลบแล้วจะกู้คืนไม่ได้`)) return;

    setBusyAction("delete");
    try {
      const result = await deleteSelectedLibraryFiles(kind, ids);
      if (result.error || !result.deleted) throw new Error(result.error ?? "ไม่สามารถลบไฟล์ที่เลือกได้");
      document.querySelectorAll<HTMLInputElement>(".batch-file-checkbox:checked")
        .forEach((checkbox) => { checkbox.checked = false; });
      setMessage(`ลบไฟล์ ${result.deleted} รายการเรียบร้อยแล้ว`);
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "ลบไฟล์ไม่สำเร็จ");
    } finally {
      setBusyAction(null);
    }
  }

  return (
    <div className="batch-download">
      <button className="button button-secondary" type="button" onClick={downloadSelected} disabled={busyAction !== null}>
        {busyAction === "download" ? "กำลังเตรียม ZIP…" : "ดาวน์โหลดที่เลือกเป็น ZIP"}
      </button>
      <button className="button button-danger" type="button" onClick={deleteSelected} disabled={busyAction !== null}>
        {busyAction === "delete" ? "กำลังลบ…" : "ลบไฟล์ที่เลือก"}
      </button>
      {message && <span className="file-help" role="status">{message}</span>}
    </div>
  );
}
