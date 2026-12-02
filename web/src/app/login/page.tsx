import { redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { signIn } from "@/lib/actions/auth";
import { getProfile } from "@/lib/auth";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (await getProfile()) redirect("/dashboard");
  const { error } = await searchParams;

  return (
    <main className="auth-shell">
      <section className="auth-panel">
        <Image className="auth-logo" src="/naff-logo.png" alt="NAFF" width={104} height={104} priority />
        <p className="eyebrow">NAFF MEDIA LIBRARY</p>
        <h1>เข้าสู่ระบบ</h1>
        <p className="muted">จัดการสื่อประชาสัมพันธ์ของ NAFF ในที่เดียว</p>
        {error && <div className="alert alert-error" role="alert">{error}</div>}
        <form action={signIn} className="form-stack">
          <label>อีเมล<input type="email" name="email" autoComplete="username" required /></label>
          <label>รหัสผ่าน<input type="password" name="password" autoComplete="current-password" required /></label>
          <button className="button button-primary button-wide" type="submit">เข้าสู่ระบบ <span aria-hidden="true">→</span></button>
        </form>
        <p className="muted small"><Link className="text-link" href="/forgot-password">ลืมรหัสผ่าน?</Link></p>
        <p className="muted small">หากยังไม่มีบัญชี ให้ติดต่อผู้ดูแลระบบ</p>
      </section>
    </main>
  );
}
