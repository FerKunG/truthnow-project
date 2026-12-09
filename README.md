# TruthNOW · Phase 2

## Hosted demo

The static demo is published at <https://ferkung.github.io/truthnow-project/>.
Local claim analysis and browser-side storage work in the hosted demo. Google
Fact Check evidence lookup requires the server route and API key, so that
optional feature is unavailable on GitHub Pages. Run the app locally with the
server configuration described below to use it.

พื้นที่ทำงานตรวจสอบข้อกล่าวอ้างแบบ local-first สำหรับพลเมือง ทีมข่าว และห้องเรียน
สร้างด้วย Next.js App Router, React, TypeScript, Tailwind CSS และคอมโพเนนต์สไตล์ shadcn/ui

> **สถานะโครงการ:** ต้นแบบ Phase 2 — วิเคราะห์ในเบราว์เซอร์เป็นหลัก และมีชั้นค้นหลักฐาน
> ผ่าน route handler ฝั่งเซิร์ฟเวอร์ (Google Fact Check Tools API) เมื่อผู้ดูแลตั้งค่าคีย์ไว้
> ไม่มีระบบล็อกอิน และไม่ใช่บริการตรวจสอบข้อเท็จจริงอย่างเป็นทางการ

---

## เริ่มใช้งาน

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck  # ตรวจ TypeScript
npm test           # ชุดทดสอบเอนจิน + การรวมหลักฐาน (vitest)
npm run build      # production build
npm start          # รัน production build
```

ต้องใช้ Node.js 20.9+ (แนะนำ 22 LTS) และเชื่อมต่อเน็ตเฉพาะตอนติดตั้ง/ดาวน์โหลดฟอนต์ครั้งแรก

### เปิดชั้นค้นหลักฐาน Fact Check (ไม่บังคับ)

1. เปิดใช้ **Fact Check Tools API** ในโปรเจกต์ Google Cloud แล้วสร้าง API key
2. คัดลอก `.env.example` เป็น `.env.local` และใส่ค่า `GOOGLE_FACTCHECK_API_KEY`
3. รีสตาร์ต `npm run dev` หรือ build ใหม่

ถ้าไม่ตั้งค่าคีย์ แอปยังใช้งานได้ครบ: ผลมาจากกติกาในเครื่อง และ Truth Card จะแสดงสถานะ
“ยังไม่ได้เชื่อมต่อฐานข้อมูล Fact Check” พร้อมลิงก์ค้นต่อด้วยตัวเอง — ระบบจะไม่แต่งหลักฐานขึ้นเอง
คีย์ถูกอ่านเฉพาะใน route handler (`src/app/api/evidence/route.ts`) และไม่ถูกส่งไปยังเบราว์เซอร์

---

## หน้าในระบบ

| เส้นทาง | หน้า | ลักษณะการทำงาน |
| --- | --- | --- |
| `/` | Landing | แนะนำผลิตภัณฑ์ ตัวอย่างผลที่คำนวณจริงจากเอนจิน แผนที่ตัวอย่าง และข้อจำกัด |
| `/dashboard` | ภาพรวม | สถิติจากประวัติในเครื่อง กราฟ 7 วัน สัดส่วนสถานะ และชุดตัวอย่างแยกส่วน |
| `/scanner` | AI News Scanner | วิเคราะห์ข้อความ/ลิงก์ด้วยกติกาในเครื่อง พร้อมค้นบทความ Fact Check ที่เกี่ยวข้อง |
| `/verify-image` | Image Verification | อ่าน metadata/EXIF, มิติ, ชนิดไฟล์ และ SHA-256 โดยไม่ส่งไฟล์ออก |
| `/heatmap` | แผนที่สัญญาณ | แผนที่ SVG 77 จังหวัด ใช้ชุดข้อมูลตัวอย่างเท่านั้น |
| `/trends` | แนวโน้มหัวข้อ | กราฟและตารางแยก “ข้อมูลในเครื่อง” กับ “ชุดตัวอย่าง” |
| `/truth-card/[id]` | XAI Truth Card | คำอธิบายผลทุกสัญญาณ บทความอ้างอิงจริง ที่มาของผล และ SIFT checklist |
| `/evidence` | คลังแหล่งข้อมูล | ลิงก์องค์กรจริง เครื่องตรวจชั้นโดเมน นิยามสถานะ และเครื่องมือภาพ |
| `/history` | ประวัติการตรวจ | ค้นหา กรอง เรียง ลบ และส่งออก CSV/JSON จาก localStorage |
| `/admin` | จัดการระบบ | ปรับความไว/กติกา จัดการข้อมูลและดูบันทึกกิจกรรมในเครื่อง |

หน้า `loading.tsx`, `not-found.tsx` และ `error.tsx` มีสถานะรองรับครบ
ทุกหน้าใช้ App Shell เดียวกัน (ยกเว้น Landing ที่ใช้ Marketing Shell)

---

## หลักการที่ห้ามละเมิด

1. **ไม่สร้างหลักฐานขึ้นเอง** — ระบบแนบเฉพาะลิงก์ที่ผู้ใช้ให้มา และบทความที่ค้นพบจริงจาก Fact Check API
2. **ไม่เรียก LLM** — การวิเคราะห์ใช้กติกาภาษา (`src/lib/analysis.ts`) ในเบราว์เซอร์
   ส่วนหลักฐานมาจาก API ภายนอกที่ผู้ดูแลตั้งค่า และไม่ถูกนำไปสร้างคำตัดสินขึ้นใหม่
3. **ไม่เปิดอ่านเนื้อหาเว็บปลายทาง** — ไม่ตรวจว่าเนื้อหาตรงกับข้อความหรือไม่
4. **ไม่ค้นภาพย้อนกลับ** — หน้าตรวจภาพอ่าน metadata และแฮชไฟล์ พร้อมลิงก์เครื่องมือภายนอก
5. **แยกข้อมูลตัวอย่างชัดเจน** — ทุกจุดที่แสดงชุดสาธิตมีป้าย “ข้อมูลตัวอย่างสำหรับสาธิต”
6. **สถานะไม่ใช่คำตัดสิน** — “พบแหล่งอ้างอิง” = พบบทความตรวจสอบที่สนับสนุนให้เปิดอ่าน ไม่ได้ยืนยันความจริง
7. **ลิงก์โดเมนเดียวไม่พอ** — ลิงก์ทางการ/องค์กรตรวจสอบเป็นเพียงบริบทสนับสนุน ไม่ทำให้ผลเป็น `verified`

### คำศัพท์สถานะที่ล็อกไว้

| ค่า | ป้ายไทย | ความหมาย |
| --- | --- | --- |
| `verified` | พบแหล่งอ้างอิง | พบบทความ Fact Check ที่เกี่ยวข้องและสนับสนุนข้อกล่าวอ้าง (ต้องมีหลักฐาน ไม่ใช่แค่ลิงก์) |
| `misleading` | ชวนเข้าใจผิด | พบบทความที่ชี้ว่าไม่จริง/ทำให้เข้าใจผิด หรือสัญญาณชี้นำเกินเกณฑ์ |
| `unverified` | ยังตรวจสอบไม่ได้ | ไม่พบบทความที่ตรงพอ และไม่มีสัญญาณชี้นำเกินเกณฑ์ |
| `insufficient` | ข้อมูลไม่พอ | ข้อความสั้น/ไม่มีข้อกล่าวอ้างที่ตรวจได้/ขาดบริบท |

ทุกสถานะมีไอคอนและข้อความกำกับ ไม่ใช้สีอย่างเดียว และมีคำเตือนกำกับทุกครั้ง
Truth Card แสดง “ที่มาของผล” (`basis`) แยกชัดเจน: `language`, `evidence`, `mixed`, `context`, `insufficient`

---

## สถาปัตยกรรม

```text
truthnow/
├─ design-system/
│  ├─ MASTER.md              # หลักการออกแบบและกฎความน่าเชื่อถือ
│  └─ tokens.css             # design tokens (สี ระยะ เงา ฯลฯ)
├─ scripts/build-map.mjs     # สร้างพิกัด SVG 77 จังหวัด
├─ tests/engine.test.ts      # ชุดทดสอบกติกา + การรวมหลักฐาน (vitest)
├─ vitest.config.mts
├─ .env.example              # ตัวแปรสภาพแวดล้อม (Fact Check API key)
├─ src/
│  ├─ app/                   # App Router
│  │  ├─ (app)/              # shell สำหรับพื้นที่ทำงาน
│  │  ├─ api/evidence/       # route handler ค้น Google Fact Check
│  │  ├─ page.tsx            # landing
│  │  ├─ loading.tsx / error.tsx / not-found.tsx
│  │  └─ globals.css         # Tailwind theme + utilities
│  ├─ components/
│  │  ├─ ui/                 # primitives สไตล์ shadcn (Radix + CVA)
│  │  ├─ app-shell/          # sidebar, topbar, command palette
│  │  ├─ marketing/          # header/footer ของ landing
│  │  ├─ scanner/ truth-card/ image/ heatmap/ trends/
│  │  ├─ dashboard/ history/ evidence/ admin/
│  │  ├─ charts.tsx          # SVG chart components
│  │  └─ shared.tsx          # trust/source/signal/empty-state components
│  ├─ data/
│  │  ├─ demo.ts             # ชุดข้อมูลตัวอย่าง + คลังแหล่งจริง
│  │  └─ thailand-map.ts     # geometry 77 จังหวัดที่ generate แล้ว
│  └─ lib/
│     ├─ analysis.ts         # rule engine + source classifier
│     ├─ evidence.ts         # rating/similarity/verdict merging + client fetch
│     ├─ image.ts            # EXIF/SHA-256/metadata
│     ├─ scan.ts             # สร้าง ScanRecord/export text
│     ├─ store.tsx           # React context + localStorage
│     ├─ storage.ts          # safe IO, CSV/JSON download
│     ├─ constants.ts        # verdict/category/SIFT/format
│     └─ types.ts
└─ README.md
```

### การไหลของข้อมูล

1. ผู้ใช้ป้อนข้อความ/ลิงก์/ภาพ → `ScanComposer` หรือ `ImageVerifier`
2. `analyzeClaim` ตรวจกติกาในเบราว์เซอร์ (ภาษา, ความเร่งด่วน, แหล่งที่มา, บริบทเตือนภัย, หมวด)
3. ถ้าเปิด “ค้นหลักฐาน Fact Check” → `requestEvidence` ส่งเฉพาะข้อกล่าวอ้างไปยัง `/api/evidence`
4. route handler เรียก Google Fact Check, จัดกลุ่มคำตัดสิน, คำนวณความใกล้เคียง และแคชผลชั่วคราว
5. `applyEvidence` รวมผลภาษา + หลักฐาน → กำหนด `verdict`/`basis` โดยไม่แต่งหลักฐานเพิ่ม
6. `createScanRecord` รวมผลเป็น `ScanRecord` → `addScan` บันทึกใน `localStorage` (ถ้าเปิด)
7. Truth Card อ่านผลจาก store และแสดงที่มาของผล บทความอ้างอิง และข้อจำกัด

### ชั้นหลักฐาน (evidence layer)

- ผู้ให้บริการแรก: **Google Fact Check Tools API** (`claims:search`) รองรับภาษาไทย
- คำค้นถูกทำความสะอาด (ตัด “ตรวจสอบแล้วพบว่า”, “อย่าแชร์ต่อ”, URL, เครื่องหมายคำพูด)
- บทความจะถูกใช้ประกอบผลเมื่อความใกล้เคียง (character-bigram Dice) ≥ 45%
- จัดกลุ่มคำตัดสิน: `refutes` / `supports` / `mixed` / `unrated` — เก็บคำตัดสินดิบไว้แสดงเสมอ
- มีเพดานอัตราการเรียก (20 ครั้ง/นาที/IP), timeout 8 วินาที และแคช 10 นาทีในหน่วยความจำ
- ถ้าคำค้นภาษาไทยไม่พบ จะลองค้นอีกครั้งโดยไม่กรองภาษา แล้วแสดงรหัสภาษาของบทความ
- ลำดับความสำคัญของแหล่งข่าว (`src/lib/publishers.ts`): Thai PBS Verify, ศูนย์ต่อต้านข่าวปลอม,
  ไทยรัฐทีวี, NBT, กรมประชาสัมพันธ์, มติชน, ประชาไท, อิศรา, The Standard, Bangkok Post
  ถูกยกขึ้นก่อนเมื่อความใกล้เคียงใกล้กัน — ตั้งค่าได้ที่ `/admin` เป็น `thai-first` (ค่าเริ่มต้น),
  `thai-only` หรือ `all` การจัดลำดับ **ไม่เปลี่ยนคำตัดสินของผู้เผยแพร่** และไม่ทำให้ผลเป็น “จริง”
- รายชื่อนี้เป็น allow-list เพื่อการจัดลำดับ/ติดป้ายเท่านั้น ไม่ใช่การรับรองความถูกต้อง

### Storage keys

- `truthnow.phase2.history.v1` — ประวัติผลการตรวจ
- `truthnow.phase2.settings.v1` — การตั้งค่า
- `truthnow.phase2.audit.v1` — บันทึกกิจกรรมในเครื่อง
- `truthnow.phase2.pending.v1` — ผลล่าสุดที่ยังไม่บันทึก (sessionStorage)
- `truthnow.phase2.sift.<scanId>` — ความคืบหน้า checklist SIFT

ข้อมูลทั้งหมดอยู่ในเบราว์เซอร์ ล้างได้จาก `/admin` หรือ `/history`

---

## ข้อจำกัดที่ต้องสื่อสารเสมอ

- ผลวิเคราะห์มาจากกติกาที่เขียนไว้ล่วงหน้า **ไม่ใช่ AI/LLM และไม่ใช่ความน่าจะเป็นของความจริง**
- คำตัดสินในบทความ Fact Check เป็นของผู้เผยแพร่แต่ละราย ไม่ใช่คำตัดสินของ TruthNOW
- การค้นหลักฐานจับคู่จากถ้อยคำเท่านั้น บทความที่ใกล้เคียงอาจกล่าวถึงคนละเหตุการณ์หรือคนละช่วงเวลา
- ไม่พบบทความ **ไม่ได้แปลว่าข้อความจริง** และพบบทความสนับสนุนก็ไม่ได้แปลว่าทุกถ้อยคำจริง
- ระบบไม่ตรวจข้อเท็จจริงแทนมนุษย์ ไม่ยืนยันตัวผู้โพสต์ และไม่ตรวจ deepfake
- แผนที่ใช้ชุดตัวอย่างและไม่มีข้อมูลตำแหน่งผู้ใช้จริง
- ประวัติในเครื่องสะท้อนเฉพาะผู้ใช้เบราว์เซอร์นี้ ไม่ใช่สถิติสาธารณะ
- เมื่อเปิดค้นหลักฐาน ระบบส่งเฉพาะข้อความข้อกล่าวอ้างไปยัง Fact Check API — ไม่ส่งประวัติ ไฟล์ภาพ หรือ metadata
- ลิงก์ภายนอกอยู่ในความรับผิดชอบของเว็บปลายทาง

---

## Design system

ดูรายละเอียดที่ `design-system/MASTER.md`

- Navy `#0B1F3A` สำหรับพื้นที่แบรนด์, primary action `#0B63E5` (ผ่านคอนทราสต์ 5.34:1 กับตัวอักษรขาว) และ brand accent `#1677FF` สำหรับกราฟิก/แผนที่, canvas `#F4F7FC`
- ตัวอักษร IBM Plex Sans Thai (เนื้อหา) + Space Grotesk (ตัวเลข/eyebrow)
- Card radius 12–16px, เงาเบา, glassmorphism เฉพาะ topbar/hero
- สถานะทุกจุดมี icon + text, คอนทราสต์ผ่านเกณฑ์, รองรับ `prefers-reduced-motion`
- คอมโพเนนต์หลัก: Button, Badge, Card, Dialog, Select, Segmented, Tabs, Switch, Tooltip, Progress, Skeleton

