export interface CoreValueItem {
  letter: string;
  title: string;
  en: string;
}

export interface HospitalSettingsData {
  hospitalName: string;
  hospitalSubName: string;
  address: string;
  phone: string;
  emergencyPhone: string;
  directorName: string;
  directorPosition: string;
  directorAffiliation: string;
  directorImage: string;
  vision: string;
  sharedGoal: string;
  missionPrimaryTitle: string;
  missionFiveAreas: string[];
  missionSecondaryTitle: string;
  coreValues: CoreValueItem[];
  strategicYear: string;
  strategicFocus: string[];
  pharmacyTitle: string;
  pharmacyDescription: string;
  pharmacyImage: string;
}

export const DEFAULT_HOSPITAL_SETTINGS: HospitalSettingsData = {
  hospitalName: "โรงพยาบาลยางตลาด",
  hospitalSubName: "Yangtalad Hospital • จังหวัดกาฬสินธุ์",
  address: "อำเภอยางตลาด จังหวัดกาฬสินธุ์",
  phone: "043-891-xxx",
  emergencyPhone: "1669",
  directorName: "นายสมานมิตร อัฐนาค",
  directorPosition: "ผู้อำนวยการโรงพยาบาลยางตลาด",
  directorAffiliation: "สำนักงานสาธารณสุขจังหวัดกาฬสินธุ์",
  directorImage: "/images/director.jpg",
  vision: "เป็นโรงพยาบาลแม่ข่ายที่เป็นเลิศในจังหวัดกาฬสินธุ์ ภายในปี 2570",
  sharedGoal: "ประชาชนสุขภาพดี เจ้าหน้าที่มีความสุข ระบบสุขภาพยั่งยืน",
  missionPrimaryTitle: "1. พัฒนากระบวนการบริการสุขภาพ 5 ด้าน ให้ได้มาตรฐาน",
  missionFiveAreas: [
    "ด้านการส่งเสริมสุขภาพ",
    "ด้านการควบคุมและป้องกันโรค",
    "ด้านการรักษาพยาบาล",
    "ด้านการฟื้นฟู",
    "ด้านการคุ้มครองผู้บริโภค",
  ],
  missionSecondaryTitle: "2. พัฒนาการบริการสุขภาพระดับแม่ข่ายที่มีคุณภาพ",
  coreValues: [
    { letter: "M", title: "ตรงต่อเวลา", en: "Mastery & Punctuality" },
    {
      letter: "O",
      title: "องค์กรแห่งการเรียนรู้",
      en: "Organization Learning",
    },
    { letter: "P", title: "ผู้ป่วยเป็นศูนย์กลาง", en: "Patient Centered" },
    { letter: "H", title: "ทำงานเป็นทีม", en: "Harmony & Teamwork" },
  ],
  strategicYear: "2567",
  strategicFocus: [
    "การดำเนินงานด้านคลินิกรายสาขา จำนวน 4 สาขา 5 โรค (Sepsis ทุกสาขา, Stroke, STEMI, Trauma, CKD) ผ่านเกณฑ์",
    "ความเสี่ยงระดับ E ขึ้นไป ได้รับการทบทวน RCA (Root Cause Analysis)",
    "ขับเคลื่อนมาตรฐานความปลอดภัย 3P Safety (Patient, Personnel, People)",
    "ผ่านยุทธศาสตร์จังหวัดทุกตัวชี้วัด",
  ],
  pharmacyTitle: "ใส่ใจทุกขั้นตอนการใช้ยา เพื่อความปลอดภัยสูงสุดของผู้ป่วย",
  pharmacyDescription:
    "กลุ่มงานเภสัชกรรม โรงพยาบาลยางตลาด ให้บริการข้อมูลข่าวสารด้านยา (เภสัชสารสนเทศ) การเฝ้าระวังอาการไม่พึงประสงค์จากการใช้ยา และสื่อวิดีทัศน์ความรู้สุขภาพที่เข้าใจง่ายสำหรับประชาชนทุกคน",
  pharmacyImage:
    "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=900&q=80",
};

