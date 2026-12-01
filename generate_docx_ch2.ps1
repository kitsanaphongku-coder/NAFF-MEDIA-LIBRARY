param(
    [string]$OutputDir = "C:\xampp\htdocs\naff-media-library\naff_13-11-69",
    [string]$DocxName = "บทที่_2_ทฤษฎีและงานวิจัยที่เกี่ยวข้อง.docx"
)

Add-Type -AssemblyName System.IO.Compression.FileSystem

$buildDir = Join-Path $OutputDir "_temp_docx_b2_fixed"
if (Test-Path $buildDir) { Remove-Item -Recurse -Force $buildDir }
New-Item -ItemType Directory -Force -Path $buildDir | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $buildDir "_rels") | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $buildDir "word") | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $buildDir "word\_rels") | Out-Null

# [Content_Types].xml
$contentTypes = @'
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>
'@
[System.IO.File]::WriteAllText((Join-Path $buildDir "[Content_Types].xml"), $contentTypes, [System.Text.Encoding]::UTF8)

# _rels/.rels
$rootRels = @'
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>
'@
[System.IO.File]::WriteAllText((Join-Path $buildDir "_rels\.rels"), $rootRels, [System.Text.Encoding]::UTF8)

# word/_rels/document.xml.rels
$docRels = @'
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"/>
'@
[System.IO.File]::WriteAllText((Join-Path $buildDir "word\_rels\document.xml.rels"), $docRels, [System.Text.Encoding]::UTF8)

