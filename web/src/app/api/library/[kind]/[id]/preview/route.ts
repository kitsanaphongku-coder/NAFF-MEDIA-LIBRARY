import { getProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ kind: string; id: string }> },
) {
  const profile = await getProfile();
  if (!profile) return Response.json({ error: "กรุณาเข้าสู่ระบบใหม่" }, { status: 401 });

  const { kind, id } = await params;
  if ((kind !== "media" && kind !== "documents") || !/^[0-9a-f-]{36}$/i.test(id)) {
    return Response.json({ error: "ไฟล์วิดีโอไม่ถูกต้อง" }, { status: 400 });
  }

  const supabase = await createClient();
  const result = kind === "media"
    ? await supabase.from("media_files").select("stored_name,mime_type").eq("id", id).maybeSingle()
    : await supabase.from("documents").select("stored_name,mime_type").eq("id", id).maybeSingle();
  if (result.error) throw new Error(`โหลดข้อมูลวิดีโอไม่สำเร็จ: ${result.error.message}`);
  if (!result.data || !result.data.mime_type.startsWith("video/")) {
    return Response.json({ error: "ไม่พบวิดีโอหรือคุณไม่มีสิทธิ์เปิดดู" }, { status: 404 });
  }

  const { data, error } = await supabase.storage
    .from("library")
    .createSignedUrl(result.data.stored_name, 60);
  if (error) throw new Error(`สร้างลิงก์วิดีโอไม่สำเร็จ: ${error.message}`);

  const upstreamHeaders = new Headers();
  const range = request.headers.get("range");
  const ifRange = request.headers.get("if-range");
  if (range) upstreamHeaders.set("Range", range);
  if (ifRange) upstreamHeaders.set("If-Range", ifRange);
  const fileResponse = await fetch(data.signedUrl, {
    headers: upstreamHeaders,
    cache: "no-store",
  });
  if ((!fileResponse.ok && fileResponse.status !== 416) || (!fileResponse.body && fileResponse.status !== 416)) {
    return Response.json({ error: "ดึงวิดีโอจากพื้นที่จัดเก็บไม่สำเร็จ" }, { status: 502 });
  }

  const headers = new Headers({
    "Content-Type": result.data.mime_type,
    "Accept-Ranges": "bytes",
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  });
  for (const header of ["content-length", "content-range", "etag", "last-modified"]) {
    const value = fileResponse.headers.get(header);
    if (value) headers.set(header, value);
  }
  return new Response(fileResponse.body, { status: fileResponse.status, headers });
}
