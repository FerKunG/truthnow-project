/**
 * Builds a compact, dependency-free SVG map of Thailand's 77 provinces.
 * Source: https://github.com/apisit/thailand.json (thailandWithName.json, simplified)
 * Usage: node scripts/build-map.mjs path/to/thailandWithName.json
 */
import fs from "node:fs";
import path from "node:path";

const input = process.argv[2];
if (!input || !fs.existsSync(input)) {
  console.error("Provide the path to thailandWithName.json");
  process.exit(1);
}

const geo = JSON.parse(fs.readFileSync(input, "utf8"));

const THAI = {
  "Amnat Charoen": ["อำนาจเจริญ", "ภาคตะวันออกเฉียงเหนือ"],
  "Ang Thong": ["อ่างทอง", "ภาคกลาง"],
  "Bangkok Metropolis": ["กรุงเทพมหานคร", "ภาคกลาง"],
  "Bueng Kan": ["บึงกาฬ", "ภาคตะวันออกเฉียงเหนือ"],
  "Buri Ram": ["บุรีรัมย์", "ภาคตะวันออกเฉียงเหนือ"],
  Chachoengsao: ["ฉะเชิงเทรา", "ภาคตะวันออก"],
  "Chai Nat": ["ชัยนาท", "ภาคกลาง"],
  Chaiyaphum: ["ชัยภูมิ", "ภาคตะวันออกเฉียงเหนือ"],
  Chanthaburi: ["จันทบุรี", "ภาคตะวันออก"],
  "Chiang Mai": ["เชียงใหม่", "ภาคเหนือ"],
  "Chiang Rai": ["เชียงราย", "ภาคเหนือ"],
  "Chon Buri": ["ชลบุรี", "ภาคตะวันออก"],
  Chumphon: ["ชุมพร", "ภาคใต้"],
  Kalasin: ["กาฬสินธุ์", "ภาคตะวันออกเฉียงเหนือ"],
  "Kamphaeng Phet": ["กำแพงเพชร", "ภาคเหนือ"],
  Kanchanaburi: ["กาญจนบุรี", "ภาคตะวันตก"],
  "Khon Kaen": ["ขอนแก่น", "ภาคตะวันออกเฉียงเหนือ"],
  Krabi: ["กระบี่", "ภาคใต้"],
  Lampang: ["ลำปาง", "ภาคเหนือ"],
  Lamphun: ["ลำพูน", "ภาคเหนือ"],
  Loei: ["เลย", "ภาคตะวันออกเฉียงเหนือ"],
  "Lop Buri": ["ลพบุรี", "ภาคกลาง"],
  "Mae Hong Son": ["แม่ฮ่องสอน", "ภาคเหนือ"],
  "Maha Sarakham": ["มหาสารคาม", "ภาคตะวันออกเฉียงเหนือ"],
  Mukdahan: ["มุกดาหาร", "ภาคตะวันออกเฉียงเหนือ"],
  "Nakhon Nayok": ["นครนายก", "ภาคตะวันออก"],
  "Nakhon Pathom": ["นครปฐม", "ภาคกลาง"],
  "Nakhon Phanom": ["นครพนม", "ภาคตะวันออกเฉียงเหนือ"],
  "Nakhon Ratchasima": ["นครราชสีมา", "ภาคตะวันออกเฉียงเหนือ"],
  "Nakhon Sawan": ["นครสวรรค์", "ภาคกลาง"],
  "Nakhon Si Thammarat": ["นครศรีธรรมราช", "ภาคใต้"],
  Nan: ["น่าน", "ภาคเหนือ"],
  Narathiwat: ["นราธิวาส", "ภาคใต้"],
  "Nong Bua Lam Phu": ["หนองบัวลำภู", "ภาคตะวันออกเฉียงเหนือ"],
  "Nong Khai": ["หนองคาย", "ภาคตะวันออกเฉียงเหนือ"],
  Nonthaburi: ["นนทบุรี", "ภาคกลาง"],
  "Pathum Thani": ["ปทุมธานี", "ภาคกลาง"],
  Pattani: ["ปัตตานี", "ภาคใต้"],
  Phangnga: ["พังงา", "ภาคใต้"],
  Phatthalung: ["พัทลุง", "ภาคใต้"],
  Phayao: ["พะเยา", "ภาคเหนือ"],
  Phetchabun: ["เพชรบูรณ์", "ภาคเหนือ"],
  Phetchaburi: ["เพชรบุรี", "ภาคตะวันตก"],
  Phichit: ["พิจิตร", "ภาคเหนือ"],
  Phitsanulok: ["พิษณุโลก", "ภาคเหนือ"],
  "Phra Nakhon Si Ayutthaya": ["พระนครศรีอยุธยา", "ภาคกลาง"],
  Phrae: ["แพร่", "ภาคเหนือ"],
  Phuket: ["ภูเก็ต", "ภาคใต้"],
  "Prachin Buri": ["ปราจีนบุรี", "ภาคตะวันออก"],
  "Prachuap Khiri Khan": ["ประจวบคีรีขันธ์", "ภาคตะวันตก"],
  Ranong: ["ระนอง", "ภาคใต้"],
  Ratchaburi: ["ราชบุรี", "ภาคตะวันตก"],
  Rayong: ["ระยอง", "ภาคตะวันออก"],
  "Roi Et": ["ร้อยเอ็ด", "ภาคตะวันออกเฉียงเหนือ"],
  "Sa Kaeo": ["สระแก้ว", "ภาคตะวันออก"],
  "Sakon Nakhon": ["สกลนคร", "ภาคตะวันออกเฉียงเหนือ"],
  "Samut Prakan": ["สมุทรปราการ", "ภาคกลาง"],
  "Samut Sakhon": ["สมุทรสาคร", "ภาคกลาง"],
  "Samut Songkhram": ["สมุทรสงคราม", "ภาคกลาง"],
  Saraburi: ["สระบุรี", "ภาคกลาง"],
  Satun: ["สตูล", "ภาคใต้"],
  "Si Sa Ket": ["ศรีสะเกษ", "ภาคตะวันออกเฉียงเหนือ"],
  "Sing Buri": ["สิงห์บุรี", "ภาคกลาง"],
  Songkhla: ["สงขลา", "ภาคใต้"],
  Sukhothai: ["สุโขทัย", "ภาคเหนือ"],
  "Suphan Buri": ["สุพรรณบุรี", "ภาคกลาง"],
  "Surat Thani": ["สุราษฎร์ธานี", "ภาคใต้"],
  Surin: ["สุรินทร์", "ภาคตะวันออกเฉียงเหนือ"],
  Tak: ["ตาก", "ภาคเหนือ"],
  Trang: ["ตรัง", "ภาคใต้"],
  Trat: ["ตราด", "ภาคตะวันออก"],
  "Ubon Ratchathani": ["อุบลราชธานี", "ภาคตะวันออกเฉียงเหนือ"],
  "Udon Thani": ["อุดรธานี", "ภาคตะวันออกเฉียงเหนือ"],
  "Uthai Thani": ["อุทัยธานี", "ภาคกลาง"],
  Uttaradit: ["อุตรดิตถ์", "ภาคเหนือ"],
  Yala: ["ยะลา", "ภาคใต้"],
  Yasothon: ["ยโสธร", "ภาคตะวันออกเฉียงเหนือ"],
};