---

## QA checklist

- [x] `npm run typecheck` ผ่าน
- [x] `npm test` ผ่าน — 55 tests (ชุดข้อความไทย labelled, การจัดกลุ่มคำตัดสิน, similarity, การรวมผล, route handler, การจัดลำดับสื่อไทย)
- [x] `npm run build` ผ่าน (Next.js 16.5.1, static 10 หน้า + dynamic scanner/truth-card/api)
- [x] ทดสอบทุกหน้าในเบราว์เซอร์ Desktop / Tablet / Mobile (390 / 768 / 1024 / 1440 px)
- [x] ตรวจ console error, overflow แนวนอน, keyboard focus และ contrast — Lighthouse Accessibility 100 ทุกหน้า
- [x] ทดสอบ flow: สแกน → Truth Card → ประวัติ → ส่งออก CSV/JSON → ลบ
- [x] ทดสอบ flow: อัปโหลดภาพ → ผล metadata/SHA-256 → Truth Card
- [x] ทดสอบสถานะหลักฐาน: ยังไม่ตั้งค่าคีย์ / ไม่พบบทความ / ข้อผิดพลาด / พบบทความ + ลองค้นใหม่
- [x] ทดสอบว่าลิงก์โดเมนทางการเพียงอย่างเดียวไม่ทำให้ผลเป็น “พบแหล่งอ้างอิง”
- [x] ทดสอบว่าข้อความเตือน/บทความตรวจสอบไม่ถูกให้คะแนนชี้นำจากข้อกล่าวอ้างที่ยกมา
- [x] ทดสอบผลชั่วคราวเมื่อปิด “บันทึกประวัติ”, แบนเนอร์ในประวัติ และการซ่อน
- [x] ทดสอบความไว/ปิดกติกาใน Admin แล้วตรวจการเปิดเผยใน Truth Card และรีเซ็ตค่าเริ่มต้น
- [x] ตรวจว่าป้าย “ข้อมูลตัวอย่าง” แสดงทุกจุดของข้อมูลสาธิต
- [x] ตรวจ clipboard fallback เมื่อเบราว์เซอร์ไม่อนุญาตให้เขียนคลิปบอร์ด
- [x] เก็บกวาดข้อมูลทดสอบใน localStorage และลบไฟล์ QA harness ออกแล้ว

---

## License / หมายเหตุ

โครงการเพื่อการศึกษาและการสาธิต ไม่ได้มีส่วนได้ส่วนเสียกับองค์กรที่ลิงก์ไปยัง
ชื่อบุคคล องค์กร และเหตุการณ์ในชุดตัวอย่างเป็นข้อมูลสมมติ
