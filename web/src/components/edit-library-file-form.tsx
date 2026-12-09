"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { updateLibraryFile } from "@/lib/actions/library";
import { createClient } from "@/lib/supabase/client";
import { DOCUMENT_EXTENSIONS, MAX_UPLOAD_BYTES, MEDIA_TYPES, type Category, type LibraryFile } from "@/lib/types";

export function EditLibraryFileForm({
  kind,
  file,
  categories,
}: {
  kind: "media" | "documents";
  file: LibraryFile;
  categories: Pick<Category, "id" | "name">[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    const form = event.currentTarget;
    const formData = new FormData(form);
    const selectedFile = formData.get("replacement");
    const replacement = selectedFile instanceof File && selectedFile.size > 0 ? selectedFile : null;
    const title = String(formData.get("title") ?? "").trim();
    const description = String(formData.get("description") ?? "").trim();
    const categoryId = Number(formData.get("category_id"));

    if (!title || title.length > 180 || description.length > 5000) {
      setErrorMessage("กรุณาตรวจสอบชื่อและรายละเอียด");
      return;
    }
    if (!categories.some((category) => category.id === categoryId)) {
      setErrorMessage("กรุณาเลือกหมวดหมู่");
      return;
    }
    formData.delete("replacement");

    let uploadedPath = "";
    async function cleanUpReplacement() {
      if (!uploadedPath) return "";
      const { error: cleanupError } = await createClient().storage.from("library").remove([uploadedPath]);
      uploadedPath = "";
      return cleanupError?.message ?? "";
    }

    setBusy(true);
    try {
      if (replacement) {
        if (replacement.size > MAX_UPLOAD_BYTES) throw new Error("ไฟล์มีขนาดเกิน 50 MB");
        const extension = replacement.name.split(".").pop()?.toLowerCase() ?? "";
        let safeExtension = extension.replace(/[^a-z0-9]/g, "");
        if (kind === "media") {
          const expectedExtension = MEDIA_TYPES[replacement.type];
          const jpegExtension = replacement.type === "image/jpeg" && extension === "jpeg";
          if (!expectedExtension || (expectedExtension !== extension && !jpegExtension)) {
            throw new Error("สื่อรองรับเฉพาะ JPG, PNG, WEBP และ MP4");
          }
          safeExtension = expectedExtension;
        } else if (!DOCUMENT_EXTENSIONS.has(extension)) {
          throw new Error("เอกสารรองรับ PDF, Word, Excel, PowerPoint, TXT และ CSV");
        }

        const supabase = createClient();
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        if (userError || !user) throw new Error("เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่");

        const newPath = `${kind}/${user.id}/${crypto.randomUUID()}.${safeExtension}`;
        const { error: uploadError } = await supabase.storage.from("library").upload(newPath, replacement, {
          contentType: replacement.type || "application/octet-stream",
          upsert: false,
        });
        if (uploadError) throw new Error(`อัปโหลดไฟล์ใหม่ไม่สำเร็จ: ${uploadError.message}`);

        uploadedPath = newPath;
        formData.set("replacement_path", newPath);
        formData.set("replacement_name", replacement.name);
        formData.set("replacement_type", replacement.type || "application/octet-stream");
        formData.set("replacement_size", String(replacement.size));
      }

      const result = await updateLibraryFile(formData);
      if (!result.saved) {
        const cleanupMessage = await cleanUpReplacement();
        setErrorMessage(cleanupMessage
          ? `${result.error ?? "บันทึกการแก้ไขไม่สำเร็จ"} และลบไฟล์ใหม่ที่อัปโหลดไว้ไม่สำเร็จ: ${cleanupMessage}`
          : result.error ?? "บันทึกการแก้ไขไม่สำเร็จ");
        return;
      }

      uploadedPath = "";
      const query = new URLSearchParams({ saved: "1" });
      if (result.warning) query.set("warning", result.warning);
      router.push(`/${kind}?${query.toString()}`);
      router.refresh();
    } catch (error) {
      const message = error instanceof Error ? error.message : "บันทึกการแก้ไขไม่สำเร็จ กรุณาลองอีกครั้ง";
      const cleanupMessage = await cleanUpReplacement();
      setErrorMessage(cleanupMessage ? `${message} และลบไฟล์ใหม่ที่อัปโหลดไว้ไม่สำเร็จ: ${cleanupMessage}` : message);
    } finally {
      setBusy(false);
    }
  }

  const accept = kind === "media"
    ? ".jpg,.jpeg,.png,.webp,.mp4"
    : ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv";

  return (
    <form className="panel form-panel form-stack" onSubmit={submit}>
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="id" value={file.id} />
      {errorMessage && <div className="alert alert-error" role="alert">{errorMessage}</div>}
      <div className="form-grid">
        <label>ชื่อไฟล์<input name="title" defaultValue={file.title} maxLength={180} required /></label>
        <label>หมวดหมู่<select name="category_id" defaultValue={file.category_id} required>{categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}</select></label>
      </div>
      <label>รายละเอียด<textarea name="description" rows={4} defaultValue={file.description ?? ""} maxLength={5000} /></label>
      <p className="file-help">ไฟล์ปัจจุบัน: {file.original_name} · {(file.file_size / 1048576).toFixed(2)} MB</p>
      <label>เปลี่ยนไฟล์ (ไม่บังคับ)<input className="file-input" type="file" name="replacement" accept={accept} disabled={busy} /><span className="file-help">ถ้าไม่เลือก ระบบจะเก็บไฟล์เดิมไว้ · ไม่เกิน 50 MB · {kind === "media" ? "JPG, PNG, WEBP, MP4" : "PDF, Word, Excel, PowerPoint, TXT, CSV"}</span></label>
      <div className="form-actions"><Link className="button button-quiet" href={`/${kind}`}>ยกเลิก</Link><button className="button button-primary" disabled={busy} type="submit">{busy ? "กำลังบันทึก…" : "บันทึกการแก้ไข"}</button></div>
    </form>
  );
}