const rings = [];
for (const feature of geo.features) {
  const geometry = feature.geometry;
  const polygons =
    geometry.type === "Polygon"
      ? [geometry.coordinates]
      : geometry.type === "MultiPolygon"
        ? geometry.coordinates
        : [];
  rings.push({ feature, polygons });
}

let minLon = Infinity;
let maxLon = -Infinity;
let minLat = Infinity;
let maxLat = -Infinity;
for (const { polygons } of rings) {
  for (const polygon of polygons) {
    for (const [lon, lat] of polygon[0]) {
      if (!Number.isFinite(lon) || !Number.isFinite(lat)) continue;
      minLon = Math.min(minLon, lon);
      maxLon = Math.max(maxLon, lon);
      minLat = Math.min(minLat, lat);
      maxLat = Math.max(maxLat, lat);
    }
  }
}

const pad = 12;
const height = 880;
const cosMid = Math.cos((((minLat + maxLat) / 2) * Math.PI) / 180);
const width = Math.round((((maxLon - minLon) * cosMid) / (maxLat - minLat)) * (height - pad * 2) + pad * 2);
const scale = (height - pad * 2) / (maxLat - minLat);

function project([lon, lat]) {
  const x = pad + (lon - minLon) * cosMid * scale;
  const y = pad + (maxLat - lat) * scale;
  return [x, y];
}