export const DEFAULT_HOSPITAL_APPS = [
  {
    name: "หมอพร้อม (MorProm)",
    tagline: "ประวัติสุขภาพและนัดหมาย",
    description:
      "ตรวจสอบประวัติการรักษา ใบรับรองแพทย์ดิจิทัล และแจ้งเตือนนัดหมายออนไลน์",
    href: "https://mohpromt.moph.go.th",
    badge: "แอปกระทรวงฯ",
    iconName: "Smartphone",
    gradient: "from-[#4CAF4F] to-emerald-500",
    sortOrder: 1,
  },
  {
    name: "จองคิวตรวจออนไลน์",
    tagline: "Smart Hospital Queue",
    description:
      "จองคิวตรวจล่วงหน้า เช็กสถานะคิวห้องตรวจและห้องยาแบบเรียลไทม์ ลดเวลารอคอย",
    href: "#news-section",
    badge: "บริการผู้ป่วยนอก",
    iconName: "CalendarCheck",
    gradient: "from-teal-500 to-cyan-500",
    sortOrder: 2,
  },
  {
    name: "ตรวจสอบสิทธิการรักษา",
    tagline: "สปสช. / ประกันสังคม / ข้าราชการ",
    description:
      "ตรวจสอบสิทธิหลักประกันสุขภาพแห่งชาติ และหน่วยบริการประจำตัวได้ทันที",
    href: "https://eservices.nhso.go.th/eServices/mobile/login.xhtml",
    badge: "ตรวจสอบสิทธิ",
    iconName: "ShieldCheck",
    gradient: "from-sky-500 to-blue-600",
    sortOrder: 3,
  },
  {
    name: "พบแพทย์ทางไกล (Telemed)",
    tagline: "Telemedicine & Home Care",
    description:
      "ปรึกษาแพทย์และติดตามอาการผู้ป่วยเรื้อรังผ่านระบบวิดีโอคอลพร้อมจัดส่งยาถึงบ้าน",
    href: "#pharmacy-highlight",
    badge: "คลินิกออนไลน์",
    iconName: "Video",
    gradient: "from-emerald-600 to-teal-600",
    sortOrder: 4,
  },
  {
    name: "LINE Official รพ.ยางตลาด",
    tagline: "ติดต่อสอบถาม & ข่าวสารด่วน",
    description:
      "ช่องทางติดต่อสื่อสารกับเจ้าหน้าที่ รับข่าวประชาสัมพันธ์ และตารางออกตรวจแพทย์",
    href: "#three-column-board",
    badge: "LINE OA",
    iconName: "MessageCircle",
    gradient: "from-green-500 to-[#4CAF4F]",
    sortOrder: 5,
  },
  {
    name: "สมุดสุขภาพประชาชน",
    tagline: "Personal Health Record",
    description:
      "บันทึกผลตรวจสุขภาพประจำปี ความดันโลหิต ระดับน้ำตาล และผลตรวจทางห้องปฏิบัติการ",
    href: "https://healthid.moph.go.th",
    badge: "Health ID",
    iconName: "Activity",
    gradient: "from-cyan-500 to-teal-500",
    sortOrder: 6,
  },
  {
    name: "ข้อมูลสาธารณะ & ITA",
    tagline: "ความโปร่งใสและจัดซื้อจัดจ้าง",
    description:
      "ศูนย์ข้อมูลข่าวสารราชการ ประกาศจัดซื้อจัดจ้าง และช่องทางรับฟังความคิดเห็นประชาชน",
    href: "#three-column-board",
    badge: "โปร่งใสตรวจสอบได้",
    iconName: "FileSearch",
    gradient: "from-amber-500 to-orange-500",
    sortOrder: 7,
  },
];
