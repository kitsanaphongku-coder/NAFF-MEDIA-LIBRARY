import { LibraryPage } from "@/components/library-page";
import { requireProfile } from "@/lib/auth";

export default async function DocumentsPage({ searchParams }: { searchParams: Promise<{ q?: string; category?: string; status?: string; from?: string; to?: string; page?: string; saved?: string; error?: string }> }) {
  const profile = await requireProfile();
  return <LibraryPage kind="documents" profile={profile} searchParams={searchParams} />;
}