function ringToPath(ring) {
  const points = ring.map(project);
  if (points.length === 0) return "";
  let d = `M${points[0][0].toFixed(1)} ${points[0][1].toFixed(1)}`;
  for (let i = 1; i < points.length; i += 1) {
    d += `L${points[i][0].toFixed(1)} ${points[i][1].toFixed(1)}`;
  }
  return `${d}Z`;
}

function ringArea(ring) {
  let area = 0;
  for (let i = 0; i < ring.length; i += 1) {
    const [x1, y1] = project(ring[i]);
    const [x2, y2] = project(ring[(i + 1) % ring.length]);
    area += x1 * y2 - x2 * y1;
  }
  return Math.abs(area / 2);
}

function ringCentroid(ring) {
  let x = 0;
  let y = 0;
  let area = 0;
  for (let i = 0; i < ring.length - 1; i += 1) {
    const [x1, y1] = project(ring[i]);
    const [x2, y2] = project(ring[i + 1]);
    const cross = x1 * y2 - x2 * y1;
    x += (x1 + x2) * cross;
    y += (y1 + y2) * cross;
    area += cross;
  }
  if (area === 0) {
    const [cx, cy] = project(ring[0]);
    return [cx, cy];
  }
  area *= 0.5;
  return [x / (6 * area), y / (6 * area)];
}

const provinces = [];
for (const { feature, polygons } of rings) {
  const english = feature.properties.name;
  const [th, region] = THAI[english] ?? [english, "ภาคกลาง"];
  const d = polygons
    .flatMap((polygon) => polygon.map(ringToPath).join(""))
    .join("");
  let largest = polygons[0]?.[0] ?? [];
  let largestArea = -1;
  for (const polygon of polygons) {
    const ring = polygon[0];
    if (!ring) continue;
    const area = ringArea(ring);
    if (area > largestArea) {
      largestArea = area;
      largest = ring;
    }
  }
  const [cx, cy] = ringCentroid(largest);
  provinces.push({
    name: english,
    th,
    region,
    d,
    cx: Math.round(cx * 10) / 10,
    cy: Math.round(cy * 10) / 10,
  });
}

provinces.sort((a, b) => a.name.localeCompare(b.name));

const output = `// Generated by scripts/build-map.mjs — do not edit by hand.
// Source: thaailand administrative boundaries, simplified (apisit/thailand.json).
import type { ProvinceShape } from "@/lib/types";

export const THAILAND_VIEWBOX = "0 0 ${width} ${height}";
export const THAILAND_ASPECT = ${(width / height).toFixed(4)};

export const THAILAND_PROVINCES: ProvinceShape[] = ${JSON.stringify(provinces, null, 2)};
`;

const target = path.join(process.cwd(), "src", "data", "thailand-map.ts");
fs.mkdirSync(path.dirname(target), { recursive: true });
fs.writeFileSync(target, output, "utf8");
console.log(
  `Wrote ${target} · ${provinces.length} provinces · viewBox 0 0 ${width} ${height}`,
);
