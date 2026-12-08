import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// คลังภาพตัวอย่างคุณภาพสูงจาก Unsplash หมวดการแพทย์และโรงพยาบาล
const IMG = {
  hospital1:
    "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1400&q=80",
  hospital2:
    "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=1400&q=80",
  doctor1:
    "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1400&q=80",
  doctor2:
    "https://images.unsplash.com/photo-1551076805-e1869033e561?auto=format&fit=crop&w=1400&q=80",
  community1:
    "https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=1400&q=80",
  community2:
    "https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?auto=format&fit=crop&w=1400&q=80",
  pharmacy1:
    "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=1400&q=80",
  pharmacy2:
    "https://images.unsplash.com/photo-1471864190281-a93a3070b6de?auto=format&fit=crop&w=1400&q=80",
  document1:
    "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=1400&q=80",
  lab1: "https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=1400&q=80",
  rehab1:
    "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=1400&q=80",
  dental1:
    "https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=1400&q=80",
};

function daysAgo(days: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d;
}

async function main() {
  console.log(
    "🌱 เริ่มต้นล้างข้อมูลเก่าและสร้างข้อมูลทดสอบโรงพยาบาลยางตลาด...",
  );

  // 1. ล้างข้อมูลเดิมตามลำดับความสัมพันธ์
  await prisma.activityImage.deleteMany();
  await prisma.activity.deleteMany();
  await prisma.post.deleteMany();
  await prisma.slide.deleteMany();
  await prisma.hospitalDocument.deleteMany();
  await prisma.hospitalApp.deleteMany();
  await prisma.popupSlide.deleteMany();

  // 2. สร้างบัญชีผู้ดูแลระบบเริ่มต้น
  const passwordHash = await bcrypt.hash("Admin@1234", 10);
  await prisma.user.upsert({
    where: { username: "admin" },
    update: { passwordHash, fullName: "ผู้ดูแลระบบ รพ.ยางตลาด" },
    create: {
      username: "admin",
      passwordHash,
      fullName: "ผู้ดูแลระบบ รพ.ยางตลาด",
    },
  });

  // 3. สร้างแบนเนอร์สไลด์หน้าแรก (8 รายการ: เปิดแสดง 2, ซ่อน 6 เพื่อทดสอบสลับเปิด/ปิด)
  await prisma.slide.createMany({
    data: [
      {
        title: "โรงพยาบาลยางตลาด บริการด้วยหัวใจ ใส่ใจทุกชีวิต",
        subtitle:
          "ยกระดับบริการสุขภาพครบวงจร ทันสมัย ได้มาตรฐาน HA เพื่อประชาชนอำเภอยางตลาด",
        imageUrl: IMG.hospital1,
        linkUrl: "#three-column-board",
        sortOrder: 1,
        isActive: true,
      },
      {
        title: "เปิดให้บริการคลินิกหมอครอบครัวและจองคิวออนไลน์ 24 ชม.",
        subtitle:
          "ลดเวลารอคอย ตรวจตามเวลานัด ผ่านระบบหมอพร้อมและแอปพลิเคชันโรงพยาบาล",
        imageUrl: IMG.doctor1,
        linkUrl: "#apps-section",
        sortOrder: 2,
        isActive: true,
      },
      {
        title: "ศูนย์บริการตรวจสุขภาพประจำปีและคัดกรองโรคเรื้อรัง",
        subtitle:
          "ตรวจคัดกรองเบาหวาน ความดันโลหิตสูง และมะเร็งปากมดลูก ฟรีตามสิทธิการรักษา",
        imageUrl: IMG.lab1,
        linkUrl: "#three-column-board",
        sortOrder: 3,
        isActive: false,
      },
      {
        title: "บริการแพทย์แผนไทยและการแพทย์ทางเลือกครบวงจร",
        subtitle:
          "นวดประคบสมุนไพร อบไอน้ำสมุนไพร และฟื้นฟูมารดาหลังคลอดโดยแพทย์แผนไทยประยุกต์",
        imageUrl: IMG.rehab1,
        linkUrl: "#three-column-board",
        sortOrder: 4,
        isActive: false,
      },
      {
        title: "คลินิกทันตกรรมคุณภาพ บริการขูดหินปูน อุดฟัน ถอนฟัน",
        subtitle:
          "เปิดให้บริการในเวลาราชการและคลินิกทันตกรรมนอกเวลา วันจันทร์ - ศุกร์",
        imageUrl: IMG.dental1,
        linkUrl: "#three-column-board",
        sortOrder: 5,
        isActive: false,
      },
      {
        title: "บริการ Telemedicine พบแพทย์ทางไกลและจัดส่งยาถึงบ้าน",
        subtitle:
          "สำหรับผู้ป่วยโรคเรื้อรังที่มีอาการคงที่ ไม่ต้องเดินทางมาโรงพยาบาล",
        imageUrl: IMG.pharmacy1,
        linkUrl: "#apps-section",
        sortOrder: 6,
        isActive: false,
      },
      {
        title: "หน่วยแพทย์เคลื่อนที่ พอ.สว. ออกให้บริการเชิงรุกในชุมชน",
        subtitle:
          "ร่วมใจดูแลสุขภาพผู้สูงอายุและผู้ป่วยติดเตียงในพื้นที่อำเภอยางตลาด",
        imageUrl: IMG.community1,
        linkUrl: "#activities-section",
        sortOrder: 7,
        isActive: false,
      },
      {
        title: "รณรงค์ฉีดวัคซีนป้องกันไข้หวัดใหญ่ตามฤดูกาล ฟรี 7 กลุ่มเสี่ยง",
        subtitle:
          "เข้ารับบริการได้ที่งานผู้ป่วยนอก คลินิกส่งเสริมสุขภาพ ทุกวันราชการ",
        imageUrl: IMG.doctor2,
        linkUrl: "#three-column-board",
        sortOrder: 8,
        isActive: false,
      },
    ],
  });

  // 4. สร้างข่าวสาร ประกาศ และวิดีทัศน์ (28 รายการ ครบทุกหมวดหมู่)
  const postsData = [
    // --- หมวด PR_NEWS (8 รายการ) ---
    {
      title:
        "แจ้งตารางออกตรวจแพทย์เฉพาะทาง ประจำเดือนนี้ คลินิกอายุรกรรม ศัลยกรรม และกุมารเวชกรรม",
      category: "PR_NEWS",
      summary:
        "ประชาสัมพันธ์วันและเวลาออกตรวจของแพทย์เฉพาะทาง เพื่อความสะดวกในการนัดหมายเข้ารับบริการ",
      content:
        "โรงพยาบาลยางตลาด ขอแจ้งตารางออกตรวจแพทย์เฉพาะทางประจำเดือนนี้ ได้แก่ คลินิกอายุรกรรม (วันจันทร์-พุธ), คลินิกศัลยกรรมทั่วไป (วันอังคารและวันพฤหัสบดี), คลินิกกุมารเวชกรรม (วันพุธและวันศุกร์) และคลินิกสูติ-นรีเวชกรรม (วันพฤหัสบดี) ผู้รับบริการสามารถติดต่อนัดหมายล่วงหน้าได้ที่จุดบริการผู้ป่วยนอก ชั้น 1",
      coverImage: IMG.doctor1,
      attachmentUrl: "/uploads/sample-schedule.pdf",
      videoUrl: "",
      isFeatured: true,
      viewCount: 413,
      createdAt: daysAgo(1),
    },
    {
      title:
        "หน่วยแพทย์เคลื่อนที่ พอ.สว. ออกให้บริการตรวจรักษาโรคทั่วไปและทันตกรรม ในพื้นที่ตำบลยางตลาด",
      category: "PR_NEWS",
      summary:
        "ขอเชิญประชาชนเข้ารับบริการตรวจสุขภาพ ตรวจทันตกรรม และรับคำปรึกษาด้านสุขภาพฟรี",
      content:
        "คณะแพทย์ พยาบาล และเจ้าหน้าที่สาธารณสุขโรงพยาบาลยางตลาด ร่วมกับหน่วยแพทย์เคลื่อนที่ พอ.สว. จังหวัดกาฬสินธุ์ ออกให้บริการตรวจรักษาโรคทั่วไป บริการทันตกรรม ตรวจคัดกรองมะเร็งเต้านม และให้ความรู้ด้านการดูแลสุขภาพแก่ประชาชนในพื้นที่ตำบลยางตลาด",
      coverImage: IMG.community1,
      attachmentUrl: "",
      videoUrl: "",
      isFeatured: false,
      viewCount: 328,
      createdAt: daysAgo(2),
    },
    {
      title:
        "เปิดให้บริการคลินิกกายภาพบำบัดและฟื้นฟูสมรรถภาพผู้ป่วยโรคหลอดเลือดสมอง (Stroke Fast Track)",
      category: "PR_NEWS",
      summary:
        "ให้บริการฝึกเดิน ฝึกกลืน และฟื้นฟูกล้ามเนื้ออย่างต่อเนื่องโดยนักกายภาพบำบัดวิชาชีพ",
      content:
        "กลุ่มงานเวชกรรมฟื้นฟู โรงพยาบาลยางตลาด เปิดให้บริการคลินิกกายภาพบำบัดเฉพาะทางสำหรับผู้ป่วยโรคหลอดเลือดสมอง ผู้ป่วยหลังผ่าตัดกระดูกและข้อ และผู้สูงอายุที่มีภาวะกล้ามเนื้ออ่อนแรง เปิดให้บริการทุกวันจันทร์ - ศุกร์ เวลา 08.30 - 16.30 น.",
      coverImage: IMG.rehab1,
      attachmentUrl: "",
      videoUrl: "",
      isFeatured: false,
      viewCount: 275,
      createdAt: daysAgo(3),
    },
    {
      title:
        "รณรงค์ฉีดวัคซีนป้องกันโรคไข้หวัดใหญ่ตามฤดูกาล สำหรับประชาชน 7 กลุ่มเสี่ยง ฟรีไม่มีค่าใช้จ่าย",
      category: "PR_NEWS",
      summary:
        "เชิญชวนหญิงตั้งครรภ์ ผู้สูงอายุ 65 ปีขึ้นไป และผู้ป่วยโรคเรื้อรัง เข้ารับบริการฉีดวัคซีน",
      content:
        "โรงพยาบาลยางตลาด เปิดให้บริการฉีดวัคซีนป้องกันโรคไข้หวัดใหญ่ตามฤดูกาลแก่ประชาชน 7 กลุ่มเสี่ยง ได้แก่ หญิงตั้งครรภ์ เด็กอายุ 6 เดือนถึง 2 ปี ผู้มีโรคเรื้อรัง 7 กลุ่มโรค ผู้สูงอายุ 65 ปีขึ้นไป ผู้พิการทางสมอง ผู้ป่วยธาลัสซีเมีย และผู้มีโรคอ้วน ติดต่อรับบริการพร้อมบัตรประชาชนได้ที่คลินิกส่งเสริมสุขภาพ",
      coverImage: IMG.hospital2,
      attachmentUrl: "",
      videoUrl: "",
      isFeatured: false,
      viewCount: 512,
      createdAt: daysAgo(5),
    },
    {
      title:
        "ขยายเวลาเปิดให้บริการคลินิกพิเศษนอกเวลาราชการ (SMC) ลดความแออัดและอำนวยความสะดวกประชาชน",
      category: "PR_NEWS",
      summary:
        "เปิดให้บริการตรวจโรคทั่วไปและคลินิกโรคเรื้อรัง วันจันทร์ - ศุกร์ เวลา 16.30 - 20.30 น.",
      content:
        "เพื่ออำนวยความสะดวกแก่ประชาชนที่มีภารกิจในช่วงเวลาราชการ โรงพยาบาลยางตลาดได้เปิดให้บริการคลินิกนอกเวลาราชการ ณ อาคารผู้ป่วยนอก ชั้น 1 ให้บริการตรวจรักษาโรคทั่วไป ตรวจติดตามอาการโรคเรื้อรัง และบริการเจาะเลือด",
      coverImage: IMG.hospital1,
      attachmentUrl: "",
      videoUrl: "",
      isFeatured: false,
      viewCount: 390,
      createdAt: daysAgo(7),
    },
    {
      title:
        "แจ้งย้ายจุดให้บริการเจาะเลือดและห้องปฏิบัติการเทคนิคการแพทย์ชั่วคราว ระหว่างปรับปรุงอาคาร",
      category: "PR_NEWS",
      summary:
        "ย้ายจุดบริการเจาะเลือดไปยังอาคารเฉลิมพระเกียรติ ชั้น 1 ตั้งแต่วันจันทร์นี้เป็นต้นไป",
      content:
        "โรงพยาบาลยางตลาด ขอแจ้งย้ายจุดให้บริการเจาะเลือดและรับสิ่งส่งตรวจทางห้องปฏิบัติการไปยังบริเวณโถงชั้น 1 อาคารเฉลิมพระเกียรติ เป็นการชั่วคราว เพื่อดำเนินการปรับปรุงพื้นที่บริการให้ทันสมัยและปลอดภัยมากยิ่งขึ้น",
      coverImage: IMG.lab1,
      attachmentUrl: "",
      videoUrl: "",
      isFeatured: false,
      viewCount: 198,
      createdAt: daysAgo(9),
    },
    {
      title:
        "เชิญชวนร่วมบริจาคโลหิต เติมเต็มคลังเลือดสำรองช่วยชีวิตผู้ป่วยฉุกเฉิน",
      category: "PR_NEWS",
      summary:
        "ร่วมกับเหล่ากาชาดจังหวัดกาฬสินธุ์ เปิดรับบริจาคโลหิต ณ ห้องประชุมใหญ่ โรงพยาบาลยางตลาด",
      content:
        "โรงพยาบาลยางตลาด ร่วมกับภาคบริการโลหิตแห่งชาติและเหล่ากาชาดจังหวัดกาฬสินธุ์ ขอเชิญชวนบุคลากรและประชาชนผู้มีจิตศรัทธาร่วมบริจาคโลหิต เพื่อสำรองโลหิตไว้ใช้ในการรักษาผู้ป่วยฉุกเฉินและผู้ป่วยผ่าตัด",
      coverImage: IMG.community2,
      attachmentUrl: "",
      videoUrl: "",
      isFeatured: false,
      viewCount: 244,
      createdAt: daysAgo(12),
    },
    {
      title:
        "ผลการประเมินคุณภาพโรงพยาบาล (HA) ประจำปี โรงพยาบาลยางตลาดผ่านการรับรองมาตรฐานคุณภาพ",
      category: "PR_NEWS",
      summary:
        "มุ่งมั่นพัฒนาคุณภาพบริการและความปลอดภัยของผู้ป่วยและบุคลากรอย่างต่อเนื่อง",
      content:
        "สถาบันรับรองคุณภาพสถานพยาบาล (องค์การมหาชน) ประกาศรับรองมาตรฐานคุณภาพโรงพยาบาล (Hospital Accreditation : HA) ให้แก่โรงพยาบาลยางตลาด สะท้อนถึงความมุ่งมั่นในการพัฒนาระบบบริการสุขภาพที่ได้มาตรฐานและปลอดภัย",
      coverImage: IMG.doctor2,
      attachmentUrl: "",
      videoUrl: "",
      isFeatured: false,
      viewCount: 467,
      createdAt: daysAgo(15),
    },

    // --- หมวด PROCUREMENT (7 รายการ) ---
    {
      title:
        "ประกาศประกวดราคาซื้อเวชภัณฑ์มิใช่ยา ประเภทวัสดุการแพทย์ทั่วไป จำนวน 18 รายการ ด้วยวิธีประกวดราคาอิเล็กทรอนิกส์ (e-bidding)",
      category: "PROCUREMENT",
      summary:
        "ประกาศเชิญชวนผู้ประกอบการยื่นข้อเสนอราคาผ่านระบบจัดซื้อจัดจ้างภาครัฐด้วยอิเล็กทรอนิกส์",
      content:
        "โรงพยาบาลยางตลาด จังหวัดกาฬสินธุ์ มีความประสงค์จะประกวดราคาซื้อเวชภัณฑ์มิใช่ยา ประเภทวัสดุการแพทย์ทั่วไป จำนวน 18 รายการ ด้วยวิธีประกวดราคาอิเล็กทรอนิกส์ (e-bidding) ผู้ยื่นข้อเสนอต้องยื่นข้อเสนอและเสนอราคาทางระบบจัดซื้อจัดจ้างภาครัฐด้วยอิเล็กทรอนิกส์",
      coverImage: IMG.document1,
      attachmentUrl: "/uploads/procurement-ebidding-01.pdf",
      videoUrl: "",
      isFeatured: true,
      viewCount: 184,
      createdAt: daysAgo(1),
    },
    {
      title:
        "ประกาศราคากลางและรายละเอียดคุณลักษณะเฉพาะ ครุภัณฑ์การแพทย์ เครื่องติดตามการทำงานของหัวใจและสัญญาณชีพอัตโนมัติ",
      category: "PROCUREMENT",
      summary:
        "เปิดเผยราคากลางการจัดซื้อครุภัณฑ์การแพทย์สำหรับหอผู้ป่วยในและห้องฉุกเฉิน",
      content:
        "ประกาศโรงพยาบาลยางตลาด เรื่อง ราคากลางและรายละเอียดคุณลักษณะเฉพาะของครุภัณฑ์การแพทย์ เครื่องติดตามการทำงานของหัวใจและสัญญาณชีพอัตโนมัติ (Patient Monitor) จำนวน 4 เครื่อง เพื่อใช้ในงานอุบัติเหตุและฉุกเฉิน",
      coverImage: IMG.hospital2,
      attachmentUrl: "/uploads/procurement-monitor-02.pdf",
      videoUrl: "",
      isFeatured: false,
      viewCount: 142,
      createdAt: daysAgo(2),
    },
    {
      title:
        "ประกาศผู้ชนะการเสนอราคา จ้างเหมาบริการซ่อมบำรุงเครื่องปรับอากาศและระบบระบายอากาศภายในอาคารผู้ป่วยนอก",
      category: "PROCUREMENT",
      summary:
        "ประกาศรายชื่อผู้ได้รับการคัดเลือกและมูลค่าสัญญาจ้างเหมาบริการซ่อมบำรุงระบบปรับอากาศ",
      content:
        "ตามที่โรงพยาบาลยางตลาด ได้ดำเนินการจ้างเหมาบริการซ่อมบำรุงเครื่องปรับอากาศและระบบระบายอากาศภายในอาคารผู้ป่วยนอก โดยวิธีเฉพาะเจาะจง บัดนี้ได้พิจารณาผู้ชนะการเสนอราคาเรียบร้อยแล้ว รายละเอียดตามเอกสารแนบท้ายประกาศ",
      coverImage: IMG.document1,
      attachmentUrl: "/uploads/procurement-winner-03.pdf",
      videoUrl: "",
      isFeatured: false,
      viewCount: 98,
      createdAt: daysAgo(4),
    },
    {
      title:
        "ประกาศประกวดราคาซื้อยาแผนปัจจุบัน กลุ่มยารักษาโรคระบบหัวใจและหลอดเลือด จำนวน 12 รายการ",
      category: "PROCUREMENT",
      summary:
        "จัดซื้อยาแผนปัจจุบันสำหรับคลินิกโรคเรื้อรังและผู้ป่วยใน ประจำปีงบประมาณ",
      content:
        "โรงพยาบาลยางตลาด มีความประสงค์จะประกวดราคาซื้อยาแผนปัจจุบัน กลุ่มยารักษาโรคระบบหัวใจและหลอดเลือด จำนวน 12 รายการ ด้วยวิธีประกวดราคาอิเล็กทรอนิกส์ (e-bidding) ผู้สนใจสามารถดาวน์โหลดเอกสารประกวดราคาได้ตั้งแต่วันนี้",
      coverImage: IMG.pharmacy1,
      attachmentUrl: "/uploads/procurement-drug-04.pdf",
      videoUrl: "",
      isFeatured: false,
      viewCount: 165,
      createdAt: daysAgo(6),
    },
    {
      title:
        "ประกาศเผยแพร่แผนการจัดซื้อจัดจ้าง ประจำปีงบประมาณ พ.ศ. 2569 รายการวัสดุวิทยาศาสตร์และการแพทย์",
      category: "PROCUREMENT",
      summary:
        "เผยแพร่แผนการจัดซื้อจัดจ้างเพื่อให้เป็นไปตามพระราชบัญญัติการจัดซื้อจัดจ้างและการบริหารพัสดุภาครัฐ",
      content:
        "โรงพยาบาลยางตลาด ขอประกาศเผยแพร่แผนการจัดซื้อจัดจ้าง ประจำปีงบประมาณ พ.ศ. 2569 รายการวัสดุวิทยาศาสตร์และการแพทย์สำหรับงานเทคนิคการแพทย์และธนาคารเลือด รายละเอียดตามเอกสารแนบ",
      coverImage: IMG.lab1,
      attachmentUrl: "/uploads/procurement-plan-05.pdf",
      videoUrl: "",
      isFeatured: false,
      viewCount: 112,
      createdAt: daysAgo(8),
    },
    {
      title:
        "ประกาศผู้ชนะการเสนอราคา ซื้อวัสดุสำนักงานและวัสดุคอมพิวเตอร์ สำหรับงานบริการผู้ป่วยนอก",
      category: "PROCUREMENT",
      summary:
        "ประกาศผลผู้ชนะการเสนอราคาจัดซื้อวัสดุสำนักงานและวัสดุคอมพิวเตอร์",
      content:
        "ประกาศโรงพยาบาลยางตลาด เรื่อง ประกาศผู้ชนะการเสนอราคา ซื้อวัสดุสำนักงานและวัสดุคอมพิวเตอร์ จำนวน 25 รายการ โดยวิธีเฉพาะเจาะจง รายละเอียดปรากฏตามเอกสารแนบท้ายประกาศนี้",
      coverImage: IMG.document1,
      attachmentUrl: "/uploads/procurement-office-06.pdf",
      videoUrl: "",
      isFeatured: false,
      viewCount: 79,
      createdAt: daysAgo(11),
    },
    {
      title:
        "ประกาศราคากลาง งานจ้างปรับปรุงห้องแยกโรคติดเชื้อทางอากาศ (AIIR) หอผู้ป่วยในชาย",
      category: "PROCUREMENT",
      summary: "เปิดเผยราคากลางและแบบรูปรายการงานปรับปรุงห้องแยกโรคติดเชื้อ",
      content:
        "โรงพยาบาลยางตลาด ขอเปิดเผยราคากลางและรายละเอียดปริมาณงานจ้างปรับปรุงห้องแยกโรคติดเชื้อทางอากาศ (Airborne Infection Isolation Room) ณ หอผู้ป่วยในชาย เพื่อให้การควบคุมและป้องกันการติดเชื้อในโรงพยาบาลเป็นไปตามมาตรฐาน",
      coverImage: IMG.hospital1,
      attachmentUrl: "/uploads/procurement-aiir-07.pdf",
      videoUrl: "",
      isFeatured: false,
      viewCount: 134,
      createdAt: daysAgo(14),
    },

    // --- หมวด RECRUITMENT (6 รายการ) ---
    {
      title:
        "รับสมัครบุคคลเพื่อเลือกสรรเป็นพนักงานราชการทั่วไป ตำแหน่ง พยาบาลวิชาชีพ จำนวน 4 อัตรา",
      category: "RECRUITMENT",
      summary:
        "เปิดรับสมัครผู้สำเร็จการศึกษาปริญญาตรีสาขาพยาบาลศาสตร์ และได้รับใบอนุญาตประกอบวิชาชีพฯ",
      content:
        "โรงพยาบาลยางตลาด เปิดรับสมัครบุคคลเพื่อเลือกสรรเป็นพนักงานราชการทั่วไป ตำแหน่ง พยาบาลวิชาชีพ จำนวน 4 อัตรา ปฏิบัติงานกลุ่มงานการพยาบาลผู้ป่วยในและห้องคลอด ยื่นใบสมัครด้วยตนเองได้ที่กลุ่มงานทรัพยากรบุคคล ชั้น 2 อาคารอำนวยการ ในวันและเวลาราชการ",
      coverImage: IMG.doctor2,
      attachmentUrl: "/uploads/recruit-nurse-01.pdf",
      videoUrl: "",
      isFeatured: true,
      viewCount: 534,
      createdAt: daysAgo(1),
    },
    {
      title:
        "ประกาศรับสมัครลูกจ้างชั่วคราว (รายเดือน) ตำแหน่ง นักวิชาการคอมพิวเตอร์ และเจ้าพนักงานธุรการ",
      category: "RECRUITMENT",
      summary:
        "เปิดรับสมัครบุคลากรสายสนับสนุน ปฏิบัติงานศูนย์เทคโนโลยีสารสนเทศและงานบริหารทั่วไป",
      content:
        "โรงพยาบาลยางตลาด มีความประสงค์จะรับสมัครบุคคลเพื่อจัดจ้างเป็นลูกจ้างชั่วคราวเงินบำรุง (รายเดือน) ตำแหน่ง นักวิชาการคอมพิวเตอร์ จำนวน 1 อัตรา และเจ้าพนักงานธุรการ จำนวน 2 อัตรา รายละเอียดคุณสมบัติและเอกสารการสมัครตามประกาศแนบ",
      coverImage: IMG.hospital1,
      attachmentUrl: "/uploads/recruit-it-02.pdf",
      videoUrl: "",
      isFeatured: false,
      viewCount: 468,
      createdAt: daysAgo(3),
    },
    {
      title:
        "รับสมัครคัดเลือกบุคคลเข้าปฏิบัติงาน ตำแหน่ง เภสัชกร ปฏิบัติงานกลุ่มงานเภสัชกรรมและคุ้มครองผู้บริโภค",
      category: "RECRUITMENT",
      summary:
        "รับสมัครผู้ได้รับปริญญาเภสัชศาสตรบัณฑิต และมีใบอนุญาตเป็นผู้ประกอบวิชาชีพเภสัชกรรม",
      content:
        "โรงพยาบาลยางตลาด เปิดรับสมัครคัดเลือกบุคคลเข้าปฏิบัติงานในตำแหน่ง เภสัชกร จำนวน 2 อัตรา ปฏิบัติงานด้านบริบาลเภสัชกรรมผู้ป่วยนอกและผู้ป่วยใน รวมถึงงานคุ้มครองผู้บริโภคด้านสาธารณสุข",
      coverImage: IMG.pharmacy2,
      attachmentUrl: "/uploads/recruit-pharm-03.pdf",
      videoUrl: "",
      isFeatured: false,
      viewCount: 289,
      createdAt: daysAgo(5),
    },
    {
      title:
        "ประกาศรายชื่อผู้มีสิทธิเข้ารับการประเมินความรู้ความสามารถ ทักษะ และสมรรถนะ ตำแหน่ง ผู้ช่วยพยาบาล",
      category: "RECRUITMENT",
      summary:
        "แจ้งกำหนดวัน เวลา และสถานที่สอบข้อเขียนและสอบสัมภาษณ์ ตำแหน่งผู้ช่วยพยาบาล",
      content:
        "ตามที่โรงพยาบาลยางตลาด ได้ประกาศรับสมัครบุคคลเพื่อเลือกสรรเป็นพนักงานกระทรวงสาธารณสุข ตำแหน่ง ผู้ช่วยพยาบาล บัดนี้ขอประกาศรายชื่อผู้มีสิทธิเข้ารับการประเมินฯ พร้อมกำหนดการสอบสัมภาษณ์ ณ ห้องประชุมชั้น 3 อาคารอำนวยการ",
      coverImage: IMG.doctor1,
      attachmentUrl: "/uploads/recruit-list-04.pdf",
      videoUrl: "",
      isFeatured: false,
      viewCount: 312,
      createdAt: daysAgo(7),
    },
    {
      title:
        "ประกาศผลการคัดเลือกบุคคลเพื่อจ้างเป็นพนักงานกระทรวงสาธารณสุขทั่วไป ตำแหน่ง นักเทคนิคการแพทย์",
      category: "RECRUITMENT",
      summary:
        "ประกาศรายชื่อผู้ผ่านการคัดเลือกและลำดับสำรอง พร้อมกำหนดวันรายงานตัวเข้าปฏิบัติงาน",
      content:
        "โรงพยาบาลยางตลาด ขอประกาศรายชื่อผู้ผ่านการเลือกสรรเป็นพนักงานกระทรวงสาธารณสุขทั่วไป ตำแหน่ง นักเทคนิคการแพทย์ ขอให้ผู้ผ่านการคัดเลือกลำดับที่ 1 มารายงานตัว ณ กลุ่มงานทรัพยากรบุคคล พร้อมเอกสารหลักฐานครบถ้วน",
      coverImage: IMG.lab1,
      attachmentUrl: "/uploads/recruit-result-05.pdf",
      videoUrl: "",
      isFeatured: false,
      viewCount: 215,
      createdAt: daysAgo(10),
    },
    {
      title:
        "รับสมัครพนักงานบริการ (พนักงานขับรถยนต์ฉุกเฉิน) ปฏิบัติงานกลุ่มงานการพยาบาลผู้ป่วยอุบัติเหตุและฉุกเฉิน",
      category: "RECRUITMENT",
      summary:
        "เปิดรับสมัครผู้มีใบอนุญาตขับรถยนต์ตามกฎหมาย และมีประสบการณ์ขับขี่ปลอดภัย",
      content:
        "โรงพยาบาลยางตลาด เปิดรับสมัครบุคคลเพื่อจัดจ้างเป็นลูกจ้างชั่วคราว ตำแหน่ง พนักงานบริการ (พนักงานขับรถยนต์) จำนวน 2 อัตรา ปฏิบัติงานรับ-ส่งผู้ป่วยฉุกเฉินและส่งต่อผู้ป่วยระหว่างโรงพยาบาล",
      coverImage: IMG.hospital2,
      attachmentUrl: "/uploads/recruit-driver-06.pdf",
      videoUrl: "",
      isFeatured: false,
      viewCount: 194,
      createdAt: daysAgo(13),
    },

    // --- หมวด PHARMACY (4 รายการ) ---
    {
      title:
        "ข้อควรรู้เกี่ยวกับการใช้ยาปฏิชีวนะอย่างสมเหตุผล (RDU) กินยาให้ครบตามแพทย์สั่ง ป้องกันเชื้อดื้อยา",
      category: "PHARMACY",
      summary:
        "คำแนะนำจากกลุ่มงานเภสัชกรรม โรงพยาบาลยางตลาด เรื่องการใช้ยาต้านจุลชีพอย่างถูกต้อง",
      content:
        "ยาปฏิชีวนะไม่ใช่ยาแก้อักเสบ และไม่สามารถรักษาโรคที่เกิดจากเชื้อไวรัส เช่น ไข้หวัดทั่วไปได้ การซื้อยาปฏิชีวนะมารับประทานเองหรือหยุดยาก่อนกำหนดอาจทำให้เกิดปัญหาเชื้อดื้อยา ซึ่งเป็นอันตรายถึงชีวิต ควรปรึกษาแพทย์หรือเภสัชกรก่อนใช้ยาทุกครั้ง",
      coverImage: IMG.pharmacy1,
      attachmentUrl: "",
      videoUrl: "",
      isFeatured: false,
      viewCount: 356,
      createdAt: daysAgo(2),
    },
    {
      title:
        "บริการจัดส่งยาทางไปรษณีย์และรับยาใกล้บ้าน สำหรับผู้ป่วยโรคเรื้อรังที่มีอาการคงที่",
      category: "PHARMACY",
      summary:
        "ลดความแออัดในโรงพยาบาล ผู้ป่วยสามารถแจ้งความประสงค์รับยาใกล้บ้านหรือจัดส่งถึงบ้านได้",
      content:
        "กลุ่มงานเภสัชกรรมและคุ้มครองผู้บริโภค โรงพยาบาลยางตลาด เปิดให้บริการจัดส่งยาทางไปรษณีย์และรับยาที่ร้านยาคุณภาพใกล้บ้าน สำหรับผู้ป่วยโรคเบาหวาน ความดันโลหิตสูง และโรคเรื้อรังที่แพทย์ประเมินแล้วว่าอาการคงที่",
      coverImage: IMG.pharmacy2,
      attachmentUrl: "",
      videoUrl: "",
      isFeatured: false,
      viewCount: 288,
      createdAt: daysAgo(6),
    },
    {
      title:
        "การเก็บรักษายาอินซูลินและยาหยอดตาที่ถูกต้อง เพื่อคงประสิทธิภาพการรักษา",
      category: "PHARMACY",
      summary:
        "วิธีสังเกตวันหมดอายุหลังเปิดใช้งาน และอุณหภูมิที่เหมาะสมในการเก็บรักษายาแต่ละประเภท",
      content:
        "ยาอินซูลินที่ยังไม่เปิดใช้ควรเก็บในตู้เย็นช่องธรรมดา (2–8 องศาเซลเซียส) ห้ามแช่ช่องแช่แข็ง ส่วนยาหยอดตาหลังเปิดขวดแล้วมีอายุการใช้งานเพียง 1 เดือนเท่านั้น ควรจดวันที่เปิดขวดไว้บนฉลากยาเสมอ",
      coverImage: IMG.pharmacy1,
      attachmentUrl: "",
      videoUrl: "",
      isFeatured: false,
      viewCount: 174,
      createdAt: daysAgo(10),
    },
    {
      title:
        "คำแนะนำการใช้ยาสมุนไพรอย่างปลอดภัย ควบคู่กับยาแผนปัจจุบันในผู้ป่วยโรคเรื้อรัง",
      category: "PHARMACY",
      summary:
        "แจ้งรายการยาสมุนไพรและผลิตภัณฑ์เสริมอาหารให้แพทย์ทราบทุกครั้งเพื่อป้องกันปฏิกิริยาระหว่างยา",
      content:
        "การใช้สมุนไพรหรือผลิตภัณฑ์เสริมอาหารบางชนิดร่วมกับยาละลายลิ่มเลือดหรือยาลดความดันโลหิต อาจเสริมฤทธิ์หรือต้านฤทธิ์กันได้ ผู้ป่วยควรนำยาและสมุนไพรที่รับประทานอยู่มาให้แพทย์หรือเภสัชกรตรวจสอบทุกครั้งที่มาตรวจตามนัด",
      coverImage: IMG.pharmacy2,
      attachmentUrl: "",
      videoUrl: "",
      isFeatured: false,
      viewCount: 162,
      createdAt: daysAgo(14),
    },

    // --- หมวด VIDEO (3 รายการ) ---
    {
      title:
        "วิดีทัศน์แนะนำโรงพยาบาลยางตลาด และการยกระดับบริการสุขภาพสู่ Smart Hospital",
      category: "VIDEO",
      summary:
        "ทำความรู้จักบริการทางการแพทย์และนวัตกรรมการดูแลผู้ป่วยของโรงพยาบาลยางตลาด",
      content:
        "วิดีทัศน์แนะนำภาพรวมการให้บริการของโรงพยาบาลยางตลาด จังหวัดกาฬสินธุ์ ตั้งแต่ระบบคัดกรองผู้ป่วยนอก ห้องฉุกเฉินคุณภาพ หอผู้ป่วยใน และการเชื่อมโยงข้อมูลสุขภาพดิจิทัล",
      coverImage: IMG.hospital1,
      attachmentUrl: "",
      videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      isFeatured: false,
      viewCount: 620,
      createdAt: daysAgo(3),
    },
    {
      title: "5 สัญญาณเตือนโรคหลอดเลือดสมอง (BE FAST) รู้เร็ว รอด ปลอดอัมพาต",
      category: "VIDEO",
      summary:
        "สื่อความรู้สุขภาพสำหรับประชาชนในการสังเกตอาการเบื้องต้นและโทรสายด่วน 1669 ทันที",
      content:
        "เรียนรู้วิธีสังเกตอาการเตือนโรคหลอดเลือดสมองตามหลัก BE FAST ได้แก่ การทรงตัวเสีย ตาพร่ามัว ปากเบี้ยว แขนขาอ่อนแรง พูดไม่ชัด และรีบนำส่งโรงพยาบาลภายใน 4.5 ชั่วโมง",
      coverImage: IMG.rehab1,
      attachmentUrl: "",
      videoUrl: "https://www.youtube.com/watch?v=9bZkp7q19f0",
      isFeatured: false,
      viewCount: 485,
      createdAt: daysAgo(8),
    },
    {
      title:
        "ขั้นตอนการเข้ารับบริการตรวจรักษาและใช้สิทธิบัตรทอง 30 บาทรักษาทุกที่ด้วยบัตรประชาชนใบเดียว",
      category: "VIDEO",
      summary:
        "แนะนำขั้นตอนการยืนยันตัวตนและการใช้บริการที่จุดบริการผู้ป่วยนอก โรงพยาบาลยางตลาด",
      content:
        "คลิปสาธิตขั้นตอนการเข้ารับบริการตรวจรักษาพยาบาลที่โรงพยาบาลยางตลาด ตั้งแต่การทำบัตร การยืนยันตัวตนด้วยบัตรประชาชน การคัดกรองอาการ ไปจนถึงการรับยา",
      coverImage: IMG.doctor1,
      attachmentUrl: "",
      videoUrl: "https://www.youtube.com/watch?v=3JZ_D3ELwOQ",
      isFeatured: false,
      viewCount: 540,
      createdAt: daysAgo(12),
    },
  ];

  for (const post of postsData) {
    await prisma.post.create({
      data: {
        ...post,
        isPublished: true,
      },
    });
  }

  // 5. สร้างภาพกิจกรรมและโครงการชุมชน (12 โครงการ พร้อมอัลบั้มภาพหลายรูป)
  const activitiesData = [
    {
      title:
        "โครงการหน่วยแพทย์เคลื่อนที่ พอ.สว. ออกให้บริการตรวจสุขภาพประชาชนในพื้นที่ห่างไกล",
      summary:
        "คณะแพทย์ พยาบาล และเจ้าหน้าที่ลงพื้นที่ตรวจรักษาโรคทั่วไป ทันตกรรม และเยี่ยมบ้านผู้ป่วยติดเตียง",
      content:
        "โรงพยาบาลยางตลาด จัดกิจกรรมหน่วยแพทย์เคลื่อนที่ พอ.สว. ออกให้บริการตรวจรักษาโรคทั่วไป บริการทันตกรรม ตรวจคัดกรองมะเร็งเต้านม และแจกจ่ายยาสามัญประจำบ้านแก่ประชาชนในเขตอำเภอยางตลาด เพื่อเพิ่มโอกาสการเข้าถึงบริการสุขภาพอย่างทั่วถึง",
      location: "หอประชุมโรงเรียนบ้านหนองแวง อำเภอยางตลาด",
      activityDate: daysAgo(2),
      coverImage: IMG.community1,
      isFeatured: true,
      viewCount: 342,
      images: [
        {
          imageUrl: IMG.community1,
          caption: "บรรยากาศการลงทะเบียนและคัดกรองสุขภาพเบื้องต้น",
          sortOrder: 1,
        },
        {
          imageUrl: IMG.doctor1,
          caption: "แพทย์ตรวจวินิจฉัยและให้คำแนะนำการดูแลสุขภาพ",
          sortOrder: 2,
        },
        {
          imageUrl: IMG.dental1,
          caption: "หน่วยบริการทันตกรรมเคลื่อนที่ตรวจสุขภาพช่องปาก",
          sortOrder: 3,
        },
      ],
    },
    {
      title:
        "อบรมเชิงปฏิบัติการซ้อมแผนอุบัติเหตุหมู่และอัคคีภัย ประจำปีงบประมาณ",
      summary:
        "ฝึกซ้อมแผนเผชิญเหตุฉุกเฉินและการลำเลียงผู้บาดเจ็บ ร่วมกับหน่วยกู้ชีพและฝ่ายปกครองอำเภอยางตลาด",
      content:
        "กลุ่มงานการพยาบาลผู้ป่วยอุบัติเหตุและฉุกเฉิน จัดการซ้อมแผนรับมืออุบัติเหตุหมู่และแผนอพยพหนีไฟภายในโรงพยาบาล เพื่อเตรียมความพร้อมของบุคลากร อุปกรณ์กู้ชีพ และระบบประสานงานส่งต่อผู้ป่วยวิกฤต",
      location: "ลานหน้าอาคารอุบัติเหตุและฉุกเฉิน โรงพยาบาลยางตลาด",
      activityDate: daysAgo(5),
      coverImage: IMG.hospital2,
      isFeatured: true,
      viewCount: 298,
      images: [
        {
          imageUrl: IMG.hospital2,
          caption: "การจำลองสถานการณ์คัดแยกผู้บาดเจ็บตามระดับความรุนแรง",
          sortOrder: 1,
        },
        {
          imageUrl: IMG.doctor2,
          caption: "ทีมแพทย์ฉุกเฉินให้การช่วยเหลือเบื้องต้น ณ จุดเกิดเหตุ",
          sortOrder: 2,
        },
        {
          imageUrl: IMG.hospital1,
          caption: "สรุปผลการซ้อมแผนและถอดบทเรียนร่วมกัน",
          sortOrder: 3,
        },
      ],
    },
    {
      title:
        "โครงการคัดกรองโรคเรื้อรังและส่งเสริมสุขภาพผู้สูงอายุ ชมรมผู้สูงอายุอำเภอยางตลาด",
      summary:
        "ตรวจวัดระดับน้ำตาลในเลือด ความดันโลหิต ประเมินภาวะสมองเสื่อม และออกกำลังกายเพื่อสุขภาพ",
      content:
        "กลุ่มงานเวชกรรมสังคม ร่วมกับชมรมผู้สูงอายุอำเภอยางตลาด จัดกิจกรรมตรวจสุขภาพประจำปีให้แก่ผู้สูงอายุ พร้อมบรรยายให้ความรู้เรื่องโภชนาการและการป้องกันการพลัดตกหกล้มในผู้สูงอายุ",
      location: "ศาลาประชาคมอำเภอยางตลาด จังหวัดกาฬสินธุ์",
      activityDate: daysAgo(8),
      coverImage: IMG.community2,
      isFeatured: true,
      viewCount: 256,
      images: [
        {
          imageUrl: IMG.community2,
          caption: "ตรวจคัดกรองสุขภาพและให้คำปรึกษารายบุคคล",
          sortOrder: 1,
        },
        {
          imageUrl: IMG.rehab1,
          caption: "กิจกรรมกายบริหารเสริมสร้างความแข็งแรงของกล้ามเนื้อ",
          sortOrder: 2,
        },
      ],
    },
    {
      title:
        "กิจกรรม Big Cleaning Day รวมพลังบุคลากรสร้างสิ่งแวดล้อมสะอาด ปลอดภัย น่าอยู่ (5ส.)",
      summary:
        "พัฒนาภูมิทัศน์และทำความสะอาดพื้นที่บริการผู้ป่วยตามมาตรฐานโรงพยาบาล GREEN & CLEAN",
      content:
        "ผู้อำนวยการโรงพยาบาลยางตลาด นำคณะผู้บริหารและเจ้าหน้าที่ทุกกลุ่มงานร่วมกิจกรรม Big Cleaning Day ปรับปรุงภูมิทัศน์รอบอาคาร ทำความสะอาดจุดสัมผัสเสี่ยง เพื่อสร้างความมั่นใจและความปลอดภัยแก่ผู้มารับบริการ",
      location: "บริเวณอาคารผู้ป่วยนอกและสวนสุขภาพ โรงพยาบาลยางตลาด",
      activityDate: daysAgo(12),
      coverImage: IMG.hospital1,
      isFeatured: false,
      viewCount: 189,
      images: [
        {
          imageUrl: IMG.hospital1,
          caption: "บุคลากรร่วมแรงร่วมใจทำความสะอาดพื้นที่บริการ",
          sortOrder: 1,
        },
        {
          imageUrl: IMG.community1,
          caption: "ปรับปรุงพื้นที่สีเขียวและจุดพักคอยญาติผู้ป่วย",
          sortOrder: 2,
        },
      ],
    },
    {
      title:
        "อบรมการช่วยฟื้นคืนชีพขั้นพื้นฐาน (CPR) และการใช้เครื่องกระตุกหัวใจไฟฟ้าอัตโนมัติ (AED) สำหรับนักเรียน",
      summary:
        "เสริมสร้างทักษะการปฐมพยาบาลเบื้องต้นและการช่วยชีวิตฉุกเฉินให้แก่เยาวชนในสถานศึกษา",
      content:
        "ทีมวิทยากรจากงานอุบัติเหตุและฉุกเฉิน โรงพยาบาลยางตลาด ลงพื้นที่ฝึกอบรมเชิงปฏิบัติการการช่วยฟื้นคืนชีพขั้นพื้นฐาน (CPR) และการใช้เครื่อง AED ให้แก่คณะครูและนักเรียนระดับมัธยมศึกษา",
      location: "โรงเรียนยางตลาดวิทยาคาร อำเภอยางตลาด",
      activityDate: daysAgo(16),
      coverImage: IMG.doctor1,
      isFeatured: false,
      viewCount: 274,
      images: [
        {
          imageUrl: IMG.doctor1,
          caption: "สาธิตขั้นตอนการประเมินผู้หมดสติและการกดหน้าอก",
          sortOrder: 1,
        },
        {
          imageUrl: IMG.community2,
          caption: "นักเรียนฝึกปฏิบัติการทำ CPR กับหุ่นจำลอง",
          sortOrder: 2,
        },
      ],
    },
    {
      title:
        "โครงการอบรมคุณแม่คุณภาพ โรงเรียนพ่อแม่ ส่งเสริมการเลี้ยงลูกด้วยนมแม่",
      summary:
        "ให้ความรู้การดูแลครรภ์คุณภาพ การเตรียมตัวคลอด และการเลี้ยงลูกด้วยนมแม่อย่างเดียว 6 เดือน",
      content:
        "คลินิกฝากครรภ์และหอผู้ป่วยหลังคลอด จัดกิจกรรมโรงเรียนพ่อแม่ อบรมให้ความรู้แก่หญิงตั้งครรภ์และครอบครัวเกี่ยวกับโภชนาการระหว่างตั้งครรภ์ เทคนิคการให้นมบุตร และการกระตุ้นพัฒนาการเด็กปฐมวัย",
      location: "ห้องประชุมชั้น 2 อาคารส่งเสริมสุขภาพ โรงพยาบาลยางตลาด",
      activityDate: daysAgo(20),
      coverImage: IMG.doctor2,
      isFeatured: false,
      viewCount: 215,
      images: [
        {
          imageUrl: IMG.doctor2,
          caption: "พยาบาลวิชาชีพให้คำแนะนำการดูแลทารกแรกเกิด",
          sortOrder: 1,
        },
        {
          imageUrl: IMG.community1,
          caption: "กิจกรรมแลกเปลี่ยนเรียนรู้ระหว่างคุณแม่ตั้งครรภ์",
          sortOrder: 2,
        },
      ],
    },
    {
      title:
        "กิจกรรมรณรงค์วันล้างมือโลก ส่งเสริมสุขอนามัยป้องกันการติดเชื้อในสถานพยาบาล",
      summary:
        "สาธิตขั้นตอนการล้างมือ 7 ขั้นตอนที่ถูกต้องแก่ผู้ป่วย ญาติ และบุคลากรทางการแพทย์",
      content:
        "งานป้องกันและควบคุมการติดเชื้อในโรงพยาบาล (IC) จัดบูธกิจกรรมรณรงค์ล้างมือ 7 ขั้นตอน พร้อมมอบเจลแอลกอฮอล์แก่ผู้รับบริการ ณ โถงอาคารผู้ป่วยนอก",
      location: "โถงอาคารผู้ป่วยนอก ชั้น 1 โรงพยาบาลยางตลาด",
      activityDate: daysAgo(24),
      coverImage: IMG.lab1,
      isFeatured: false,
      viewCount: 168,
      images: [
        {
          imageUrl: IMG.lab1,
          caption: "สาธิตการล้างมือ 7 ขั้นตอนอย่างถูกวิธี",
          sortOrder: 1,
        },
      ],
    },
    {
      title:
        "โครงการเยี่ยมบ้านผู้ป่วยประคับประคอง (Palliative Care) และผู้ป่วยติดเตียงในชุมชน",
      summary:
        "ทีมสหวิชาชีพลงพื้นที่ติดตามอาการ ดูแลแผลกดทับ และให้กำลังใจผู้ป่วยและผู้ดูแลถึงที่บ้าน",
      content:
        "ทีมดูแลผู้ป่วยต่อเนื่อง (Home Health Care) ประกอบด้วยแพทย์ พยาบาล เภสัชกร และนักกายภาพบำบัด ลงพื้นที่เยี่ยมบ้านผู้ป่วยติดเตียงและผู้ป่วยระยะประคับประคอง พร้อมมอบอุปกรณ์ทางการแพทย์ที่จำเป็น",
      location: "พื้นที่ตำบลอุ่มเม่าและตำบลบัวบาน อำเภอยางตลาด",
      activityDate: daysAgo(28),
      coverImage: IMG.rehab1,
      isFeatured: false,
      viewCount: 230,
      images: [
        {
          imageUrl: IMG.rehab1,
          caption: "นักกายภาพบำบัดแนะนำท่าบริหารฟื้นฟูผู้ป่วยที่บ้าน",
          sortOrder: 1,
        },
        {
          imageUrl: IMG.pharmacy1,
          caption: "เภสัชกรตรวจสอบความถูกต้องของการรับประทานยาที่บ้าน",
          sortOrder: 2,
        },
      ],
    },
    {
      title:
        "ประชุมวิชาการพัฒนาคุณภาพบริการพยาบาลและแลกเปลี่ยนเรียนรู้นวัตกรรม CQI",
      summary:
        "นำเสนอผลงานพัฒนาคุณภาพงานบริการของหน่วยงานต่างๆ เพื่อยกระดับความปลอดภัยของผู้ป่วย",
      content:
        "กลุ่มการพยาบาล โรงพยาบาลยางตลาด จัดเวทีนำเสนอผลงานพัฒนาคุณภาพอย่างต่อเนื่อง (CQI) และนวัตกรรมทางการพยาบาล ประจำปี เพื่อนำองค์ความรู้มาประยุกต์ใช้ในการดูแลผู้ป่วย",
      location: "ห้องประชุมใหญ่ ชั้น 3 อาคารอำนวยการ โรงพยาบาลยางตลาด",
      activityDate: daysAgo(32),
      coverImage: IMG.hospital2,
      isFeatured: false,
      viewCount: 145,
      images: [
        {
          imageUrl: IMG.hospital2,
          caption: "การนำเสนอผลงานนวัตกรรมทางการพยาบาล",
          sortOrder: 1,
        },
      ],
    },
    {
      title:
        "กิจกรรมทำบุญตักบาตรและพิธีสืบสานประเพณีวันสำคัญทางศาสนา เสริมสร้างขวัญกำลังใจบุคลากร",
      summary:
        "คณะผู้บริหารและเจ้าหน้าที่ร่วมพิธีทำบุญตักบาตรเพื่อความเป็นสิริมงคลในการปฏิบัติงาน",
      content:
        "โรงพยาบาลยางตลาด จัดกิจกรรมทำบุญตักบาตรพระสงฆ์ ณ ลานหน้าอาคารอำนวยการ เพื่อส่งเสริมคุณธรรมจริยธรรมและสร้างความสามัคคีในองค์กร",
      location: "ลานหน้าอาคารอำนวยการ โรงพยาบาลยางตลาด",
      activityDate: daysAgo(36),
      coverImage: IMG.community1,
      isFeatured: false,
      viewCount: 192,
      images: [
        {
          imageUrl: IMG.community1,
          caption: "คณะผู้บริหารและเจ้าหน้าที่ร่วมตักบาตรยามเช้า",
          sortOrder: 1,
        },
      ],
    },
  ];

  for (const act of activitiesData) {
    const { images, ...actFields } = act;
    await prisma.activity.create({
      data: {
        ...actFields,
        isPublished: true,
        images: {
          create: images,
        },
      },
    });
  }

  // 6. สร้างรายการเอกสารดาวน์โหลด (16 รายการ ครบทั้ง 4 หมวดหมู่)
  await prisma.hospitalDocument.createMany({
    data: [
      {
        title: "แบบฟอร์มคำร้องขอสำเนาประวัติการรักษาพยาบาลและใบรับรองแพทย์",
        category: "FORM",
        description:
          "สำหรับผู้ป่วยหรือผู้รับมอบอำนาจยื่นคำร้องขอประวัติการรักษาพยาบาล ณ งานเวชระเบียน",
        fileUrl: "/uploads/form-medical-record.pdf",
        fileType: "PDF",
        fileSize: "420 KB",
        sortOrder: 1,
        downloadCount: 385,
      },
      {
        title:
          "หนังสือมอบอำนาจการขอรับเอกสารทางการแพทย์และผลตรวจทางห้องปฏิบัติการ",
        category: "FORM",
        description:
          "ใช้แนบพร้อมสำเนาบัตรประชาชนของผู้ป่วยและผู้รับมอบอำนาจ กรณีผู้ป่วยไม่สามารถมาติดต่อด้วยตนเอง",
        fileUrl: "/uploads/form-power-of-attorney.pdf",
        fileType: "PDF",
        fileSize: "310 KB",
        sortOrder: 2,
        downloadCount: 290,
      },
      {
        title:
          "แบบฟอร์มลงทะเบียนขอรับบริการจัดส่งยาทางไปรษณีย์ (ผู้ป่วยโรคเรื้อรัง)",
        category: "FORM",
        description:
          "กรอกข้อมูลที่อยู่จัดส่งยาและหมายเลขโทรศัพท์ติดต่อ สำหรับผู้ป่วยนัดตรวจ Telemedicine",
        fileUrl: "/uploads/form-drug-delivery.docx",
        fileType: "DOCX",
        fileSize: "245 KB",
        sortOrder: 3,
        downloadCount: 178,
      },
      {
        title:
          "แบบฟอร์มสมัครคัดเลือกบุคคลเข้าปฏิบัติงาน (ลูกจ้างชั่วคราว / พนักงานกระทรวงฯ)",
        category: "FORM",
        description:
          "ใบสมัครงานมาตรฐานของโรงพยาบาลยางตลาด สำหรับยื่นสมัครงานที่กลุ่มงานทรัพยากรบุคคล",
        fileUrl: "/uploads/form-job-application.pdf",
        fileType: "PDF",
        fileSize: "515 KB",
        sortOrder: 4,
        downloadCount: 412,
      },
      {
        title:
          "คู่มือการใช้สิทธิหลักประกันสุขภาพแห่งชาติ (บัตรทอง 30 บาทรักษาทุกที่)",
        category: "MANUAL",
        description:
          "อธิบายขั้นตอนการเข้ารับบริการ การส่งต่อผู้ป่วย และสิทธิประโยชน์ที่ประชาชนพึงได้รับ",
        fileUrl: "/uploads/manual-uc-rights.pdf",
        fileType: "PDF",
        fileSize: "1.8 MB",
        sortOrder: 5,
        downloadCount: 320,
      },
      {
        title: "คู่มือการปฏิบัติตัวสำหรับผู้ป่วยก่อนและหลังเข้ารับการผ่าตัด",
        category: "MANUAL",
        description:
          "คำแนะนำการงดน้ำงดอาหาร การเตรียมเอกสาร และการดูแลแผลผ่าตัดเมื่อกลับบ้าน",
        fileUrl: "/uploads/manual-surgery-prep.pdf",
        fileType: "PDF",
        fileSize: "1.2 MB",
        sortOrder: 6,
        downloadCount: 195,
      },
      {
        title:
          "คู่มือการดูแลสุขภาพผู้ป่วยเบาหวานและความดันโลหิตสูงด้วยตนเองที่บ้าน",
        category: "MANUAL",
        description:
          "ตารางบันทึกค่าน้ำตาลในเลือด ค่าความดันโลหิต และแนวทางการเลือกรับประทานอาหาร",
        fileUrl: "/uploads/manual-ncd-selfcare.pdf",
        fileType: "PDF",
        fileSize: "2.4 MB",
        sortOrder: 7,
        downloadCount: 264,
      },
      {
        title: "คู่มือการลงทะเบียนใช้งานแอปพลิเคชันหมอพร้อมและจองคิวออนไลน์",
        category: "MANUAL",
        description:
          "ขั้นตอนการผูกบัญชี Line Official / แอปพลิเคชันหมอพร้อม เพื่อนัดหมายตรวจล่วงหน้า",
        fileUrl: "/uploads/manual-morprom.pdf",
        fileType: "PDF",
        fileSize: "1.5 MB",
        sortOrder: 8,
        downloadCount: 230,
      },
      {
        title:
          "แนวทางเวชปฏิบัติการดูแลผู้ป่วยโรคหลอดเลือดสมองเฉียบพลัน (Stroke Fast Track CPG)",
        category: "CLINICAL",
        description:
          "แนวทางการคัดกรอง การส่งตรวจ CT Scan และการส่งต่อผู้ป่วยโรคหลอดเลือดสมองสำหรับบุคลากร",
        fileUrl: "/uploads/clinical-stroke-cpg.pdf",
        fileType: "PDF",
        fileSize: "1.9 MB",
        sortOrder: 9,
        downloadCount: 148,
      },
      {
        title: "แนวทางการป้องกันและควบคุมการติดเชื้อในโรงพยาบาล (IC Guideline)",
        category: "CLINICAL",
        description:
          "มาตรฐานการทำความสะอาดเครื่องมือแพทย์ การแยกผู้ป่วยติดเชื้อ และการจัดการขยะติดเชื้อ",
        fileUrl: "/uploads/clinical-ic-guideline.pdf",
        fileType: "PDF",
        fileSize: "2.1 MB",
        sortOrder: 10,
        downloadCount: 132,
      },
      {
        title: "บัญชีรายการยาหลักโรงพยาบาลยางตลาด (Hospital Formulary)",
        category: "CLINICAL",
        description:
          "รายการยาในบัญชียาหลักแห่งชาติและยานอกบัญชียาหลักที่มีให้บริการในโรงพยาบาล",
        fileUrl: "/uploads/clinical-formulary.xlsx",
        fileType: "XLSX",
        fileSize: "680 KB",
        sortOrder: 11,
        downloadCount: 119,
      },
      {
        title: "ประกาศนโยบายคุ้มครองข้อมูลส่วนบุคคล (PDPA) โรงพยาบาลยางตลาด",
        category: "REGULATION",
        description:
          "แนวทางการเก็บรวบรวม ใช้ และเปิดเผยข้อมูลส่วนบุคคลด้านสุขภาพของผู้รับบริการ",
        fileUrl: "/uploads/reg-pdpa-policy.pdf",
        fileType: "PDF",
        fileSize: "890 KB",
        sortOrder: 12,
        downloadCount: 164,
      },
      {
        title:
          "ประกาศอัตราค่าบริการทางการแพทย์และค่าห้องพิเศษ โรงพยาบาลยางตลาด",
        category: "REGULATION",
        description:
          "อัตราค่าบริการตรวจรักษา ค่าห้องพิเศษเดี่ยว/รวม ตามระเบียบกระทรวงสาธารณสุข",
        fileUrl: "/uploads/reg-service-rates.pdf",
        fileType: "PDF",
        fileSize: "740 KB",
        sortOrder: 13,
        downloadCount: 285,
      },
      {
        title:
          "ประกาศเจตนารมณ์การต่อต้านการทุจริตและนโยบายไม่รับของขวัญ (No Gift Policy)",
        category: "REGULATION",
        description:
          "ประกาศเจตนารมณ์ความโปร่งใสและคุณธรรมในการดำเนินงานของหน่วยงานภาครัฐ (ITA)",
        fileUrl: "/uploads/reg-no-gift-policy.pdf",
        fileType: "PDF",
        fileSize: "520 KB",
        sortOrder: 14,
        downloadCount: 141,
      },
    ],
  });

  // 7. สร้างรายการแอปพลิเคชันและบริการออนไลน์ (10 ระบบ)
  await prisma.hospitalApp.createMany({
    data: [
      {
        name: "หมอพร้อม (MorProm)",
        tagline: "นัดหมายล่วงหน้า & ประวัติวัคซีน",
        description:
          "จองคิวตรวจผู้ป่วยนอก ตรวจสอบนัดหมายล่วงหน้า และดูประวัติการรับบริการสุขภาพดิจิทัล",
        href: "https://mohpromt.moph.go.th",
        badge: "บริการยอดนิยม",
        iconName: "Smartphone",
        gradient: "from-[#4CAF4F] to-emerald-500",
        sortOrder: 1,
      },
      {
        name: "จองคิวตรวจออนไลน์ รพ.ยางตลาด",
        tagline: "ลดเวลารอคอย ตรวจตรงเวลา",
        description:
          "ระบบลงทะเบียนจองคิวตรวจคลินิกผู้ป่วยนอกและคลินิกเฉพาะทางล่วงหน้าผ่านสมาร์ทโฟน",
        href: "#three-column-board",
        badge: "บริการออนไลน์",
        iconName: "CalendarCheck",
        gradient: "from-teal-500 to-cyan-500",
        sortOrder: 2,
      },
      {
        name: "ตรวจสอบสิทธิการรักษาพยาบาล (สปสช.)",
        tagline: "เช็กสิทธิบัตรทอง / ประกันสังคม",
        description:
          "ตรวจสอบสิทธิการรักษาพยาบาลและหน่วยบริการประจำด้วยเลขประจำตัวประชาชน 13 หลัก",
        href: "https://eservices.nhso.go.th/eServices/mobile/login.xhtml",
        badge: "ตรวจสอบสิทธิ",
        iconName: "ShieldCheck",
        gradient: "from-sky-500 to-blue-600",
        sortOrder: 3,
      },
      {
        name: "พบแพทย์ทางไกล (Telemedicine)",
        tagline: "ปรึกษาแพทย์ผ่านวิดีโอคอล",
        description:
          "บริการตรวจติดตามอาการสำหรับผู้ป่วยโรคเรื้อรังที่มีอาการคงที่ พร้อมจัดส่งยาถึงบ้าน",
        href: "#three-column-board",
        badge: "Telehealth",
        iconName: "Video",
        gradient: "from-emerald-600 to-teal-600",
        sortOrder: 4,
      },
      {
        name: "LINE Official โรงพยาบาลยางตลาด",
        tagline: "สอบถามข้อมูล & แจ้งเตือนนัดตรวจ",
        description:
          "ช่องทางติดต่อสอบถามข้อมูลบริการ ตารางออกตรวจแพทย์ และรับข่าวสารสุขภาพจากโรงพยาบาล",
        href: "#footer-contact",
        badge: "ติดต่อสอบถาม",
        iconName: "MessageCircle",
        gradient: "from-[#4CAF4F] to-emerald-500",
        sortOrder: 5,
      },
      {
        name: "ระบบรับเรื่องร้องเรียนและข้อเสนอแนะ",
        tagline: "ร่วมพัฒนาคุณภาพบริการ รพ.",
        description:
          "ช่องทางแจ้งข้อเสนอแนะ คำชมเชย หรือร้องเรียนด้านบริการเพื่อการปรับปรุงอย่างต่อเนื่อง",
        href: "#footer-contact",
        badge: "เสียงจากผู้รับบริการ",
        iconName: "HeartPulse",
        gradient: "from-amber-500 to-orange-500",
        sortOrder: 6,
      },
      {
        name: "ระบบค้นหาข้อมูลยาและคำแนะนำการใช้ยา",
        tagline: "คลังความรู้ด้านยาโดยเภสัชกร",
        description:
          "สืบค้นข้อมูลสรรพคุณ วิธีรับประทาน และข้อควรระวังของยาที่ได้รับจากโรงพยาบาล",
        href: "#three-column-board",
        badge: "กลุ่มงานเภสัชกรรม",
        iconName: "FileSearch",
        gradient: "from-teal-500 to-cyan-500",
        sortOrder: 7,
      },
      {
        name: "ศูนย์ข้อมูลเปิดเผยสาธารณะ (ITA)",
        tagline: "โปร่งใส ตรวจสอบได้",
        description:
          "ข้อมูลการประเมินคุณธรรมและความโปร่งใสในการดำเนินงานของหน่วยงานภาครัฐ",
        href: "#documents-section",
        badge: "ธรรมาภิบาล",
        iconName: "Globe",
        gradient: "from-sky-500 to-blue-600",
        sortOrder: 8,
      },
    ],
  });

  // 8. สร้างข้อมูลป๊อปอัปประชาสัมพันธ์ก่อนเข้าเว็บไซต์ (14 รายการ: เปิดแสดง 6, ซ่อน 8)
  await prisma.popupSlide.createMany({
    data: [
      // --- เปิดแสดงบน Popup หน้าแรก (ครบ 6 สไลด์พอดี) ---
      {
        title:
          "ประชาสัมพันธ์: แจ้งตารางออกตรวจแพทย์เฉพาะทาง ประจำเดือนนี้ คลินิกผู้ป่วยนอก",
        imageUrl: IMG.doctor1,
        linkUrl: "#three-column-board",
        sortOrder: 1,
        isActive: true,
      },
      {
        title:
          "รณรงค์ฉีดวัคซีนป้องกันไข้หวัดใหญ่ตามฤดูกาล ฟรี! สำหรับประชาชน 7 กลุ่มเสี่ยง",
        imageUrl: IMG.hospital2,
        linkUrl: "#news-section",
        sortOrder: 2,
        isActive: true,
      },
      {
        title:
          "เปิดให้บริการคลินิกพิเศษนอกเวลาราชการ (SMC) วันจันทร์ - ศุกร์ 16.30 - 20.30 น.",
        imageUrl: IMG.hospital1,
        linkUrl: "#apps-section",
        sortOrder: 3,
        isActive: true,
      },
      {
        title:
          "บริการพบแพทย์ทางไกล (Telemedicine) และจัดส่งยาถึงบ้าน สำหรับผู้ป่วยโรคเรื้อรัง",
        imageUrl: IMG.pharmacy1,
        linkUrl: "#apps-section",
        sortOrder: 4,
        isActive: true,
      },
      {
        title:
          "หน่วยแพทย์เคลื่อนที่ พอ.สว. ออกให้บริการตรวจสุขภาพและทันตกรรมฟรีในชุมชน",
        imageUrl: IMG.community1,
        linkUrl: "#activities-section",
        sortOrder: 5,
        isActive: true,
      },
      {
        title:
          "เชิญชวนประชาชนร่วมบริจาคโลหิต เติมเต็มคลังเลือดสำรองช่วยชีวิตผู้ป่วยฉุกเฉิน",
        imageUrl: IMG.community2,
        linkUrl: "#news-section",
        sortOrder: 6,
        isActive: true,
      },

      // --- รายการสำรองที่ปิดการแสดงผลไว้ (8 รายการ สำหรับทดสอบสลับเปิด/ปิด และ Pagination) ---
      {
        title:
          "ประกาศรับสมัครบุคคลเพื่อเลือกสรรเป็นพนักงานราชการทั่วไป ตำแหน่ง พยาบาลวิชาชีพ",
        imageUrl: IMG.doctor2,
        linkUrl: "#three-column-board",
        sortOrder: 7,
        isActive: false,
      },
      {
        title:
          "แจ้งย้ายจุดให้บริการเจาะเลือดและห้องปฏิบัติการเทคนิคการแพทย์ชั่วคราว",
        imageUrl: IMG.lab1,
        linkUrl: "#news-section",
        sortOrder: 8,
        isActive: false,
      },
      {
        title:
          "คลินิกกายภาพบำบัดและฟื้นฟูสมรรถภาพผู้ป่วยโรคหลอดเลือดสมอง (Stroke Fast Track)",
        imageUrl: IMG.rehab1,
        linkUrl: "#news-section",
        sortOrder: 9,
        isActive: false,
      },
      {
        title:
          "คลินิกทันตกรรมคุณภาพ เปิดให้บริการขูดหินปูน อุดฟัน ถอนฟัน และผ่าฟันคุด",
        imageUrl: IMG.dental1,
        linkUrl: "#apps-section",
        sortOrder: 10,
        isActive: false,
      },
      {
        title:
          "การใช้ยาปฏิชีวนะอย่างสมเหตุผล (RDU) กินยาให้ครบตามแพทย์สั่ง ป้องกันเชื้อดื้อยา",
        imageUrl: IMG.pharmacy2,
        linkUrl: "#news-section",
        sortOrder: 11,
        isActive: false,
      },
      {
        title:
          "ประกาศประกวดราคาซื้อเวชภัณฑ์มิใช่ยา ประเภทวัสดุการแพทย์ทั่วไป (e-bidding)",
        imageUrl: IMG.document1,
        linkUrl: "#three-column-board",
        sortOrder: 12,
        isActive: false,
      },
      {
        title:
          "ดาวน์โหลดแบบฟอร์มคำร้องขอประวัติการรักษาพยาบาลและคู่มือการใช้สิทธิบัตรทอง",
        imageUrl: IMG.document1,
        linkUrl: "#documents-section",
        sortOrder: 13,
        isActive: false,
      },
      {
        title:
          "โรงพยาบาลยางตลาดผ่านการรับรองมาตรฐานคุณภาพสถานพยาบาล (HA) ประจำปี",
        imageUrl: IMG.hospital1,
        linkUrl: "#about-director",
        sortOrder: 14,
        isActive: false,
      },
    ],
  });

  console.log("✅ สร้างข้อมูล Dummy ครบทุกโมดูลเรียบร้อยแล้ว!");
}

main()
  .catch((e) => {
    console.error("❌ เกิดข้อผิดพลาดในการ Seed ข้อมูล:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
