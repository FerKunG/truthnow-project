import {
  Activity,
  FileSearch,
  History,
  Image,
  LayoutDashboard,
  Map as MapIcon,
  ScanLine,
  ScanText,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  key: string;
  description?: string;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: "ศูนย์ปฏิบัติการ",
    items: [
      {
        href: "/dashboard",
        label: "ภาพรวม",
        icon: LayoutDashboard,
        key: "dashboard",
        description: "สถิติ สัญญาณล่าสุด และจุดที่ต้องตรวจต่อ",
      },
      {
        href: "/scanner",
        label: "สแกนข่าว",
        icon: ScanText,
        key: "scanner",
        description: "วิเคราะห์ข้อความหรือลิงก์อย่างมีคำอธิบาย",
      },
      {
        href: "/verify-image",
        label: "ตรวจสอบภาพ",
        icon: Image,
        key: "verify-image",
        description: "ตรวจ metadata และลายนิ้วมือของไฟล์ภาพ",
      },
      {
        href: "/heatmap",
        label: "แผนที่ความเสี่ยง",
        icon: MapIcon,
        key: "heatmap",
        description: "มุมมองภูมิศาสตร์ของสัญญาณที่ถูกตรวจ",
      },
      {
        href: "/trends",
        label: "แนวโน้มหัวข้อ",
        icon: TrendingUp,
        key: "trends",
        description: "หัวข้อที่กำลังเร่งตัวและการกระจายตามหมวด",
      },
    ],
  },
  {
    label: "หลักฐานและประวัติ",
    items: [
      {
        href: "/evidence",
        label: "คลังแหล่งข้อมูล",
        icon: FileSearch,
        key: "evidence",
        description: "เครื่องมือและองค์กรจริงสำหรับตรวจต่อ",
      },
      {
        href: "/history",
        label: "ประวัติการตรวจ",
        icon: History,
        key: "history",
        description: "ผลที่เก็บในเบราว์เซอร์นี้",
      },
    ],
  },
  {
    label: "ระบบ",
    items: [
      {
        href: "/admin",
        label: "จัดการระบบ",
        icon: Settings2,
        key: "admin",
        description: "กติกา ความไว และข้อมูลในเครื่อง",
      },
    ],
  },
];

export const PAGE_META: Record<
  string,
  { title: string; description: string; eyebrow: string }
> = {
  dashboard: {
    title: "ภาพรวมศูนย์ตรวจสอบ",
    description: "ติดตามสัญญาณล่าสุดและเริ่มตรวจข้อกล่าวอ้างที่สำคัญ",
    eyebrow: "Operations overview",
  },
  scanner: {
    title: "สแกนข้อความและลิงก์",
    description:
      "วิเคราะห์สัญญาณภาษาและแหล่งอ้างอิง พร้อมคำอธิบายที่ตรวจสอบย้อนกลับได้",
    eyebrow: "Smart capture",
  },
  "verify-image": {
    title: "ตรวจสอบภาพและ metadata",
    description:
      "ตรวจข้อมูลไฟล์ ลายนิ้วมือดิจิทัล และร่องรอยที่ควรถามต่อก่อนแชร์ภาพ",
    eyebrow: "Image provenance",
  },
  heatmap: {
    title: "แผนที่สัญญาณทั่วประเทศ",
    description:
      "สำรวจการกระจายของสัญญาณที่ถูกตรวจตามจังหวัดและหมวดเนื้อหา",
    eyebrow: "Geographic signals",
  },
  trends: {
    title: "แนวโน้มและหัวข้อที่เร่งตัว",
    description:
      "ดูการเปลี่ยนแปลงของปริมาณการตรวจ สัดส่วนความเสี่ยง และหมวดที่ต้องจับตา",
    eyebrow: "Topic intelligence",
  },
  evidence: {
    title: "คลังหลักฐานและแหล่งข้อมูล",
    description:
      "เชื่อมต่อไปยังองค์กรและเครื่องมือจริง พร้อมวิธีอ่านชั้นความน่าเชื่อถือของโดเมน",
    eyebrow: "Evidence explorer",
  },
  history: {
    title: "ประวัติการตรวจสอบ",
    description:
      "ผลทั้งหมดถูกเก็บในเบราว์เซอร์นี้ เปิดดูหลักฐานหรือส่งออกได้ทุกเมื่อ",
    eyebrow: "Your workspace",
  },
  admin: {
    title: "จัดการระบบและกติกา",
    description:
      "ปรับความไวของเอนจิน จัดการกติกาที่อธิบายได้ และดูแลข้อมูลในเครื่อง",
    eyebrow: "Workspace controls",
  },
  "truth-card": {
    title: "XAI Truth Card",
    description: "คำอธิบายผล สัญญาณที่ตรวจพบ และขั้นตอนตรวจต่อ",
    eyebrow: "Explainable result",
  },
};

export const MOBILE_NAV_ITEMS: NavItem[] = [
  NAV_GROUPS[0].items[0],
  NAV_GROUPS[0].items[1],
  NAV_GROUPS[0].items[3],
  NAV_GROUPS[1].items[1],
];

export const COMMAND_ICONS = {
  scan: ScanLine,
  evidence: FileSearch,
  activity: Activity,
  shield: ShieldCheck,
  sliders: SlidersHorizontal,
};
