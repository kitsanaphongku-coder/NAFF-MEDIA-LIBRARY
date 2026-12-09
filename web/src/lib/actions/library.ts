"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin, requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { DOCUMENT_EXTENSIONS, MAX_UPLOAD_BYTES, MEDIA_TYPES } from "@/lib/types";

type CategoryTable = "categories" | "document_categories";

export async function saveCategory(formData: FormData) {
  await requireAdmin();
  const kind = formData.get("kind") === "documents" ? "documents" : "media";
  const table: CategoryTable = kind === "documents" ? "document_categories" : "categories";
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const idValue = String(formData.get("id") ?? "");
  const id = idValue ? Number(idValue) : null;
  const destination = kind === "documents" ? "/settings/categories?kind=documents" : "/settings/categories";
  const separator = destination.includes("?") ? "&" : "?";

  if (!name || name.length > 100 || description.length > 255 || (idValue && (!id || !Number.isInteger(id)))) {
    redirect(`${destination}${separator}error=${encodeURIComponent("กรุณาตรวจสอบข้อมูลหมวดหมู่")}`);
  }

  const supabase = await createClient();
  const result = id
    ? await supabase.from(table).update({ name, description: description || null }).eq("id", id)
    : await supabase.from(table).insert({ name, description: description || null });

  if (result.error) {
    const message = result.error.code === "23505" ? "มีชื่อหมวดหมู่นี้แล้ว" : `บันทึกหมวดหมู่ไม่สำเร็จ: ${result.error.message}`;
    redirect(`${destination}${separator}error=${encodeURIComponent(message)}`);
  }
  revalidatePath("/settings/categories");
  redirect(`${destination}${separator}saved=1`);
}

export async function deleteCategory(formData: FormData) {
  await requireAdmin();
  const kind = formData.get("kind") === "documents" ? "documents" : "media";
  const table: CategoryTable = kind === "documents" ? "document_categories" : "categories";
  const id = Number(formData.get("id"));
  const destination = kind === "documents" ? "/settings/categories?kind=documents" : "/settings/categories";
  const separator = destination.includes("?") ? "&" : "?";
  if (!Number.isInteger(id) || id < 1) redirect(`${destination}${separator}error=${encodeURIComponent("หมวดหมู่ไม่ถูกต้อง")}`);

  const supabase = await createClient();
  const { error } = await supabase.from(table).delete().eq("id", id);
  if (error) {
    const message = error.code === "23503" ? "ยังมีไฟล์ใช้งานหมวดหมู่นี้อยู่" : `ลบหมวดหมู่ไม่สำเร็จ: ${error.message}`;
    redirect(`${destination}${separator}error=${encodeURIComponent(message)}`);
  }
  revalidatePath("/settings/categories");
  redirect(`${destination}${separator}saved=1`);
}

export async function changeFileStatus(formData: FormData) {
  const profile = await requireProfile();
  const kind = formData.get("kind") === "documents" ? "documents" : "media";
  const table = kind === "documents" ? "documents" : "media_files";
  const id = String(formData.get("id") ?? "");
  const status: "draft" | "published" = formData.get("status") === "draft" ? "draft" : "published";
  if (!/^[0-9a-f-]{36}$/i.test(id)) redirect(`/${kind}?error=${encodeURIComponent("ไฟล์ไม่ถูกต้อง")}`);

  const supabase = await createClient();
  const { data: file, error: findError } = await supabase.from(table).select("id, uploaded_by").eq("id", id).maybeSingle();
  if (findError) throw new Error(`โหลดข้อมูลไฟล์ไม่สำเร็จ: ${findError.message}`);
  if (!file || (profile.role !== "admin" && file.uploaded_by !== profile.id)) redirect(`/${kind}?error=${encodeURIComponent("ไม่มีสิทธิ์จัดการไฟล์นี้")}`);

  const { error } = await supabase.from(table).update({ status }).eq("id", id);
  if (error) throw new Error(`เปลี่ยนสถานะไฟล์ไม่สำเร็จ: ${error.message}`);
  revalidatePath(`/${kind}`);
  revalidatePath("/dashboard");
  redirect(`/${kind}?status=${status === "draft" ? "draft" : "published"}&saved=1`);
}

