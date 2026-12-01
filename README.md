# NAFF Media Library

## เวอร์ชันออนไลน์: Next.js + Supabase + Vercel

โฟลเดอร์ `web/` เป็นแอป Next.js สำหรับใช้งานบน Vercel และโฟลเดอร์ `supabase/` มี PostgreSQL schema, Row Level Security และ Storage policies สำหรับ Supabase เวอร์ชัน PHP/MySQL เดิมยังอยู่ในรากโครงการสำหรับใช้งานและอ้างอิงในเครื่อง แต่ข้อมูลและไฟล์ใน XAMPP จะไม่ถูกย้ายขึ้นออนไลน์อัตโนมัติ

วิธีติดตั้งและ deploy เวอร์ชันออนไลน์ดูที่ [web/README.md](./web/README.md) โดยตั้งค่า Vercel Root Directory เป็น `web` และตั้ง Supabase GitHub integration ให้ใช้ working directory `.` (ราก repository) เพื่อให้พบโฟลเดอร์ `supabase/`

---

ระบบจัดเก็บและจัดการสื่อประชาสัมพันธ์ บริษัท NAFF พัฒนาด้วย PHP 8.2+, MySQL/MariaDB, HTML, CSS, JavaScript และ Bootstrap 5 สำหรับใช้งานบน XAMPP

## ความสามารถ

- เข้าสู่ระบบ/ออกจากระบบ พร้อมบทบาทผู้ดูแลระบบและเจ้าหน้าที่; รหัสผ่านขั้นต่ำ 8 ตัวอักษร และผู้ดูแลระบบตั้งรหัสผ่านใหม่ให้ผู้ใช้ได้
- Dashboard แสดงจำนวนไฟล์ หมวดหมู่ ผู้ใช้ และไฟล์ล่าสุด
- จัดเก็บรูป JPG/PNG/WEBP, PDF และวิดีโอ MP4 ขนาดสูงสุด 50 MB ต่อไฟล์
- บันทึกสื่อและเอกสารเป็นแบบร่างก่อนเผยแพร่ได้; แบบร่างเห็นได้เฉพาะเจ้าของและผู้ดูแลระบบ
- ค้นหาชื่อ/รายละเอียด กรองหมวดหมู่และวันที่ พร้อมดูตัวอย่าง ดาวน์โหลด แก้ไข และลบสื่อ
- จัดเก็บเอกสาร PDF, Word, Excel, PowerPoint และ Text/CSV พร้อมหมวดหมู่เอกสารแยกจากหมวดหมู่สื่อ และกรองรายการตามหมวดหมู่หรือชนิดไฟล์
- ผู้ดูแลระบบจัดการหมวดหมู่สื่อ หมวดหมู่เอกสาร และบัญชีผู้ใช้ได้; เจ้าหน้าที่จัดการสื่อที่ตนอัปโหลด; หมวดหมู่เอกสารที่มีเอกสารใช้งานจะลบไม่ได้
- ตรวจ MIME จากเนื้อหาไฟล์, ใช้ PDO prepared statements, `password_hash`, CSRF token, ตรวจสิทธิ์ และ escape ข้อความก่อนแสดงผล
- ไฟล์จัดเก็บใน `uploads/` ซึ่งปิดการเข้าถึงโดยตรงผ่าน Apache; การดูและดาวน์โหลดต้องผ่าน endpoint ที่ยืนยันตัวตน

## ติดตั้งบน XAMPP

1. วางโฟลเดอร์โครงการไว้ที่ `C:\xampp\htdocs\naff-media-library` (หรือใช้ตำแหน่งนี้หากเปิดจาก Workspace ปัจจุบัน)
2. เปิด XAMPP Control Panel แล้ว Start `Apache` และ `MySQL`.
3. เปิด `http://localhost/phpmyadmin` เลือกแท็บ **Import** แล้วนำเข้าไฟล์ `database.sql` ในโครงการ ไฟล์นี้สร้างฐานข้อมูล `naff_media_library` และหมวดหมู่เริ่มต้นให้
4. ค่าเชื่อมต่อเริ่มต้นอยู่ใน `includes/bootstrap.php`: host `127.0.0.1`, database `naff_media_library`, user `root`, password ว่าง ซึ่งตรงกับ XAMPP ทั่วไป หากติดตั้ง MySQL ด้วยค่าอื่น ให้กำหนด environment variables `NAFF_DB_HOST`, `NAFF_DB_NAME`, `NAFF_DB_USER`, `NAFF_DB_PASS` ให้ Apache/PHP เห็น หรือแก้ค่า default ใน `db()` ก่อนใช้งาน
5. ตรวจว่า PHP เปิด extensions `pdo_mysql`, `fileinfo` และ `mbstring` (ใน `C:\xampp\php\php.ini` เอา `;` หน้ารายการ extension ออกถ้ายังปิดอยู่) แล้ว Restart Apache
6. ให้ Apache อ่าน `.htaccess` ได้ (`AllowOverride All`) และตรวจว่า `uploads/` เขียนไฟล์ได้ หาก Apache ปิดการใช้ `.htaccess` ให้เปิดใช้ก่อน เพราะกฎนี้จำเป็นต่อการป้องกันการเข้าถึงไฟล์อัปโหลดโดยตรง
7. ตั้งค่า `C:\xampp\php\php.ini` สำหรับอัปโหลดสูงสุด 50 MB โดยอย่างน้อยกำหนด `upload_max_filesize = 50M`, `post_max_size = 55M`, `max_file_uploads = 20` จากนั้น Restart Apache
8. เปิด `http://localhost/naff-media-library/`. ระบบจะพาไปหน้าสร้างบัญชีผู้ดูแลระบบครั้งแรก กำหนดรหัสผ่านอย่างน้อย 8 ตัวอักษร จากนั้นเข้าสู่ระบบได้
9. หลังสร้างผู้ดูแลแล้ว `setup.php` จะไม่อนุญาตให้สร้างบัญชีเพิ่ม การเพิ่มผู้ใช้และตั้งรหัสผ่านใหม่ทำได้จากเมนู **ผู้ใช้งาน** หากลืมรหัสผ่าน ให้ติดต่อผู้ดูแลระบบเพื่อเปลี่ยนรหัสผ่านให้ในหน้าจัดการผู้ใช้งาน ระบบยังไม่ได้ตั้งค่าอีเมลสำหรับรีเซ็ตรหัสผ่านอัตโนมัติ

