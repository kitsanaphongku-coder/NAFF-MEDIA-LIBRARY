import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

function safeDownloadName(value: string) {
  const name = value.replace(/[<>:"/\\|?*\u0000-\u001f\u007f]/g, "_").replace(/[. ]+$/g, "").trim();
  return name || "download";
}

function encodeFilename(value: string) {
  return encodeURIComponent(value).replace(/[!'()*]/g, (character) => (
    `%${character.charCodeAt(0).toString(16).toUpperCase()}`
  ));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ kind: string; id: string }> },
) {
  await requireProfile();
  const { kind, id } = await params;
  if ((kind !== "media" && kind !== "documents") || !/^[0-9a-f-]{36}$/i.test(id)) {
    return Response.json({ error: "ไฟล์ไม่ถูกต้อง" }, { status: 400 });
  }

  const supabase = await createClient();
  const result = kind === "media"
    ? await supabase.from("media_files").select("original_name,stored_name").eq("id", id).maybeSingle()
    : await supabase.from("documents").select("original_name,stored_name").eq("id", id).maybeSingle();
  if (result.error) throw new Error(`โหลดข้อมูลไฟล์เพื่อดาวน์โหลดไม่สำเร็จ: ${result.error.message}`);
  if (!result.data) return Response.json({ error: "ไม่พบไฟล์หรือคุณไม่มีสิทธิ์ดาวน์โหลด" }, { status: 404 });

  const { data, error } = await supabase.storage.from("library").createSignedUrl(result.data.stored_name, 120);
  if (error) throw new Error(`สร้างลิงก์ดาวน์โหลดไม่สำเร็จ: ${error.message}`);

  const fileResponse = await fetch(data.signedUrl, { cache: "no-store" });
  if (!fileResponse.ok || !fileResponse.body) {
    return Response.json({ error: "ดึงไฟล์จากพื้นที่จัดเก็บไม่สำเร็จ" }, { status: 502 });
  }

  const filename = safeDownloadName(result.data.original_name);
  const fallbackFilename = filename.replace(/[^\x20-\x7e]/g, "_").replace(/["\\]/g, "_");
  const headers = new Headers({
    "Content-Disposition": `attachment; filename="${fallbackFilename}"; filename*=UTF-8''${encodeFilename(filename)}`,
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  });
  const contentType = fileResponse.headers.get("content-type");
  const contentLength = fileResponse.headers.get("content-length");
  if (contentType) headers.set("Content-Type", contentType);
  if (contentLength) headers.set("Content-Length", contentLength);

  return new Response(fileResponse.body, { headers });
}