export async function updateLibraryFile(
  formData: FormData,
): Promise<{ saved?: boolean; error?: string; warning?: string }> {
  const profile = await requireProfile();
  const rawKind = String(formData.get("kind") ?? "");
  if (rawKind !== "media" && rawKind !== "documents") return { error: "ประเภทไฟล์ไม่ถูกต้อง" };
  const kind = rawKind;
  const table = kind === "documents" ? "documents" : "media_files";
  const categoryTable: CategoryTable = kind === "documents" ? "document_categories" : "categories";
  const id = String(formData.get("id") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const categoryId = Number(formData.get("category_id"));
  const replacementPath = String(formData.get("replacement_path") ?? "");
  const replacementName = String(formData.get("replacement_name") ?? "");
  const replacementType = String(formData.get("replacement_type") ?? "");
  const replacementSize = Number(formData.get("replacement_size"));
  const replacementExtension = replacementName.split(".").pop()?.toLowerCase() ?? "";
  const mediaExtensionMatches = MEDIA_TYPES[replacementType] === replacementExtension
    || (replacementType === "image/jpeg" && replacementExtension === "jpeg");
  if (!/^[0-9a-f-]{36}$/i.test(id) || !title || title.length > 180 || description.length > 5000 || !Number.isInteger(categoryId) || categoryId < 1) {
    return { error: "กรุณาตรวจสอบข้อมูลไฟล์" };
  }
  if (replacementPath) {
    const pathPattern = new RegExp(`^${kind}/${profile.id}/[0-9a-f-]{36}\\.[a-z0-9]+$`, "i");
    if (
      !pathPattern.test(replacementPath)
      || !replacementName
      || replacementName.length > 255
      || !Number.isSafeInteger(replacementSize)
      || replacementSize <= 0
      || replacementSize > MAX_UPLOAD_BYTES
      || (kind === "media" && !mediaExtensionMatches)
      || (kind === "documents" && !DOCUMENT_EXTENSIONS.has(replacementExtension))
    ) {
      return { error: "ไฟล์ใหม่ไม่ถูกต้อง กรุณาตรวจสอบชนิดไฟล์และขนาดไม่เกิน 50 MB" };
    }
  }

  const supabase = await createClient();
  const { data: file, error: findError } = await supabase
    .from(table)
    .select("id,uploaded_by,stored_name")
    .eq("id", id)
    .maybeSingle();
  if (findError) throw new Error(`โหลดข้อมูลไฟล์ไม่สำเร็จ: ${findError.message}`);
  if (!file || (profile.role !== "admin" && file.uploaded_by !== profile.id)) {
    return { error: "ไม่พบไฟล์หรือไม่มีสิทธิ์แก้ไขไฟล์นี้" };
  }
  const { data: category, error: categoryError } = await supabase.from(categoryTable).select("id").eq("id", categoryId).maybeSingle();
  if (categoryError) throw new Error(`ตรวจสอบหมวดหมู่ไม่สำเร็จ: ${categoryError.message}`);
  if (!category) return { error: "ไม่พบหมวดหมู่ที่เลือก" };

  const replacementFields = replacementPath
    ? {
        original_name: replacementName,
        stored_name: replacementPath,
        mime_type: replacementType.slice(0, kind === "media" ? 100 : 150) || "application/octet-stream",
        file_size: replacementSize,
      }
    : {};
  const { error } = kind === "media"
    ? await supabase.from("media_files").update({
        title,
        description: description || null,
        category_id: categoryId,
        ...replacementFields,
      }).eq("id", id)
    : await supabase.from("documents").update({
        title,
        description: description || null,
        category_id: categoryId,
        ...replacementFields,
        ...(replacementPath ? { extension: replacementExtension } : {}),
      }).eq("id", id);
  if (error) return { error: `บันทึกข้อมูลไฟล์ไม่สำเร็จ: ${error.message}` };

  let warning: string | undefined;
  if (replacementPath && file.stored_name !== replacementPath) {
    const { error: removeError } = await supabase.storage.from("library").remove([file.stored_name]);
    if (removeError) warning = `เปลี่ยนไฟล์แล้ว แต่ลบไฟล์ต้นฉบับเก่าไม่สำเร็จ: ${removeError.message}`;
  }

  revalidatePath(`/${kind}`);
  revalidatePath("/dashboard");
  return { saved: true, warning };
}

export async function deleteLibraryFile(formData: FormData) {
  const profile = await requireProfile();
  const kind = formData.get("kind") === "documents" ? "documents" : "media";
  const table = kind === "documents" ? "documents" : "media_files";
  const id = String(formData.get("id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) redirect(`/${kind}?error=${encodeURIComponent("ไฟล์ไม่ถูกต้อง")}`);

  const supabase = await createClient();
  const { data: file, error: findError } = await supabase
    .from(table)
    .select("id, uploaded_by, stored_name")
    .eq("id", id)
    .maybeSingle();
  if (findError) throw new Error(`โหลดข้อมูลไฟล์ไม่สำเร็จ: ${findError.message}`);
  if (!file || (profile.role !== "admin" && file.uploaded_by !== profile.id)) redirect(`/${kind}?error=${encodeURIComponent("ไม่มีสิทธิ์ลบไฟล์นี้")}`);

  const { error: storageError } = await supabase.storage.from("library").remove([file.stored_name]);
  if (storageError) throw new Error(`ลบไฟล์จากคลังจัดเก็บไม่สำเร็จ: ${storageError.message}`);

  const { error } = await supabase.from(table).delete().eq("id", id);
  if (error) throw new Error(`ลบข้อมูลไฟล์ไม่สำเร็จ: ${error.message}`);
  revalidatePath(`/${kind}`);
  revalidatePath("/dashboard");
  redirect(`/${kind}?deleted=1`);
}

export async function deleteSelectedLibraryFiles(
  kind: "media" | "documents",
  ids: string[],
): Promise<{ deleted?: number; error?: string }> {
  const profile = await requireProfile();
  if (
    (kind !== "media" && kind !== "documents")
    || !Array.isArray(ids)
    || ids.length < 1
    || ids.length > 10
    || ids.some((id) => typeof id !== "string" || !/^[0-9a-f-]{36}$/i.test(id))
    || new Set(ids).size !== ids.length
  ) {
    return { error: "เลือกไฟล์ 1–10 รายการเพื่อลบ" };
  }

  const table = kind === "documents" ? "documents" : "media_files";
  const supabase = await createClient();
  const { data: files, error: findError } = await supabase
    .from(table)
    .select("id, uploaded_by, stored_name")
    .in("id", ids);
  if (findError) throw new Error(`โหลดข้อมูลไฟล์ที่จะลบไม่สำเร็จ: ${findError.message}`);
  if (files.length !== ids.length) return { error: "มีไฟล์ที่ไม่พบหรือไม่สามารถลบได้ กรุณาเลือกใหม่" };
  if (profile.role !== "admin" && files.some((file) => file.uploaded_by !== profile.id)) {
    return { error: "ลบได้เฉพาะไฟล์ที่คุณเป็นผู้อัปโหลด" };
  }

  const { error: storageError } = await supabase.storage
    .from("library")
    .remove(files.map((file) => file.stored_name));
  if (storageError) throw new Error(`ลบไฟล์จากคลังจัดเก็บไม่สำเร็จ: ${storageError.message}`);

  const { data: deletedFiles, error } = await supabase.from(table).delete().in("id", ids).select("id");
  if (error) throw new Error(`ลบข้อมูลไฟล์ไม่สำเร็จ: ${error.message}`);
  if (deletedFiles.length !== ids.length) throw new Error("ลบไฟล์จากคลังจัดเก็บแล้ว แต่ลบข้อมูลบางรายการไม่สำเร็จ");

  revalidatePath(`/${kind}`);
  revalidatePath("/dashboard");
  return { deleted: deletedFiles.length };
}

export async function getBatchDownloadLinks(
  kind: "media" | "documents",
  ids: string[],
): Promise<{ files?: Array<{ name: string; url: string }>; error?: string }> {
  await requireProfile();
  if (!Array.isArray(ids) || ids.length < 1 || ids.length > 10 || ids.some((id) => !/^[0-9a-f-]{36}$/i.test(id))) {
    return { error: "เลือกไฟล์ 1–10 รายการเพื่อดาวน์โหลดเป็น ZIP" };
  }

  const supabase = await createClient();
  const result = kind === "media"
    ? await supabase.from("media_files").select("id,original_name,stored_name,file_size").in("id", ids)
    : await supabase.from("documents").select("id,original_name,stored_name,file_size").in("id", ids);
  if (result.error) throw new Error(`เตรียมไฟล์ดาวน์โหลดไม่สำเร็จ: ${result.error.message}`);
  if (result.data.length !== new Set(ids).size) return { error: "มีไฟล์ที่ไม่สามารถเข้าถึงได้ กรุณาเลือกใหม่" };
  if (result.data.reduce((total, file) => total + file.file_size, 0) > 150 * 1024 * 1024) {
    return { error: "ขนาดรวมเกิน 150 MB กรุณาเลือกไฟล์จำนวนน้อยลง" };
  }

  const { data: signedFiles, error: signedError } = await supabase.storage
    .from("library")
    .createSignedUrls(result.data.map((file) => file.stored_name), 120);
  if (signedError) throw new Error(`สร้างลิงก์ดาวน์โหลดไม่สำเร็จ: ${signedError.message}`);

  const signedUrlByPath = new Map<string, string>();
  for (const signedFile of signedFiles) {
    if (signedFile.error || !signedFile.path || !signedFile.signedUrl) {
      throw new Error(`สร้างลิงก์ดาวน์โหลดไม่สำเร็จ: ${signedFile.error ?? "ไม่พบลิงก์"}`);
    }
    signedUrlByPath.set(signedFile.path, signedFile.signedUrl);
  }
  const files = result.data.map((file) => {
    const url = signedUrlByPath.get(file.stored_name);
    if (!url) throw new Error(`ไม่พบลิงก์ดาวน์โหลด ${file.original_name}`);
    return { name: file.original_name, url };
  });
  return { files };
}
