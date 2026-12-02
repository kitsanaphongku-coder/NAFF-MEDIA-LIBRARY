import { createStaffUser, deleteUserAccount, resetUserPassword, updateUserAccess } from "@/lib/actions/users";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; saved?: string; passwordChanged?: string; deleted?: string }>;
}) {
  await requireAdmin();
  const { error, saved, passwordChanged, deleted } = await searchParams;
  const supabase = await createClient();
  const { data, error: queryError } = await supabase
    .from("profiles")
    .select("id,email,name,role,is_active,created_at,last_seen")
    .order("created_at", { ascending: false });
  if (queryError) throw new Error(`โหลดบัญชีผู้ใช้ไม่สำเร็จ: ${queryError.message}`);
  const users = (data ?? []) as Pick<Profile, "id" | "email" | "name" | "role" | "is_active">[];

  return (
    <>
      <section className="page-heading"><p className="eyebrow">ACCOUNT SETTINGS</p><h1>จัดการผู้ใช้งาน</h1><p className="muted">เพิ่มบัญชี กำหนดสิทธิ์ และตั้งรหัสผ่านใหม่</p></section>
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {saved && <div className="alert alert-success" role="status">บันทึกเรียบร้อยแล้ว</div>}
      {passwordChanged && <div className="alert alert-success" role="status">เปลี่ยนรหัสผ่านผู้ใช้เรียบร้อยแล้ว</div>}
      {deleted && <div className="alert alert-success" role="status">ลบบัญชีแล้ว โดยไฟล์และเอกสารยังคงอยู่</div>}
      <section className="panel form-panel">
        <div className="panel-heading"><div><h2>เพิ่มเจ้าหน้าที่</h2><p>บัญชีใหม่จะได้รับสิทธิ์เจ้าหน้าที่</p></div></div>
        <form action={createStaffUser} className="form-stack">
          <div className="form-grid">
            <label>ชื่อ<input name="name" maxLength={120} required /></label>
            <label>อีเมล<input type="email" name="email" maxLength={190} required /></label>
          </div>
          <label>รหัสผ่านชั่วคราว<input type="password" name="password" minLength={8} required /><span className="file-help">อย่างน้อย 8 ตัวอักษร ผู้ใช้เปลี่ยนรหัสผ่านภายหลังได้</span></label>
          <button className="button button-primary" type="submit">สร้างบัญชี</button>
        </form>
      </section>
      <section className="panel users-panel">
        <div className="panel-heading"><div><h2>บัญชีทั้งหมด</h2><p>{users.length} บัญชี</p></div></div>
        <div className="table-wrap"><table><thead><tr><th>ชื่อ / อีเมล</th><th>สิทธิ์</th><th>สถานะ</th><th>บันทึก</th></tr></thead><tbody>
          {users.map((user) => (
            <tr key={user.id}>
              <td>
                <strong>{user.name}</strong><small>{user.email}</small>
                <details className="inline-edit">
                  <summary>เปลี่ยนรหัสผ่าน</summary>
                  <form action={resetUserPassword} className="form-stack">
                    <input type="hidden" name="id" value={user.id} />
                    <label>รหัสผ่านใหม่<input type="password" name="password" autoComplete="new-password" minLength={8} required /></label>
                    <label>ยืนยันรหัสผ่านใหม่<input type="password" name="confirmation" autoComplete="new-password" minLength={8} required /></label>
                    <p className="file-help">แจ้งรหัสผ่านใหม่ให้ผู้ใช้ผ่านช่องทางส่วนตัว</p>
                    <button className="button button-secondary button-small" type="submit">ตั้งรหัสผ่านใหม่</button>
                  </form>
                </details>
                <details className="inline-edit">
                  <summary>ลบบัญชี</summary>
                  <p className="file-help">ลบถาวรและย้อนกลับไม่ได้ ไฟล์และเอกสารจะยังอยู่ แต่ข้อมูลผู้อัปโหลดจะถูกล้าง พิมพ์อีเมลบัญชีเพื่อยืนยัน</p>
                  <form action={deleteUserAccount} className="form-stack">
                    <input type="hidden" name="id" value={user.id} />
                    <label>อีเมลยืนยัน<input type="email" name="confirmation_email" autoComplete="off" required /></label>
                    <button className="button button-danger button-small" type="submit">ยืนยันลบบัญชี</button>
                  </form>
                </details>
              </td>
              <td><form action={updateUserAccess} className="row-actions">
                <input type="hidden" name="id" value={user.id} />
                <select name="role" defaultValue={user.role} aria-label={`สิทธิ์ ${user.email}`}><option value="staff">เจ้าหน้าที่</option><option value="admin">ผู้ดูแลระบบ</option></select>
                <select name="is_active" defaultValue={String(user.is_active)} aria-label={`สถานะ ${user.email}`}><option value="true">เปิดใช้งาน</option><option value="false">ปิดใช้งาน</option></select>
                <button className="button button-secondary button-small" type="submit">บันทึก</button>
              </form></td>
              <td>{user.is_active ? "ใช้งานได้" : "ปิดใช้งาน"}</td>
              <td>{user.role === "admin" ? "ผู้ดูแล" : "เจ้าหน้าที่"}</td>
            </tr>
          ))}
          {!users.length && <tr><td colSpan={4}>ยังไม่มีผู้ใช้</td></tr>}
        </tbody></table></div>
      </section>
    </>
  );
}
