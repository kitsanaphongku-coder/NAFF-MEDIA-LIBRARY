import Link from "next/link";
import Image from "next/image";
import { requestPasswordReset } from "@/lib/actions/auth";

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; sent?: string }>;
}) {
  const { error, sent } = await searchParams;

  return (
    <main className="auth-shell">
      <section className="auth-panel">
        <Image className="auth-logo" src="/naff-logo.png" alt="NAFF" width={104} height={104} priority />
        <p className="eyebrow">NAFF MEDIA LIBRARY</p>
        <h1>รีเซ็ตรหัสผ่าน</h1>
        <p className="muted">กรอกอีเมลบัญชีของคุณเพื่อรับลิงก์ตั้งรหัสผ่านใหม่</p>
        {error && <div className="alert alert-error" role="alert">{error}</div>}
        {sent && <div className="alert alert-success" role="status">หากอีเมลนี้มีบัญชีอยู่ จะมีลิงก์รีเซ็ตรหัสผ่านส่งไปให้</div>}
        <form action={requestPasswordReset} className="form-stack">
          <label>อีเมล<input type="email" name="email" autoComplete="email" required /></label>
          <button className="button button-primary button-wide" type="submit">ส่งลิงก์รีเซ็ต</button>
        </form>
        <p className="muted small"><Link className="text-link" href="/login">กลับไปหน้าเข้าสู่ระบบ</Link></p>
      </section>
    </main>
  );
}
