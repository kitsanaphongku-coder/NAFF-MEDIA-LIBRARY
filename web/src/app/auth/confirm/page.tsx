import Link from "next/link";
import Image from "next/image";
import { confirmPasswordRecovery } from "@/lib/actions/auth";

export default async function ConfirmRecoveryPage({
  searchParams,
}: {
  searchParams: Promise<{ token_hash?: string; type?: string }>;
}) {
  const { token_hash: tokenHash, type } = await searchParams;
  const isRecoveryLink = Boolean(tokenHash) && type === "recovery";

  return (
    <main className="auth-shell">
      <section className="auth-panel">
        <Image className="auth-logo" src="/naff-logo.png" alt="NAFF" width={104} height={104} priority />
        <p className="eyebrow">NAFF MEDIA LIBRARY</p>
        <h1>ยืนยันลิงก์รีเซ็ตรหัสผ่าน</h1>
        {isRecoveryLink ? (
          <>
            <p className="muted">กดปุ่มด้านล่างเพื่อยืนยันลิงก์และไปตั้งรหัสผ่านใหม่</p>
            <form action={confirmPasswordRecovery} className="form-stack">
              <input type="hidden" name="token_hash" value={tokenHash} />
              <button className="button button-primary button-wide" type="submit">ยืนยันและตั้งรหัสผ่านใหม่</button>
            </form>
          </>
        ) : (
          <>
            <div className="alert alert-error" role="alert">ลิงก์รีเซ็ตไม่ถูกต้องหรือหมดอายุแล้ว กรุณาขอลิงก์ใหม่</div>
            <Link className="button button-secondary button-wide" href="/forgot-password">ขอลิงก์รีเซ็ตใหม่</Link>
          </>
        )}
      </section>
    </main>
  );
}
