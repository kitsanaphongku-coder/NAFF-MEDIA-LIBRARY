export type AppRole = "admin" | "staff";
export type LibraryStatus = "draft" | "published";

export type Profile = {
  id: string;
  email: string;
  name: string;
  role: AppRole;
  is_active: boolean;
};

export type Category = {
  id: number;
  name: string;
  description: string | null;
};

export type LibraryFile = {
  id: string;
  category_id: number;
  uploaded_by: string | null;
  status: LibraryStatus;
  title: string;
  description: string | null;
  original_name: string;
  stored_name: string;
  mime_type: string;
  file_size: number;
  created_at: string;
  updated_at?: string;
  category?: { name: string } | null;
};

export const MEDIA_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "video/mp4": "mp4",
};

export const DOCUMENT_EXTENSIONS = new Set([
  "pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "txt", "csv",
]);

export const MAX_UPLOAD_BYTES = 50 * 1024 * 1024;
