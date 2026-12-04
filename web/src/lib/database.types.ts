import type { AppRole, LibraryStatus } from "@/lib/types";

type Table<Row> = {
  Row: Row & Record<string, unknown>;
  Insert: Partial<Row> & Record<string, unknown>;
  Update: Partial<Row> & Record<string, unknown>;
  Relationships: Array<{
    foreignKeyName: string;
    columns: string[];
    isOneToOne?: boolean;
    referencedRelation: string;
    referencedColumns: string[];
  }>;
};

type ProfileRow = {
  id: string;
  email: string;
  name: string;
  role: AppRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  last_seen: string;
};

type CategoryRow = {
  id: number;
  name: string;
  description: string | null;
  created_at: string;
};

type MediaRow = {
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
  updated_at: string;
};

type DocumentRow = Omit<MediaRow, "updated_at"> & {
  extension: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: Table<ProfileRow>;
      categories: Table<CategoryRow>;
      document_categories: Table<CategoryRow>;
      media_files: Table<MediaRow>;
      documents: Table<DocumentRow>;
    };
    Views: { [_ in never]: never };
    Functions: {
      is_active_user: { Args: Record<string, never>; Returns: boolean };
      is_admin: { Args: Record<string, never>; Returns: boolean };
      can_access_library_object: { Args: { object_name: string }; Returns: boolean };
      get_published_uploader_names: {
        Args: { p_uploader_ids: string[] };
        Returns: { id: string; name: string }[];
      };
    };
    Enums: {
      app_role: AppRole;
      library_status: LibraryStatus;
    };
    CompositeTypes: { [_ in never]: never };
  };
};
