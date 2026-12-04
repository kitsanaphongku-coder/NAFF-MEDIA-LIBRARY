"use client";

import { useEffect, useState } from "react";
import { UploadForm } from "@/components/upload-form";
import type { Category } from "@/lib/types";

type UploadKind = "media" | "documents";

export function UploadTabs({
  mediaCategories,
  documentCategories,
}: {
  mediaCategories: Category[];
  documentCategories: Category[];
}) {
  const [activeKind, setActiveKind] = useState<UploadKind>("media");

  useEffect(() => {
    function syncTabWithHash() {
      if (window.location.hash === "#documents") setActiveKind("documents");
      if (window.location.hash === "#media") setActiveKind("media");
    }

    syncTabWithHash();
    window.addEventListener("hashchange", syncTabWithHash);
    return () => window.removeEventListener("hashchange", syncTabWithHash);
  }, []);

  function selectTab(kind: UploadKind) {
    setActiveKind(kind);
    window.history.replaceState(window.history.state, "", `#${kind}`);
  }

  return (
    <>
      <div className="library-tabs upload-tabs" role="tablist" aria-label="ประเภทไฟล์">
        <button
          className={`library-tab${activeKind === "media" ? " active" : ""}`}
          id="upload-tab-media"
          type="button"
          role="tab"
          aria-selected={activeKind === "media"}
          aria-controls="media"
          onClick={() => selectTab("media")}
        >
          สื่อ
        </button>
        <button
          className={`library-tab${activeKind === "documents" ? " active" : ""}`}
          id="upload-tab-documents"
          type="button"
          role="tab"
          aria-selected={activeKind === "documents"}
          aria-controls="documents"
          onClick={() => selectTab("documents")}
        >
          เอกสาร
        </button>
      </div>
      {activeKind === "media" ? (
        <section id="media" className="upload-section" role="tabpanel" aria-labelledby="upload-tab-media">
          <h2>อัปโหลดสื่อ</h2>
          <UploadForm kind="media" categories={mediaCategories} />
        </section>
      ) : (
        <section id="documents" className="upload-section" role="tabpanel" aria-labelledby="upload-tab-documents">
          <h2>อัปโหลดเอกสาร</h2>
          <UploadForm kind="documents" categories={documentCategories} />
        </section>
      )}
    </>
  );
}
