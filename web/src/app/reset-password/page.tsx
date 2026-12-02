"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";

type RecoveryStatus = "checking" | "ready" | "invalid" | "complete";

export default function ResetPasswordPage() {
  const supabase = useMemo(() => createClient(), []);
  const [status, setStatus] = useState<RecoveryStatus>("checking");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error || !data.session) {
        setStatus("invalid");
        return;
      }
      window.history.replaceState(null, "", window.location.pathname);
      setStatus("ready");
    });

    return () => {
      active = false;
    };
  }, [supabase]);

  async function updatePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const formData = new FormData(event.currentTarget);
    const password = String(formData.get("password") ?? "");
    const confirmation = String(formData.get("confirmation") ?? "");

    if (password !== confirmation) {
      setMessage("รหัสผ่านทั้งสองช่องไม่ตรงกัน");
      return;
    }

    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      setMessage(`เปลี่ยนรหัสผ่านไม่สำเร็จ: ${error.message}`);
      setBusy(false);
      return;
    }

    const { error: signOutError } = await supabase.auth.signOut({ scope: "global" });
    setMessage(
      signOutError
        ? "เปลี่ยนรหัสผ่านแล้ว แต่ระบบออกจากระบบอุปกรณ์อื่นไม่สำเร็จ กรุณาตรวจสอบบัญชีใน Supabase"
        : "ตั้งรหัสผ่านใหม่สำเร็จแล้ว กรุณาเข้าสู่ระบบด้วยรหัสผ่านใหม่",
    );
    setStatus("complete");
    setBusy(false);
  }

  return (
    <main className="auth-shell">
      <section className="auth-panel">
        <Image className="auth-logo" src="/naff-logo.png" alt="NAFF" width={104} height={104} priority />
        <p className="eyebrow">NAFF MEDIA LIBRARY</p>
        <h1>ตั้งรหัสผ่านใหม่</h1>
        {status === "checking" && <p className="muted">กำลังตรวจสอบลิงก์...</p>}
        {status === "invalid" && (
          <>
            <div className="alert alert-error" role="alert">ลิงก์รีเซ็ตไม่ถูกต้องหรือหมดอายุแล้ว กรุณาขอลิงก์ใหม่</div>
            <Link className="button button-secondary button-wide" href="/forgot-password">ขอลิงก์รีเซ็ตใหม่</Link>
          </>
        )}
        {status === "ready" && (
          <form onSubmit={updatePassword} className="form-stack">
            <label>รหัสผ่านใหม่<input type="password" name="password" autoComplete="new-password" minLength={6} required /></label>
            <label>ยืนยันรหัสผ่านใหม่<input type="password" name="confirmation" autoComplete="new-password" minLength={6} required /></label>
            {message && <div className="alert alert-error" role="alert">{message}</div>}
            <button className="button button-primary button-wide" type="submit" disabled={busy}>
              {busy ? "กำลังบันทึก..." : "บันทึกรหัสผ่านใหม่"}
            </button>
          </form>
        )}
        {status === "complete" && (
          <>
            <div className="alert alert-success" role="status">{message}</div>
            <Link className="button button-primary button-wide" href="/login">ไปหน้าเข้าสู่ระบบ</Link>
          </>
        )}
      </section>
    </main>
  );
}