$docXml = @'
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <!-- Chapter Title -->
    <w:p>
      <w:pPr><w:jc w:val="center"/><w:spacing w:after="120"/></w:pPr>
      <w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:b/><w:sz w:val="36"/><w:szCs w:val="36"/></w:rPr><w:t>บทที่ 2</w:t></w:r>
    </w:p>
    <w:p>
      <w:pPr><w:jc w:val="center"/><w:spacing w:after="360"/></w:pPr>
      <w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:b/><w:sz w:val="36"/><w:szCs w:val="36"/></w:rPr><w:t>ทฤษฎีและงานวิจัยที่เกี่ยวข้อง</w:t></w:r>
    </w:p>

    <!-- Intro -->
    <w:p>
      <w:pPr><w:jc w:val="both"/><w:ind w:firstLine="720"/><w:spacing w:line="360" w:lineRule="auto" w:after="160"/></w:pPr>
      <w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>ในการวิเคราะห์ ออกแบบ และพัฒนาระบบคลังสื่อประชาสัมพันธ์ (NAFF Media Library) คณะผู้จัดทำได้ศึกษาแนวคิด ทฤษฎี เครื่องมือ และงานวิจัยที่เกี่ยวข้อง เพื่อใช้เป็นพื้นฐานในการกำหนดขอบเขต ออกแบบระบบ และเลือกเทคโนโลยีให้เหมาะสมกับการบริหารจัดการ การจัดเก็บ การค้นหา และการเผยแพร่สื่อประชาสัมพันธ์ โดยครอบคลุมประเด็นต่าง ๆ ดังนี้</w:t></w:r>
    </w:p>
    <w:p><w:pPr><w:jc w:val="left"/><w:ind w:left="1440"/><w:spacing w:line="360" w:lineRule="auto" w:after="40"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>2.1 การจัดการสื่อประชาสัมพันธ์และทรัพยากรดิจิทัลในองค์กร</w:t></w:r></w:p>
    <w:p><w:pPr><w:jc w:val="left"/><w:ind w:left="1440"/><w:spacing w:line="360" w:lineRule="auto" w:after="40"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>2.2 เว็บแอปพลิเคชัน</w:t></w:r></w:p>
    <w:p><w:pPr><w:jc w:val="left"/><w:ind w:left="1440"/><w:spacing w:line="360" w:lineRule="auto" w:after="40"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>2.3 วงจรการพัฒนาระบบงาน</w:t></w:r></w:p>
    <w:p><w:pPr><w:jc w:val="left"/><w:ind w:left="1440"/><w:spacing w:line="360" w:lineRule="auto" w:after="40"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>2.4 หลักการออกแบบเว็บไซต์</w:t></w:r></w:p>
    <w:p><w:pPr><w:jc w:val="left"/><w:ind w:left="1440"/><w:spacing w:line="360" w:lineRule="auto" w:after="40"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>2.5 เครื่องมือและภาษาที่ใช้ในการพัฒนาระบบ</w:t></w:r></w:p>
    <w:p><w:pPr><w:jc w:val="left"/><w:ind w:left="1440"/><w:spacing w:line="360" w:lineRule="auto" w:after="240"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>2.6 งานวิจัยที่เกี่ยวข้อง</w:t></w:r></w:p>

    <!-- 2.1 -->
    <w:p>
      <w:pPr><w:jc w:val="left"/><w:spacing w:before="240" w:after="100"/></w:pPr>
      <w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>2.1 การจัดการสื่อประชาสัมพันธ์และทรัพยากรดิจิทัลในองค์กร (Digital Asset and Media Management)</w:t></w:r>
    </w:p>
    <w:p>
      <w:pPr><w:jc w:val="both"/><w:ind w:firstLine="720"/><w:spacing w:line="360" w:lineRule="auto" w:after="120"/></w:pPr>
      <w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>มีผู้ให้ความหมายและอธิบายแนวคิดเกี่ยวกับการจัดการสื่อและทรัพยากรดิจิทัล ดังนี้</w:t></w:r>
    </w:p>
    <w:p>
      <w:pPr><w:jc w:val="both"/><w:ind w:firstLine="720"/><w:spacing w:line="360" w:lineRule="auto" w:after="120"/></w:pPr>
      <w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>การจัดการสื่อประชาสัมพันธ์และทรัพยากรดิจิทัล (Digital Asset Management: DAM) คือ กระบวนการรวบรวม จัดระเบียบ จัดเก็บ สงวนรักษา และส่งมอบไฟล์ข้อมูลดิจิทัลที่มีมูลค่าขององค์กร เช่น ไฟล์รูปภาพกราฟิก ภาพถ่ายผลิตภัณฑ์ วิดีโอประชาสัมพันธ์ และเอกสารเผยแพร่ต่าง ๆ โดยจัดเก็บไว้ในศูนย์กลางเดียวเพื่อให้บุคลากรสามารถเข้าถึง ค้นหา และนำไปใช้งานได้อย่างมีประสิทธิภาพ การจัดการสื่อดิจิทัลในองค์กรยุคใหม่ไม่ได้จำกัดอยู่เพียงแค่การบันทึกไฟล์ลงในไดรฟ์จัดเก็บข้อมูล แต่ครอบคลุมถึงการกำหนดข้อมูลอภิพันธุ์ (Metadata) เพื่อระบุรายละเอียดของไฟล์ การจัดหมวดหมู่ และการควบคุมวงจรชีวิตของสื่อตั้งแต่การสร้างสรรค์ไปจนถึงการเผยแพร่</w:t></w:r>
    </w:p>
    <w:p>
      <w:pPr><w:jc w:val="both"/><w:ind w:firstLine="720"/><w:spacing w:line="360" w:lineRule="auto" w:after="160"/></w:pPr>
      <w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>ในบริบทของการดำเนินงานด้านสื่อประชาสัมพันธ์ขององค์กร มีการผลิตและนำเข้าไฟล์สื่อปริมาณมหาศาลในแต่ละวัน หากขาดระบบบริหารจัดการที่ดีจะก่อให้เกิดปัญหาไฟล์กระจัดกระจาย การค้นหาไฟล์เดิมทำได้ยาก เกิดความซ้ำซ้อนในการผลิตสื่อ และเสี่ยงต่อการนำไฟล์ที่ไม่เป็นปัจจุบันหรือไฟล์ที่ยังไม่ผ่านการตรวจสอบความถูกต้องไปใช้งาน การนำระบบคลังสื่อดิจิทัลเข้ามาประยุกต์ใช้จะช่วยสร้างมาตรฐานในการจัดเก็บ มีระบบสืบค้นที่แม่นยำ และช่วยให้การทำงานร่วมกันระหว่างผู้ปฏิบัติงานมีความคล่องตัวสูงขึ้น สำหรับโครงงานนี้ คณะผู้จัดทำนำแนวคิดการจัดการสื่อดิจิทัลมาประยุกต์ใช้กับการพัฒนาเว็บไซต์ส่วนกลาง NAFF Media Library เพื่อรองรับการจัดเก็บไฟล์ภาพ วิดีโอ และเอกสารอย่างเป็นระบบ</w:t></w:r>
    </w:p>

    <!-- 2.1.1 -->
    <w:p>
      <w:pPr><w:jc w:val="left"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:before="120" w:after="80"/></w:pPr>
      <w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>2.1.1 ประเภทของสื่อประชาสัมพันธ์ดิจิทัล</w:t></w:r>
    </w:p>
    <w:p>
      <w:pPr><w:jc w:val="both"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:after="80"/></w:pPr>
      <w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>สื่อประชาสัมพันธ์ที่ใช้ในการดำเนินงานขององค์กรสามารถแบ่งออกได้หลายประเภทตามคุณลักษณะและการนำไปใช้งาน ดังนี้</w:t></w:r>
    </w:p>
    <w:p>
      <w:pPr><w:jc w:val="both"/><w:ind w:left="1440"/><w:spacing w:line="360" w:lineRule="auto" w:after="60"/></w:pPr>
      <w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>1. สื่อประเภทภาพนิ่งและกราฟิก (Images &amp; Graphic Designs): </w:t></w:r>
      <w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>เป็นสื่อที่ใช้บ่อยที่สุด เช่น ภาพถ่ายสินค้า ภาพแบนเนอร์โปรโมชัน โปสเตอร์ประชาสัมพันธ์ และอินโฟกราฟิก มักอยู่ในรูปแบบไฟล์ JPG, PNG หรือ WebP ซึ่งต้องการการแสดงตัวอย่างที่คมชัดและรวดเร็ว</w:t></w:r>
    </w:p>
    <w:p>
      <w:pPr><w:jc w:val="both"/><w:ind w:left="1440"/><w:spacing w:line="360" w:lineRule="auto" w:after="60"/></w:pPr>
      <w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>2. สื่อประเภทวิดีโอและภาพเคลื่อนไหว (Video &amp; Motion Graphics): </w:t></w:r>
      <w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>สื่อวิดีโอคลิปสั้น วิดีโอแนะนำสินค้า หรือคลิปประชาสัมพันธ์กิจกรรมองค์กร มักอยู่ในรูปแบบไฟล์ MP4 ซึ่งเป็นไฟล์ขนาดใหญ่ที่ต้องมีระบบการจัดเก็บและแสดงตัวอย่าง (Video Player Preview) ที่มีเสถียรภาพ</w:t></w:r>
    </w:p>
    <w:p>
      <w:pPr><w:jc w:val="both"/><w:ind w:left="1440"/><w:spacing w:line="360" w:lineRule="auto" w:after="160"/></w:pPr>
      <w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>3. สื่อประเภทเอกสารและสิ่งพิมพ์ดิจิทัล (Digital Documents): </w:t></w:r>
      <w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>เอกสารโบรชัวร์ คู่มือการใช้งาน แคตตาล็อกสินค้า หรือเอกสารข่าวประชาสัมพันธ์ มักจัดเก็บในรูปแบบไฟล์ PDF เพื่อความสะดวกในการดาวน์โหลดและพิมพ์ใช้งาน</w:t></w:r>
    </w:p>

    <!-- 2.1.2 -->
    <w:p>
      <w:pPr><w:jc w:val="left"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:before="120" w:after="80"/></w:pPr>
      <w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>2.1.2 องค์ประกอบของการจัดการคลังสื่อประชาสัมพันธ์</w:t></w:r>
    </w:p>
    <w:p>
      <w:pPr><w:jc w:val="both"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:after="80"/></w:pPr>
      <w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>การบริหารจัดการคลังสื่อประชาสัมพันธ์ให้เกิดประสิทธิภาพสูงสุด ประกอบด้วยองค์ประกอบสำคัญ ดังนี้</w:t></w:r>
    </w:p>
    <w:p><w:pPr><w:jc w:val="both"/><w:ind w:left="1440"/><w:spacing w:line="360" w:lineRule="auto" w:after="40"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>1. ผู้ดูแลระบบ (System Administrator): </w:t></w:r><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>บุคลากรผู้รับผิดชอบการดูแลระบบโดยรวม การอัปโหลดไฟล์ การจัดหมวดหมู่ การตรวจสอบความถูกต้องของสื่อ และการกำหนดสิทธิ์การใช้งาน</w:t></w:r></w:p>
    <w:p><w:pPr><w:jc w:val="both"/><w:ind w:left="1440"/><w:spacing w:line="360" w:lineRule="auto" w:after="40"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>2. ผู้ใช้งานหรือเจ้าหน้าที่ (General Users / Staff): </w:t></w:r><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>บุคลากรภายในองค์กรที่ต้องการสืบค้น ดูตัวอย่าง และดาวน์โหลดไฟล์สื่อประชาสัมพันธ์ไปใช้งานตามภารกิจ</w:t></w:r></w:p>
    <w:p><w:pPr><w:jc w:val="both"/><w:ind w:left="1440"/><w:spacing w:line="360" w:lineRule="auto" w:after="40"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>3. ระบบจัดเก็บและจำแนกหมวดหมู่ (Storage &amp; Categorization System): </w:t></w:r><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>ระบบที่ทำหน้าที่จัดกลุ่มไฟล์ตามประเภท แคมเปญ หรือช่วงเวลา เพื่อความเป็นระเบียบ</w:t></w:r></w:p>
    <w:p><w:pPr><w:jc w:val="both"/><w:ind w:left="1440"/><w:spacing w:line="360" w:lineRule="auto" w:after="40"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>4. ระบบสืบค้นสารสนเทศ (Search &amp; Retrieval System): </w:t></w:r><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>กลไกการค้นหาไฟล์ด้วยคำสำคัญ (Keyword) ร่วมกับการกรองตามประเภทของสื่อ เพื่อความสะดวกรวดเร็ว</w:t></w:r></w:p>
    <w:p><w:pPr><w:jc w:val="both"/><w:ind w:left="1440"/><w:spacing w:line="360" w:lineRule="auto" w:after="160"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>5. ระบบแสดงตัวอย่างสื่อ (Media Preview System): </w:t></w:r><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>ส่วนแสดงผลตัวอย่างภาพหรือวิดีโอบนหน้าเว็บก่อนดาวน์โหลด เพื่อให้ผู้ใช้มั่นใจว่าได้ไฟล์ที่ถูกต้องตรงความต้องการ</w:t></w:r></w:p>

    <!-- 2.2 -->
    <w:p>
      <w:pPr><w:jc w:val="left"/><w:spacing w:before="240" w:after="100"/></w:pPr>
      <w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>2.2 เว็บแอปพลิเคชัน (Web Application)</w:t></w:r>
    </w:p>
    <w:p>
      <w:pPr><w:jc w:val="both"/><w:ind w:firstLine="720"/><w:spacing w:line="360" w:lineRule="auto" w:after="120"/></w:pPr>
      <w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>เว็บแอปพลิเคชัน (Web Application) เป็นโปรแกรมประยุกต์ที่ถูกพัฒนาขึ้นเพื่อให้สามารถใช้งานผ่านเว็บเบราว์เซอร์บนเครือข่ายอินเทอร์เน็ตหรืออินทราเน็ต โดยผู้ใช้งานไม่จำเป็นต้องติดตั้งโปรแกรมเพิ่มเติมลงบนอุปกรณ์ สามารถเข้าใช้งานระบบได้ผ่านคอมพิวเตอร์และอุปกรณ์ต่าง ๆ ซึ่งช่วยเพิ่มความสะดวกในการเข้าถึงข้อมูลและการทำงานร่วมกัน</w:t></w:r>
    </w:p>
    <w:p>
      <w:pPr><w:jc w:val="both"/><w:ind w:firstLine="720"/><w:spacing w:line="360" w:lineRule="auto" w:after="120"/></w:pPr>
      <w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>เว็บแอปพลิเคชันถูกนำมาใช้พัฒนาระบบคลังสื่อประชาสัมพันธ์เพื่อรองรับการทำงานส่วนกลาง การอัปโหลดไฟล์ การจัดเก็บข้อมูล และการค้นหาไฟล์ผ่านเครือข่าย โดยโครงสร้างการทำงานของเว็บแอปพลิเคชันสามารถแบ่งออกได้เป็น 3 ส่วนหลัก ดังนี้</w:t></w:r>
    </w:p>
    <w:p><w:pPr><w:jc w:val="left"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:before="60" w:after="40"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>2.2.1 ส่วนแสดงผลหน้าจอผู้ใช้งาน (Frontend)</w:t></w:r></w:p>
    <w:p><w:pPr><w:jc w:val="both"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:after="80"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>เป็นส่วนที่ใช้สำหรับแสดงผลข้อมูลต่าง ๆ บนหน้าเว็บไซต์เพื่อให้ผู้ใช้งานสามารถโต้ตอบกับระบบได้ เช่น หน้าเข้าสู่ระบบ หน้าหลักสำหรับแสดงคลังสื่อ กล่องค้นหาไฟล์ หน้าต่างแสดงตัวอย่างสื่อ (Modal Preview) และหน้าดาวน์โหลดไฟล์ โดยส่วน Frontend จะเน้นการออกแบบส่วนติดต่อผู้ใช้งาน (User Interface : UI) และประสบการณ์การใช้งาน (User Experience : UX) เพื่อให้ผู้ใช้งานสามารถค้นหาและเข้าถึงสื่อได้อย่างสะดวก รวดเร็ว และไม่ซับซ้อน</w:t></w:r></w:p>
    <w:p><w:pPr><w:jc w:val="left"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:before="60" w:after="40"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>2.2.2 ส่วนประมวลผลระบบ (Backend)</w:t></w:r></w:p>
    <w:p><w:pPr><w:jc w:val="both"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:after="80"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>เป็นส่วนที่ใช้ควบคุมการทำงานเบื้องหลังของระบบทั้งหมด เช่น การตรวจสอบสิทธิ์การเข้าสู่ระบบ การจัดการการอัปโหลดไฟล์สื่อขึ้นสู่เซิร์ฟเวอร์ การตรวจสอบนามสกุลและขนาดไฟล์ การควบคุมสิทธิ์การเข้าถึงข้อมูลระหว่าง Admin และ User โดยส่วน Backend จะทำหน้าที่เชื่อมต่อระหว่างหน้าเว็บกับฐานข้อมูล และตรวจสอบความถูกต้องของข้อมูลก่อนบันทึกหรือส่งออกไปแสดงผล</w:t></w:r></w:p>
    <w:p><w:pPr><w:jc w:val="left"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:before="60" w:after="40"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>2.2.3 ระบบฐานข้อมูล (Database)</w:t></w:r></w:p>
    <w:p><w:pPr><w:jc w:val="both"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:after="160"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>เป็นส่วนที่ใช้สำหรับจัดเก็บข้อมูลที่มีโครงสร้างทั้งหมดภายในระบบ เช่น ข้อมูลบัญชีผู้ใช้ ข้อมูลหมวดหมู่สื่อ ข้อมูลชื่อไฟล์ ขนาดไฟล์ ชนิดไฟล์ และที่อยู่จัดเก็บไฟล์ (File Path) โดยฐานข้อมูลช่วยให้ระบบสามารถค้นหาและเรียกดูข้อมูลได้อย่างรวดเร็ว ถูกต้อง และลดความซ้ำซ้อนของข้อมูลภายในระบบ</w:t></w:r></w:p>

    <!-- 2.3 -->
    <w:p>
      <w:pPr><w:jc w:val="left"/><w:spacing w:before="240" w:after="100"/></w:pPr>
      <w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>2.3 วงจรการพัฒนาระบบงาน (System Development Life Cycle : SDLC)</w:t></w:r>
    </w:p>
    <w:p>
      <w:pPr><w:jc w:val="both"/><w:ind w:firstLine="720"/><w:spacing w:line="360" w:lineRule="auto" w:after="120"/></w:pPr>
      <w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>โอภาส เอี่ยมสิริวงศ์ (2566) อธิบายว่า วงจรการพัฒนาระบบ (System Development Life Cycle : SDLC) เป็นแนวทางหรือกระบวนการในการพัฒนาระบบสารสนเทศอย่างเป็นขั้นตอน ตั้งแต่การศึกษาปัญหาและความต้องการของผู้ใช้งาน การวิเคราะห์และออกแบบระบบ การพัฒนาระบบ การทดสอบระบบ ไปจนถึงการนำระบบไปใช้งานและบำรุงรักษาระบบ เพื่อให้ระบบที่พัฒนาขึ้นสามารถทำงานได้อย่างมีประสิทธิภาพ ถูกต้อง และตรงตามวัตถุประสงค์ที่กำหนดไว้ นอกจากนี้ SDLC ยังช่วยลดข้อผิดพลาดในการพัฒนาระบบ เพิ่มความเป็นระเบียบในการดำเนินงาน และช่วยให้สามารถตรวจสอบหรือปรับปรุงระบบในอนาคตได้ง่ายยิ่งขึ้น</w:t></w:r>
    </w:p>
    <w:p><w:pPr><w:jc w:val="left"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:before="60" w:after="40"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>2.3.1 การวางแผนระบบ (Planning)</w:t></w:r></w:p>
    <w:p><w:pPr><w:jc w:val="both"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:after="80"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>การวางแผนระบบเป็นขั้นตอนแรกของการพัฒนาระบบ โดยเป็นการศึกษาปัญหา ความต้องการ และความเป็นไปได้ของระบบก่อนเริ่มพัฒนา ในขั้นตอนนี้ผู้จัดทำได้ศึกษาปัญหาของการจัดการไฟล์สื่อประชาสัมพันธ์ในรูปแบบเดิม เช่น ไฟล์ภาพ วิดีโอ และเอกสารกระจัดกระจาย การค้นหาไฟล์เดิมใช้เวลานาน และไม่มีระบบส่วนกลางในการจัดเก็บ จากปัญหาดังกล่าว คณะผู้จัดทำได้กำหนดแนวทางพัฒนาระบบคลังสื่อประชาสัมพันธ์ (NAFF Media Library) ขึ้นเป็นศูนย์กลางในการจัดเก็บ ค้นหา แสดงตัวอย่าง และดาวน์โหลดไฟล์สื่อ โดยกำหนดกลุ่มผู้ใช้งานเป็น 2 กลุ่ม ได้แก่ ผู้ดูแลระบบ (Admin) และเจ้าหน้าที่ทั่วไป (User)</w:t></w:r></w:p>

    <w:p><w:pPr><w:jc w:val="left"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:before="60" w:after="40"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>2.3.2 การวิเคราะห์ระบบ (Analysis)</w:t></w:r></w:p>
    <w:p><w:pPr><w:jc w:val="both"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:after="80"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>การวิเคราะห์ระบบเป็นขั้นตอนการศึกษารายละเอียดการทำงานของระบบ และวิเคราะห์ความต้องการของผู้ใช้งานแต่ละประเภท เพื่อนำข้อมูลที่ได้ไปใช้ในการออกแบบระบบให้ตรงกับการใช้งานจริง ผู้จัดทำได้วิเคราะห์ความต้องการด้านการใช้งาน (Functional Requirements) เช่น ระบบการล็อกอินยืนยันตัวตน ระบบอัปโหลดและจัดการไฟล์ของผู้ดูแลระบบ ระบบค้นหาไฟล์ด้วยคำสำคัญและตัวกรองหมวดหมู่ และระบบแสดงตัวอย่างไฟล์ก่อนดาวน์โหลดของผู้ใช้งานทั่วไป</w:t></w:r></w:p>

    <w:p><w:pPr><w:jc w:val="left"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:before="60" w:after="40"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>2.3.3 การออกแบบระบบ (Design)</w:t></w:r></w:p>
    <w:p><w:pPr><w:jc w:val="both"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:after="80"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>เป็นการนำข้อมูลจากการวิเคราะห์มาออกแบบโครงสร้างการทำงานของระบบ ทั้งในด้านโครงสร้างโปรแกรม การออกแบบฐานข้อมูล และการออกแบบหน้าจอผู้ใช้งาน โดยกำหนดตารางข้อมูลที่จำเป็น เช่น ตารางผู้ใช้งาน ตารางหมวดหมู่สื่อ และตารางข้อมูลไฟล์สื่อประชาสัมพันธ์ พร้อมทั้งออกแบบหน้าจอให้ใช้งานง่าย มีความสวยงาม และตอบสนองต่อผู้ใช้ได้เป็นอย่างดี</w:t></w:r></w:p>

    <w:p><w:pPr><w:jc w:val="left"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:before="60" w:after="40"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>2.3.4 การพัฒนาระบบ (Development)</w:t></w:r></w:p>
    <w:p><w:pPr><w:jc w:val="both"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:after="80"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>เป็นขั้นตอนการเขียนโปรแกรมและสร้างระบบตามแบบที่ได้ออกแบบไว้ โดยนำเครื่องมือและภาษาคอมพิวเตอร์ที่เกี่ยวข้องมาใช้ในการพัฒนา เช่น HTML สำหรับสร้างโครงสร้างหน้าเว็บ, CSS สำหรับตกแต่งหน้าเว็บ, JavaScript สำหรับเพิ่มการโต้ตอบและระบบแสดงตัวอย่างสื่อ, PHP สำหรับประมวลผลฝั่งเซิร์ฟเวอร์และการอัปโหลดไฟล์ และ MySQL สำหรับจัดเก็บข้อมูลในฐานข้อมูล</w:t></w:r></w:p>

    <w:p><w:pPr><w:jc w:val="left"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:before="60" w:after="40"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>2.3.5 การทดสอบระบบ (Testing)</w:t></w:r></w:p>
    <w:p><w:pPr><w:jc w:val="both"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:after="80"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>การทดสอบระบบเป็นขั้นตอนการตรวจสอบความถูกต้องของระบบก่อนนำไปใช้งานจริง เพื่อค้นหาข้อผิดพลาดและปรับปรุงระบบให้สามารถทำงานได้อย่างมีประสิทธิภาพ ผู้จัดทำได้ทดสอบการทำงานของระบบในแต่ละส่วน เช่น การเข้าสู่ระบบ การอัปโหลดไฟล์ขนาดต่าง ๆ การตรวจสอบนามสกุลไฟล์ การค้นหาและการกรองหมวดหมู่ การแสดงตัวอย่างภาพและวิดีโอ ตลอดจนตรวจสอบความถูกต้องของการกำหนดสิทธิ์ระหว่าง Admin และ User</w:t></w:r></w:p>

    <w:p><w:pPr><w:jc w:val="left"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:before="60" w:after="40"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>2.3.6 การนำระบบไปใช้งานและบำรุงรักษา (Implementation and Maintenance)</w:t></w:r></w:p>
    <w:p><w:pPr><w:jc w:val="both"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:after="160"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>การนำระบบไปใช้งานเป็นการติดตั้งระบบบนสภาพแวดล้อมการทำงานจริง เพื่อให้เจ้าหน้าที่สามารถเข้าใช้งานคลังสื่อประชาสัมพันธ์ได้ และมีการวางแผนการบำรุงรักษาระบบอย่างต่อเนื่อง เช่น การตรวจสอบพื้นที่จัดเก็บไฟล์ การสำรองข้อมูลฐานข้อมูล และการแก้ไขข้อผิดพลาดที่อาจเกิดขึ้นจากการใช้งานจริงในอนาคต</w:t></w:r></w:p>

    <!-- 2.4 -->
    <w:p>
      <w:pPr><w:jc w:val="left"/><w:spacing w:before="240" w:after="100"/></w:pPr>
      <w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>2.4 หลักการออกแบบระบบเว็บไซต์</w:t></w:r>
    </w:p>
    <w:p>
      <w:pPr><w:jc w:val="both"/><w:ind w:firstLine="720"/><w:spacing w:line="360" w:lineRule="auto" w:after="120"/></w:pPr>
      <w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>หลักการออกแบบระบบเว็บไซต์เป็นขั้นตอนสำคัญในการพัฒนาระบบสารสนเทศ เพื่อให้เว็บไซต์สามารถทำงานได้อย่างมีประสิทธิภาพ รองรับการใช้งานของผู้ใช้งานแต่ละประเภท และสามารถจัดการข้อมูลภายในระบบได้อย่างเป็นระเบียบ โดยการออกแบบระบบ NAFF Media Library ประกอบด้วยองค์ประกอบสำคัญ ดังนี้</w:t></w:r>
    </w:p>
    <w:p><w:pPr><w:jc w:val="left"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:before="60" w:after="40"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>2.4.1 การออกแบบโครงสร้างระบบเว็บไซต์</w:t></w:r></w:p>
    <w:p><w:pPr><w:jc w:val="both"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:after="80"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>โครงสร้างของเว็บไซต์ถูกออกแบบให้แบ่งการทำงานออกเป็นส่วนต่าง ๆ ตามประเภทของผู้ใช้งานอย่างชัดเจน ได้แก่ ระบบผู้ดูแลระบบ (Admin) ซึ่งสามารถจัดการไฟล์ อัปโหลด แก้ไข ลบ กำหนดหมวดหมู่ และจัดการผู้ใช้งานในระบบได้ และระบบผู้ใช้งานทั่วไป (User) ซึ่งสามารถค้นหา กรองหมวดหมู่ เปิดดูตัวอย่างสื่อ และดาวน์โหลดไฟล์สื่อประชาสัมพันธ์ไปใช้งานได้</w:t></w:r></w:p>
    <w:p><w:pPr><w:jc w:val="left"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:before="60" w:after="40"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>2.4.2 การออกแบบส่วนติดต่อผู้ใช้งาน (User Interface : UI)</w:t></w:r></w:p>
    <w:p><w:pPr><w:jc w:val="both"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:after="80"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>เน้นการออกแบบหน้าจอที่ทันสมัย สบายตา และเหมาะสมกับลักษณะของคลังสื่อดิจิทัล มีการจัดวางเลย์เอาต์แบบการ์ด (Card Grid) เพื่อแสดงภาพขนาดย่อ (Thumbnail) ของไฟล์สื่ออย่างชัดเจน ใช้โทนสีและตัวอักษรที่อ่านง่าย มีเมนูและปุ่มควบคุมที่เข้าใจได้ทันที</w:t></w:r></w:p>
    <w:p><w:pPr><w:jc w:val="left"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:before="60" w:after="40"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>2.4.3 การออกแบบประสบการณ์ผู้ใช้งาน (User Experience : UX)</w:t></w:r></w:p>
    <w:p><w:pPr><w:jc w:val="both"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:after="80"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>มุ่งเน้นการลดขั้นตอนการทำงานที่ซับซ้อน ช่วยให้ผู้ใช้เข้าถึงไฟล์สื่อที่ต้องการได้อย่างรวดเร็วที่สุด เช่น การมีกล่องค้นหาแบบพิมพ์แล้วแสดงผลทันที การคลิกเพื่อดูตัวอย่างสื่อความละเอียดสูงในหน้าต่างป๊อปอัปโดยไม่ต้องเปิดหน้าใหม่ และปุ่มดาวน์โหลดไฟล์ต้นฉบับได้ในคลิกเดียว</w:t></w:r></w:p>
    <w:p><w:pPr><w:jc w:val="left"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:before="60" w:after="40"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>2.4.4 การออกแบบฐานข้อมูล (Database Design)</w:t></w:r></w:p>
    <w:p><w:pPr><w:jc w:val="both"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:after="80"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>ออกแบบโครงสร้างตารางข้อมูลในระบบให้มีความสัมพันธ์ที่ถูกต้องตามหลักการฐานข้อมูลเชิงสัมพันธ์ เพื่อลดความซ้ำซ้อนของข้อมูล และช่วยให้การสืบค้นข้อมูลไฟล์สื่อทำได้อย่างรวดเร็ว</w:t></w:r></w:p>
    <w:p><w:pPr><w:jc w:val="left"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:before="60" w:after="40"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>2.4.5 การออกแบบระบบจัดการคลังสื่อ (Media Management System)</w:t></w:r></w:p>
    <w:p><w:pPr><w:jc w:val="both"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:after="80"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>ออกแบบระบบให้รองรับการอัปโหลดไฟล์สื่อหลายประเภท พร้อมฟังก์ชันการตรวจสอบความปลอดภัยของไฟล์ และการจัดเก็บไฟล์ลงในโครงสร้างโฟลเดอร์ของเซิร์ฟเวอร์อย่างเป็นระเบียบ</w:t></w:r></w:p>
    <w:p><w:pPr><w:jc w:val="left"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:before="60" w:after="40"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>2.4.6 การออกแบบระบบแสดงตัวอย่างและดาวน์โหลดสื่อ (Preview and Download System)</w:t></w:r></w:p>
    <w:p><w:pPr><w:jc w:val="both"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:after="160"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>ออกแบบระบบให้สามารถดึงข้อมูลไฟล์สื่อมาแสดงผลตัวอย่างบนหน้าจอได้อย่างถูกต้องตามประเภทของสื่อ เช่น แสดงภาพนิ่งสำหรับไฟล์ภาพ แสดงตัวเล่นวิดีโอสำหรับไฟล์ภาพเคลื่อนไหว และส่งลิงก์ดาวน์โหลดไฟล์ต้นฉบับให้แก่ผู้ใช้ได้อย่างปลอดภัย</w:t></w:r></w:p>

    <!-- 2.5 -->
    <w:p>
      <w:pPr><w:jc w:val="left"/><w:spacing w:before="240" w:after="100"/></w:pPr>
      <w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>2.5 เครื่องมือและภาษาที่ใช้ในการพัฒนาระบบ</w:t></w:r>
    </w:p>
    <w:p>
      <w:pPr><w:jc w:val="both"/><w:ind w:firstLine="720"/><w:spacing w:line="360" w:lineRule="auto" w:after="120"/></w:pPr>
      <w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>การพัฒนาระบบ NAFF Media Library มีความจำเป็นต้องเลือกใช้เครื่องมือและภาษาที่เหมาะสมกับลักษณะการทำงานของระบบ โดยมีเครื่องมือและภาษาที่นิยมใช้ในการพัฒนาดังนี้</w:t></w:r>
    </w:p>
    <w:p><w:pPr><w:jc w:val="left"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:before="60" w:after="40"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>2.5.1 โปรแกรม Visual Studio Code</w:t></w:r></w:p>
    <w:p><w:pPr><w:jc w:val="both"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:after="80"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>Microsoft (n.d.) อธิบายว่า Visual Studio Code หรือ VS Code เป็นโปรแกรมแก้ไขซอร์สโค้ดที่รองรับ Windows, macOS และ Linux สามารถดาวน์โหลดใช้งานได้โดยไม่มีค่าใช้จ่าย โปรแกรมมีความสามารถในการเชื่อมต่อกับ Git และติดตั้งส่วนขยายเพื่อรองรับภาษาต่าง ๆ เช่น PHP, HTML, CSS และ JavaScript สำหรับโครงงานนี้ใช้ VS Code ในการเขียนและแก้ไขโค้ด รวมถึงจัดระเบียบไฟล์โปรเจกต์ตลอดการพัฒนา</w:t></w:r></w:p>

    <w:p><w:pPr><w:jc w:val="left"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:before="60" w:after="40"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>2.5.2 ภาษาโปรแกรมที่ใช้ JavaScript</w:t></w:r></w:p>
    <w:p><w:pPr><w:jc w:val="both"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:after="80"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>MDN contributors (2026) กล่าวว่า JavaScript เป็นภาษาโปรแกรมที่ใช้สำหรับพัฒนาเว็บไซต์ให้สามารถโต้ตอบกับผู้ใช้งานได้อย่างมีประสิทธิภาพ โดยทำงานฝั่งผู้ใช้ (Client-side Scripting Language) มีบทบาทสำคัญในการทำให้เว็บไซต์มีความโต้ตอบ (Interactive) และ Dynamic มากขึ้น สำหรับโครงงานนี้ JavaScript ถูกนำมาใช้ในการตรวจสอบข้อมูลแบบฟอร์มอัปโหลด การพัฒนาระบบค้นหาและกรองไฟล์สื่อแบบเรียลไทม์ และการควบคุมหน้าต่างป๊อปอัปแสดงตัวอย่างสื่อ (Modal Preview)</w:t></w:r></w:p>

    <w:p><w:pPr><w:jc w:val="left"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:before="60" w:after="40"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>2.5.3 ภาษาภาษามาร์กอัป HTML</w:t></w:r></w:p>
    <w:p><w:pPr><w:jc w:val="both"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:after="80"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>Duckett, J. (2011) อธิบายว่า HTML (HyperText Markup Language) เป็นพื้นฐานสำหรับกำหนดโครงสร้างและเนื้อหาของหน้าเว็บ โดยใช้แท็ก (Tags) ระบุองค์ประกอบ เช่น ข้อความ รูปภาพ ลิงก์ และแบบฟอร์ม เพื่อให้เว็บเบราว์เซอร์แปลความหมายและแสดงผลข้อมูล สำหรับโครงงานนี้ HTML ใช้สร้างโครงสร้างหน้าจอหลัก ฟอร์มอัปโหลดไฟล์สื่อ และพื้นที่แสดงผลรายการสื่อประชาสัมพันธ์</w:t></w:r></w:p>

    <w:p><w:pPr><w:jc w:val="left"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:before="60" w:after="40"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>2.5.4 ภาษาโปรแกรมที่ใช้ PHP</w:t></w:r></w:p>
    <w:p><w:pPr><w:jc w:val="both"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:after="80"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>PHP Group (n.d.) กล่าวว่า PHP เป็นภาษาที่สามารถทำงานร่วมกับฐานข้อมูลและเทคโนโลยีต่าง ๆ ได้อย่างมีประสิทธิภาพ นิยมใช้ในการพัฒนาเว็บแอปพลิเคชัน โดยเฉพาะในส่วนที่ทำงานบนเซิร์ฟเวอร์ (Server-side Scripting Language) PHP ทำหน้าที่ประมวลผลโค้ดฝั่งเซิร์ฟเวอร์ จัดการการอัปโหลดไฟล์ และติดต่อประสานงานกับฐานข้อมูล สำหรับโครงงานนี้ใช้ PHP ในการควบคุมระบบล็อกอิน การอัปโหลดไฟล์สื่อ และการดึงข้อมูลสื่อประชาสัมพันธ์จากฐานข้อมูลมาแสดงผล</w:t></w:r></w:p>

    <w:p><w:pPr><w:jc w:val="left"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:before="60" w:after="40"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>2.5.5 ภาษากำหนดรูปแบบ CSS</w:t></w:r></w:p>
    <w:p><w:pPr><w:jc w:val="both"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:after="80"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>World Wide Web Consortium (W3C, n.d.) อธิบายว่า CSS (Cascading Style Sheets) เป็นภาษากำหนดรูปแบบการแสดงผลของเอกสาร เช่น HTML โดยใช้ควบคุมสี ตัวอักษร ขนาด ระยะห่าง ตำแหน่ง และการจัดวางองค์ประกอบ เพื่อให้หน้าเว็บไซต์อ่านง่ายและมีรูปแบบสอดคล้องกัน ในโครงงานนี้ CSS ใช้จัดหน้าแสดงสื่อประชาสัมพันธ์ การจัดเลย์เอาต์แบบ Card Grid และปรับแต่งรูปแบบให้รองรับการแสดงผลบนหน้าจออุปกรณ์ต่าง ๆ ได้อย่างสวยงาม</w:t></w:r></w:p>

    <w:p><w:pPr><w:jc w:val="left"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:before="60" w:after="40"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>2.5.6 ภาษาสอบถามเชิงโครงสร้าง SQL</w:t></w:r></w:p>
    <w:p><w:pPr><w:jc w:val="both"/><w:ind w:left="720"/><w:spacing w:line="360" w:lineRule="auto" w:after="160"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>Chamberlin, D. D. และ Boyce, R. F. (1974) นำเสนอภาษา SEQUEL ซึ่งเป็นพื้นฐานสำคัญของการพัฒนา SQL ในเวลาต่อมา โดย SQL เป็นภาษาที่ใช้ในการจัดการและสืบค้นข้อมูลภายในระบบฐานข้อมูลเชิงสัมพันธ์ (RDBMS) เช่น MySQL สำหรับโครงงานนี้ใช้ SQL ในการสร้างฐานข้อมูล จัดการตารางข้อมูลผู้ใช้ หมวดหมู่ และบันทึกรายละเอียดของไฟล์สื่อประชาสัมพันธ์</w:t></w:r></w:p>

    <!-- 2.6 -->
    <w:p>
      <w:pPr><w:jc w:val="left"/><w:spacing w:before="240" w:after="100"/></w:pPr>
      <w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>2.6 งานวิจัยที่เกี่ยวข้อง</w:t></w:r>
    </w:p>
    <w:p>
      <w:pPr><w:jc w:val="both"/><w:ind w:firstLine="720"/><w:spacing w:line="360" w:lineRule="auto" w:after="120"/></w:pPr>
      <w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>ในการพัฒนาระบบคลังสื่อประชาสัมพันธ์ (NAFF Media Library) ผู้จัดทำได้ทำการค้นคว้าและศึกษาผลงานวิจัยที่เกี่ยวข้องกับการพัฒนาระบบจัดเก็บสารสนเทศ การจัดการสื่อและเอกสารอิเล็กทรอนิกส์ ตลอดจนเทคนิคการค้นคืนข้อมูล เพื่อนำแนวคิด ระเบียบวิธีวิจัย และผลการประเมินมาเป็นแนวทางในการออกแบบและพัฒนาระบบ ดังนี้</w:t></w:r>
    </w:p>
    <w:p>
      <w:pPr><w:jc w:val="both"/><w:ind w:firstLine="720"/><w:spacing w:line="360" w:lineRule="auto" w:after="120"/></w:pPr>
      <w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>พงษ์ศักดิ์ ดรพินิจ และ จตุรงค์ จิตติยพล (2565) ได้ทำการวิจัยเรื่อง การพัฒนาระบบจัดเก็บเอกสารอิเล็กทรอนิกส์กลุ่มโรงเรียนซำสูง สำนักงานเขตพื้นที่การศึกษาประถมศึกษาขอนแก่นเขต 4 ตีพิมพ์ในวารสารสหวิทยาการวิจัยและวิชาการ มีวัตถุประสงค์เพื่อพัฒนาเว็บแอปพลิเคชันสำหรับจัดเก็บเอกสารอิเล็กทรอนิกส์ และเพื่อประเมินความพึงพอใจของบุคลากรที่มีต่อการใช้งานระบบ เพื่อแก้ปัญหาการจัดเก็บเอกสารในรูปแบบเดิมที่กระจัดกระจายและใช้เวลานานในการค้นหา ผลการวิจัยพบว่า ระบบสามารถช่วยให้การจัดระเบียบเอกสารเป็นหมวดหมู่ มีความถูกต้อง แม่นยำ และช่วยลดปัญหาการสูญหายของเอกสารได้อย่างมีประสิทธิภาพ และผู้ใช้งานมีความพึงพอใจต่อระบบโดยรวมอยู่ในระดับมาก ซึ่งสอดคล้องกับแนวคิดของระบบ NAFF Media Library ในการนำระบบเว็บแอปพลิเคชันมาใช้เป็นศูนย์กลางจัดเก็บและจำแนกหมวดหมู่ไฟล์สื่อประชาสัมพันธ์เพื่อลดความล่าช้าในการสืบค้น</w:t></w:r>
    </w:p>
    <w:p>
      <w:pPr><w:jc w:val="both"/><w:ind w:firstLine="720"/><w:spacing w:line="360" w:lineRule="auto" w:after="120"/></w:pPr>
      <w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>ภทรพงศ์ พงศ์พฤฒิกุล และ คมสัน วิวัฒนากรวงศ์ (2567) ได้ทำการวิจัยเรื่อง มาตรการไร้กระดาษและเพิ่มประสิทธิภาพในกระบวนการจัดการเอกสารด้วยระบบสารบรรณอิเล็กทรอนิกส์ กรณีศึกษา บริษัท JJJ ตีพิมพ์ในวารสารวิชาการมหาวิทยาลัยราชภัฏภูเก็ต มีวัตถุประสงค์เพื่อพัฒนาระบบสารบรรณอิเล็กทรอนิกส์ในการเพิ่มประสิทธิภาพการปฏิบัติงานขององค์กร ผลการวิจัยพบว่า การปรับเปลี่ยนกระบวนการทำงานไปสู่ระบบดิจิทัลช่วยเพิ่มประสิทธิภาพด้านเวลาในการจัดการกระบวนการทำงานดีขึ้นร้อยละ 49.70 ด้านความสะดวกในการปฏิบัติงานเพิ่มขึ้นร้อยละ 67.13 ด้านการตอบสนองต่อภารกิจงานรวดเร็วขึ้นร้อยละ 54.77 ด้านความถูกต้องของข้อมูลเพิ่มขึ้นร้อยละ 44.17 และความพึงพอใจโดยรวมของบุคลากรเพิ่มขึ้นร้อยละ 52.73 งานวิจัยนี้แสดงให้เห็นว่าการนำระบบดิจิทัลมาบริหารจัดการไฟล์ขององค์กรช่วยลดภาระงานซ้ำซ้อนและเพิ่มความคล่องตัวในการปฏิบัติงาน ซึ่งเป็นเหตุผลสำคัญในการพัฒนาระบบ NAFF Media Library เพื่อลดเวลาที่สูญเสียไปกับการค้นหาไฟล์สื่อประชาสัมพันธ์</w:t></w:r>
    </w:p>
    <w:p>
      <w:pPr><w:jc w:val="both"/><w:ind w:firstLine="720"/><w:spacing w:line="360" w:lineRule="auto" w:after="120"/></w:pPr>
      <w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>กฤษณ์ ชัยวัณณคุปต์, สุรพล ชุ่มกลิ่น, นารีรัตน์ สุกใส และ แพรวรรณ หว่างพันธุ์ (2568) ได้ทำการวิจัยเรื่อง ระบบจัดเก็บเอกสารอิเล็กทรอนิกส์ กรณีศึกษา บริษัท น้ำตาลทิพย์สุโขทัย จำกัด ตีพิมพ์ในวารสารเทคโนโลยีและนวัตกรรม มหาวิทยาลัยราชภัฏอุตรดิตถ์ มีวัตถุประสงค์เพื่อพัฒนาระบบจัดเก็บและจัดการเอกสารอิเล็กทรอนิกส์ผ่านเว็บแอปพลิเคชัน โดยใช้ภาษา HTML5, PHP ร่วมกับฐานข้อมูล MySQL และนำกระบวนการวงจรการพัฒนาระบบ (SDLC) มาใช้เป็นกรอบการดำเนินงาน โครงสร้างระบบประกอบด้วยฟังก์ชันการอัปโหลดไฟล์ การจัดหมวดหมู่ และการกำหนดสิทธิ์เข้าถึงตามหน้าที่ ผลการวิจัยพบว่า ระบบสามารถตอบสนองต่อกระบวนการทำงานจริงได้อย่างถูกต้อง ลดเวลาในการค้นหาเอกสาร และผลการประเมินความพึงพอใจของผู้ใช้งานจริงต่อระบบโดยรวมอยู่ในระดับดี (ค่าเฉลี่ย 4.01) งานวิจัยนี้จึงเป็นต้นแบบทางเทคนิคที่สำคัญสำหรับระบบ NAFF Media Library ในด้านการเลือกใช้สถาปัตยกรรม PHP และ MySQL รวมถึงการกำหนดสิทธิ์ตามบทบาท (Role-Based Access Control) ระหว่าง Admin และ User</w:t></w:r>
    </w:p>
    <w:p>
      <w:pPr><w:jc w:val="both"/><w:ind w:firstLine="720"/><w:spacing w:line="360" w:lineRule="auto" w:after="120"/></w:pPr>
      <w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>นภัสกร กรวยสวัสดิ์ และ กาญจนา สมประเสริฐศรี (2565) ได้ทำการศึกษาวิจัยเรื่อง การเพิ่มประสิทธิภาพการสืบค้นทรัพยากรสารสนเทศด้วยคำสำคัญร่วมกับหัวเรื่อง ตีพิมพ์ในวารสารวิจัย สมาคมห้องสมุดแห่งประเทศไทยฯ มีวัตถุประสงค์เพื่อศึกษาและพัฒนาแนวทางการเพิ่มความแม่นยำในการค้นคืนทรัพยากรสารสนเทศ ผลการวิจัยพบว่า การผสมผสานระหว่างการค้นหาด้วยคำสำคัญ (Keywords) ควบคู่ไปกับการจัดหมวดหมู่และหัวเรื่องของข้อมูล ช่วยเพิ่มประสิทธิภาพ ความสะดวกรวดเร็ว และความถูกต้องในการค้นคืนสารสนเทศได้ดีกว่าการค้นหาด้วยคำสำคัญเพียงอย่างเดียว ซึ่งสอดคล้องกับการออกแบบระบบสืบค้นของ NAFF Media Library ที่นำการค้นหาคำสำคัญมาร่วมกับการกรองตามหมวดหมู่ประเภทสื่อ เพื่อให้ผู้ใช้งานเข้าถึงไฟล์สื่อที่ต้องการได้อย่างรวดเร็ว</w:t></w:r>
    </w:p>
    <w:p>
      <w:pPr><w:jc w:val="both"/><w:ind w:firstLine="720"/><w:spacing w:line="360" w:lineRule="auto" w:after="160"/></w:pPr>
      <w:r><w:rPr><w:rFonts w:ascii="TH Sarabun New" w:cs="TH Sarabun New" w:eastAsia="TH Sarabun New" w:hAnsi="TH Sarabun New"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>จารุกิตติ์ สายสิงห์ (2563) ได้ทำการวิจัยเรื่อง การพัฒนาระบบจัดเก็บฐานข้อมูลบุคลากรทางการศึกษาแบบ 360 องศา ตีพิมพ์ในวารสารการจัดการเทคโนโลยี มหาวิทยาลัยราชภัฏมหาสารคาม มีวัตถุประสงค์เพื่อพัฒนาและประเมินประสิทธิภาพของระบบจัดเก็บฐานข้อมูลและเอกสารผลงาน โดยใช้แนวทางวงจรการพัฒนาระบบ (SDLC) ผลการประเมินประสิทธิภาพโดยผู้เชี่ยวชาญด้านเทคโนโลยีสารสนเทศและกลุ่มผู้ใช้งานจริงพบว่า ระบบมีประสิทธิภาพการทำงานโดยรวมอยู่ในระดับมากที่สุด (ค่าเฉลี่ย 4.56, S.D. 0.50) โดยเฉพาะในด้านความถูกต้องของการแสดงผล ความสะดวกรวดเร็วในการเข้าถึงข้อมูล และความเป็นระเบียบของโครงสร้างฐานข้อมูล งานวิจัยนี้แสดงให้เห็นว่าการพัฒนาระบบตามขั้นตอน SDLC มีความสำคัญอย่างยิ่งต่อความสำเร็จของระบบจัดเก็บข้อมูล จึงเป็นแนวทางให้คณะผู้จัดทำนำขั้นตอน SDLC มาประยุกต์ใช้ในการพัฒนาระบบ NAFF Media Library ให้มีเสถียรภาพและมีประสิทธิภาพสูงสุด</w:t></w:r>
    </w:p>

    <!-- Page Settings -->
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/>
    </w:sectPr>
  </w:body>
</w:document>
'@

[System.IO.File]::WriteAllText((Join-Path $buildDir "word\document.xml"), $docXml, [System.Text.Encoding]::UTF8)

# Pack into DOCX
$targetDocx = Join-Path $OutputDir $DocxName
if (Test-Path $targetDocx) { Remove-Item $targetDocx -Force }
[System.IO.Compression.ZipFile]::CreateFromDirectory($buildDir, $targetDocx)

# Cleanup
Remove-Item -Recurse -Force $buildDir
Write-Output "SUCCESS: Created $targetDocx with TH Sarabun New 16pt and proper alignment."