> หากเป็นฐานข้อมูลเดิมที่ติดตั้งก่อนเพิ่มหมวดหมู่เอกสาร ให้นำเข้า `migrations/001_add_document_categories.sql` หนึ่งครั้งผ่าน phpMyAdmin ก่อนใช้งานหน้าเอกสาร ระบบจะกำหนดเอกสารเดิมให้อยู่ในหมวดหมู่ “ทั่วไป” ส่วนการติดตั้งใหม่ให้ใช้ `database.sql` ตามปกติและไม่ต้องรัน migration นี้

> หากเป็นฐานข้อมูลเดิม ให้นำเข้า `migrations/002_add_draft_status.sql` หนึ่งครั้งผ่าน phpMyAdmin ด้วย รายการเดิมจะยังเป็นรายการที่เผยแพร่แล้ว ส่วนการติดตั้งใหม่ให้ใช้ `database.sql` และไม่ต้องรัน migration นี้

> สำหรับการใช้งานจริงนอกเครื่องพัฒนา ควรใช้ HTTPS, สร้าง MySQL user เฉพาะฐานข้อมูลแทน root, ตั้งรหัสผ่านฐานข้อมูล และกำหนดสิทธิ์เขียน `uploads/` ให้เฉพาะบัญชีที่ Apache ใช้ ห้ามเปิดการเข้าถึงโฟลเดอร์ uploads โดยตรง

## โครงสร้างสำคัญ

- `database.sql` schema และหมวดหมู่เริ่มต้น
- `migrations/001_add_document_categories.sql` เพิ่มหมวดหมู่เอกสารให้ฐานข้อมูลที่ติดตั้งไว้ก่อนหน้า
- `migrations/002_add_draft_status.sql` เพิ่มสถานะร่าง/เผยแพร่ให้สื่อและเอกสาร
- `includes/bootstrap.php` การเชื่อมต่อฐานข้อมูล session, CSRF, ตรวจไฟล์ และ helper
- `assets/css/style.css`, `assets/js/app.js` ส่วนแสดงผลและ interaction
- `uploads/` ไฟล์ต้นฉบับ (ไม่ถูกติดตามด้วย URL โดยตรง)
- `setup.php` สร้างผู้ดูแลระบบคนแรก

## การแก้ปัญหา

- **เชื่อมต่อฐานข้อมูลไม่ได้:** ตรวจว่า MySQL ทำงานแล้ว นำเข้า `database.sql` แล้ว และค่าฐานข้อมูลตรงกับ `NAFF_DB_*` หรือค่าเริ่มต้น
- **อัปโหลดไม่ได้:** ตรวจ extension `fileinfo`, สิทธิ์เขียนโฟลเดอร์ `uploads/`, `upload_max_filesize`/`post_max_size` และค่า `MAX_UPLOAD_BYTES` ใน `includes/bootstrap.php`
- **เปิดหน้าแล้ว 500:** ตรวจ Apache error log และยืนยันว่า Apache รองรับ `.htaccess`/`AllowOverride All`
- **ตัวอักษรไทย/ฟอนต์:** ฐานข้อมูลใช้ `utf8mb4`; ฟอนต์และ Bootstrap โหลดจาก CDN จึงต้องมีอินเทอร์เน็ตเพื่อให้ได้รูปแบบครบ หากออฟไลน์ระบบยังใช้ฟอนต์สำรองได้

## สถานะการตรวจสอบ

ตรวจ syntax ของ PHP ทุกไฟล์ด้วย PHP CLI ที่มากับ XAMPP แล้ว ผลผ่าน ดูรายการตรวจสอบโดยละเอียดและกรณีทดสอบการทำงานได้ที่ [TESTING.md](TESTING.md) การทดสอบกับ MySQL และการใช้งานผ่าน Apache ต้องทำบนเครื่องที่เปิดบริการ XAMPP ตามขั้นตอนในเอกสารนั้น
