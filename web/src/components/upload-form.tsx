"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { DOCUMENT_EXTENSIONS, MAX_UPLOAD_BYTES, MEDIA_TYPES, type Category, type LibraryStatus } from "@/lib/types";

type UploadKind = "media" | "documents";

export function UploadForm({ kind, categories }: { kind: UploadKind; categories: Category[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = event.currentTarget;
    const formData = new FormData(form);
    const file = formData.get("file");
    const title = String(formData.get("title") ?? "").trim();
    const description = String(formData.get("description") ?? "").trim();
    const categoryId = Number(formData.get("category_id"));
    const status: LibraryStatus = formData.get("status") === "draft" ? "draft" : "published";

    if (!(file instanceof File) || file.size === 0) return setError("กรุณาเลือกไฟล์");
    if (file.size > MAX_UPLOAD_BYTES) return setError("ไฟล์มีขนาดเกิน 50 MB");
    if (!title || title.length > 180 || description.length > 5000) return setError("กรุณาตรวจสอบชื่อและรายละเอียด");
    if (!categories.some((category) => category.id === categoryId)) return setError("กรุณาเลือกหมวดหมู่");

    const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (kind === "media" && !Object.hasOwn(MEDIA_TYPES, file.type)) {
      return setError("สื่อรองรับเฉพาะ JPG, PNG, WEBP และ MP4");
    }
    if (kind === "documents" && !DOCUMENT_EXTENSIONS.has(extension)) {
      return setError("เอกสารรองรับ PDF, Word, Excel, PowerPoint, TXT และ CSV");
    }

    setBusy(true);
    try {
      const supabase = createClient();
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) throw new Error("เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่");

      const safeExtension = extension.replace(/[^a-z0-9]/g, "");
      const path = `${kind}/${user.id}/${crypto.randomUUID()}.${safeExtension}`;
      const contentType = file.type || "application/octet-stream";
      const { error: uploadError } = await supabase.storage.from("library").upload(path, file, {
        contentType,
        upsert: false,
      });
      if (uploadError) throw new Error(`อัปโหลดไฟล์ไม่สำเร็จ: ${uploadError.message}`);

      const metadata = {
        uploaded_by: user.id,
        category_id: categoryId,
        status,
        title,
        description: description || null,
        original_name: file.name.slice(0, 255),
        stored_name: path,
        mime_type: contentType.slice(0, kind === "media" ? 100 : 150),
        file_size: file.size,
      };

      const result = kind === "media"
        ? await supabase.from("media_files").insert(metadata)
        : await supabase.from("documents").insert({ ...metadata, extension: safeExtension.slice(0, 10) });

      if (result.error) {
        const { error: cleanupError } = await supabase.storage.from("library").remove([path]);
        const cleanupNote = cleanupError ? ` และลบไฟล์ที่อัปโหลดค้างไว้ไม่สำเร็จ: ${cleanupError.message}` : "";
        throw new Error(`บันทึกข้อมูลไฟล์ไม่สำเร็จ: ${result.error.message}${cleanupNote}`);
      }

      router.push(`/${kind}?saved=1`);
      router.refresh();
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "อัปโหลดไม่สำเร็จ กรุณาลองอีกครั้ง");
    } finally {
      setBusy(false);
    }
  }

  const accept = kind === "media"
    ? ".jpg,.jpeg,.png,.webp,.mp4"
    : ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv";

  return (
    <form className="panel form-panel form-stack" onSubmit={submit}>
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      <div className="form-grid">
        <label>ชื่อไฟล์ <span>*</span><input name="title" maxLength={180} required /></label>
        <label>หมวดหมู่ <span>*</span><select name="category_id" defaultValue="" required><option value="" disabled>เลือกหมวดหมู่</option>{categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}</select></label>
      </div>
      <label>รายละเอียด<textarea name="description" rows={4} maxLength={5000} /></label>
      <label>เลือกไฟล์ <span>*</span><input className="file-input" type="file" name="file" accept={accept} required /><span className="file-help">ขนาดไม่เกิน 50 MB · {kind === "media" ? "JPG, PNG, WEBP, MP4" : "PDF, Word, Excel, PowerPoint, TXT, CSV"}</span></label>
      <label>สถานะ<select name="status" defaultValue="published"><option value="published">เผยแพร่</option><option value="draft">บันทึกเป็นแบบร่าง</option></select></label>
      <div className="form-actions"><button className="button button-primary" disabled={busy} type="submit">{busy ? "กำลังอัปโหลด…" : "อัปโหลดไฟล์"}</button></div>
    </form>
  );
}
