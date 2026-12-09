/* TruthNOW — demo dataset (Phase 1: runs entirely in the browser) */
window.TN = window.TN || {};

TN.CATEGORIES = {
  all: 'ทั้งหมด',
  disaster: 'ภัยพิบัติ',
  health: 'สุขภาพ',
  economy: 'เศรษฐกิจ',
  policy: 'นโยบาย',
  society: 'สังคม',
};

TN.VERDICTS = {
  false:      { label: 'เท็จ',            en: 'FAKE NEWS',      tone: 'danger' },
  misleading: { label: 'บิดเบือน',        en: 'MISLEADING',     tone: 'danger' },
  verified:   { label: 'ยืนยันแล้ว',      en: 'VERIFIED',       tone: 'ok' },
  unverified: { label: 'ยังสรุปไม่ได้',   en: 'NEEDS MORE INFO', tone: 'warn' },
};

TN.STEPS = [
  {
    key: 'capture',
    title: 'รับข้อมูลและบริบท',
    sub: 'smart capture · normalize input',
    ms: 620,
    log: 'capture.ok  type=%TYPE%  chars=%CHARS%  lang=th',
  },
  {
    key: 'lens',
    title: 'ตรวจภาพย้อนกลับ',
    sub: 'call_google_lens · reverse image search',
    ms: 980,
    log: 'lens → query image index · matching originals',
  },
  {
    key: 'maps',
    title: 'ตรวจพิกัดและพื้นที่',
    sub: 'call_google_maps · coordinates & street view',
    ms: 820,
    log: 'maps → resolve location · compare street-level context',
  },
  {
    key: 'factcheck',
    title: 'ค้นฐานข้อมูลข้อเท็จจริง',
    sub: 'call_factcheck_db · official sources',
    ms: 960,
    log: 'factcheck → 4 sources scanned · official + agency reports',
  },
  {
    key: 'detector',
    title: 'วิเคราะห์รูปแบบภาษาและภาพ',
    sub: 'call_ai_detector · hoax & manipulation patterns',
    ms: 760,
    log: 'detector → language pattern score computed',
  },
  {
    key: 'xai',
    title: 'สังเคราะห์เหตุผล (XAI)',
    sub: 'XAI synthesis · generate truth card',
    ms: 920,
    log: 'xai → weighting evidence · building explanation',
  },
];

TN.TOOLS = [
  { name: 'call_google_lens', label: 'Google Lens', desc: 'ตรวจภาพย้อนกลับ จับคู่ต้นฉบับและวันที่เผยแพร่ครั้งแรก', icon: 'lens', latency: '1.2s' },
  { name: 'call_google_maps', label: 'Google Maps', desc: 'ตรวจพิกัด Street View และบริบททางภูมิศาสตร์ของภาพ', icon: 'map', latency: '0.4s' },
  { name: 'call_factcheck_db', label: 'Fact-check DB', desc: 'ค้นฐานข้อมูลข่าวจริง ประกาศราชการ และสำนักตรวจสอบ', icon: 'db', latency: '0.8s' },
  { name: 'call_ai_detector', label: 'AI Detector', desc: 'วิเคราะห์น้ำเสียง รูปแบบภาษา และร่องรอยการตัดต่อ', icon: 'brain', latency: '0.6s' },
];

TN.SIFT = [
  { num: '01', key: 'Topic', title: 'Select Topic', th: 'เลือกประเด็นที่สงสัย', desc: 'ระบุข้อกล่าวอ้างให้ชัดว่าเรากำลังตรวจอะไร ภาพไหน หรือตัวเลขใด' },
  { num: '02', key: 'S', title: 'Stop', th: 'หยุดก่อนแชร์', desc: 'เมื่อเนื้อหากระตุ้นอารมณ์ ให้หยุดและตรวจสอบก่อนส่งต่อ' },
  { num: '03', key: 'I', title: 'Investigate', th: 'สืบค้นต้นตอ', desc: 'ตรวจภาพย้อนกลับ พิกัด และคำค้น เพื่อหาต้นฉบับของข้อกล่าวอ้าง' },
  { num: '04', key: 'F', title: 'Find Better Coverage', th: 'หาแหล่งที่ดีกว่า', desc: 'เทียบกับสื่อสำนักข่าวหรือหน่วยงานที่เชื่อถือได้มากกว่าแหล่งเดิม' },
  { num: '05', key: 'T', title: 'Trace Claims', th: 'ตามรอยข้อกล่าวอ้าง', desc: 'ตรวจว่าตัวเลข วันที่ หรือคำพูดถูกตัดทอนหรือใช้ผิดบริบทหรือไม่' },
];

const SIFT_BASE = {
  flood: [
    { num: '01', key: 'Topic', title: 'Select Topic', th: 'เลือกประเด็น', note: 'ภาพน้ำท่วมหาดใหญ่ “หนักสุดในรอบ 50 ปี”', done: true },
    { num: '02', key: 'S', title: 'Stop', th: 'หยุดก่อนแชร์', note: 'ข้อความเร่งเร้าและชวนให้แชร์ต่อ', done: true },
    { num: '03', key: 'I', title: 'Investigate', th: 'สืบค้นต้นตอ', note: 'ตรวจภาพย้อนกลับ + พิกัดด้วย Lens และ Maps', done: true },
    { num: '04', key: 'F', title: 'Find Better Coverage', th: 'หาแหล่งที่ดีกว่า', note: 'เทียบกับรายงาน Reuters / AP และ ปภ.', done: true },
    { num: '05', key: 'T', title: 'Trace Claims', th: 'ตามรอยข้อกล่าวอ้าง', note: 'ตัวเลข 329,000 ครัวเรือน มาจากรายงานปี 2567', done: true },
  ],
  official: [
    { num: '01', key: 'Topic', title: 'Select Topic', th: 'เลือกประเด็น', note: 'ประกาศกรมอุตุนิยมวิทยา ฉบับที่ 12', done: true },
    { num: '02', key: 'S', title: 'Stop', th: 'หยุดก่อนแชร์', note: 'ประกาศเกี่ยวกับพายุควรตรวจฉบับล่าสุดก่อน', done: true },
    { num: '03', key: 'I', title: 'Investigate', th: 'สืบค้นต้นตอ', note: 'ตรวจโดเมน tmd.go.th และเพจทางการ', done: true },
    { num: '04', key: 'F', title: 'Find Better Coverage', th: 'หาแหล่งที่ดีกว่า', note: 'เทียบประกาศกับกรมอุตุฯ และ ปภ.', done: true },
    { num: '05', key: 'T', title: 'Trace Claims', th: 'ตามรอยข้อกล่าวอ้าง', note: 'เลขฉบับ วันที่ และพื้นที่ตรงกับต้นฉบับ', done: true },
  ],
  lemon: [
    { num: '01', key: 'Topic', title: 'Select Topic', th: 'เลือกประเด็น', note: 'น้ำมะนาวอุ่น “รักษามะเร็งได้ 100%”', done: true },
    { num: '02', key: 'S', title: 'Stop', th: 'หยุดก่อนแชร์', note: 'คำโฆษณาสุขภาพที่ให้หยุดการรักษา', done: true },
    { num: '03', key: 'I', title: 'Investigate', th: 'สืบค้นต้นตอ', note: 'ค้นงานวิจัยและคำเตือนจากหน่วยงานสุขภาพ', done: true },
    { num: '04', key: 'F', title: 'Find Better Coverage', th: 'หาแหล่งที่ดีกว่า', note: 'AFP Fact Check, ThaiHealth, สมาคมมะเร็งฯ', done: true },
    { num: '05', key: 'T', title: 'Trace Claims', th: 'ตามรอยข้อกล่าวอ้าง', note: 'ไม่พบแพทย์ญี่ปุ่นหรืองานวิจัยตามที่อ้าง', done: true },
  ],
  unknown: [
    { num: '01', key: 'Topic', title: 'Select Topic', th: 'เลือกประเด็น', note: 'คลิปชายปริศนาแจกเงิน จ.ระยอง', done: true },
    { num: '02', key: 'S', title: 'Stop', th: 'หยุดก่อนแชร์', note: 'ยังไม่มีแหล่งข่าวยืนยันเหตุการณ์', done: true },
    { num: '03', key: 'I', title: 'Investigate', th: 'สืบค้นต้นตอ', note: 'ตรวจภาพ/คลิปย้อนกลับและพิกัด', done: true },
    { num: '04', key: 'F', title: 'Find Better Coverage', th: 'หาแหล่งที่ดีกว่า', note: 'ยังไม่พบรายงานจากสื่อหรือหน่วยงานในพื้นที่', done: false },
    { num: '05', key: 'T', title: 'Trace Claims', th: 'ตามรอยข้อกล่าวอ้าง', note: 'ไม่พบต้นฉบับหรือผู้ถ่ายคลิป', done: false },
  ],
  upload: [
    { num: '01', key: 'Topic', title: 'Select Topic', th: 'เลือกประเด็น', note: 'ภาพที่ผู้ใช้อัปโหลดเพื่อตรวจสอบ', done: true },
    { num: '02', key: 'S', title: 'Stop', th: 'หยุดก่อนแชร์', note: 'ยังไม่มีข้อมูลต้นทางของภาพ', done: true },
    { num: '03', key: 'I', title: 'Investigate', th: 'สืบค้นต้นตอ', note: 'ตรวจภาพย้อนกลับและ Metadata', done: true },
    { num: '04', key: 'F', title: 'Find Better Coverage', th: 'หาแหล่งที่ดีกว่า', note: 'ไม่พบรายงานที่ตรงกันในฐานข้อมูลสาธิต', done: false },
    { num: '05', key: 'T', title: 'Trace Claims', th: 'ตามรอยข้อกล่าวอ้าง', note: 'ไม่พบข้อความหรือข้อกล่าวอ้างประกอบภาพ', done: false },
  ],
};

TN.CASES = [
  {
    id: 'flood-hatyai',
    category: 'disaster',
    sampleTitle: 'น้ำท่วมหาดใหญ่ 50 ปี',
    snippet: 'ภาพชาวบ้านติดหลังคา รถจมทั้งเมือง — ต้องช่วยด่วน',
    tags: ['ภาพเก่า', 'ผิดพื้นที่'],
    claim: 'น้ำท่วมหาดใหญ่หนักสุดในรอบ 50 ปี! ชาวบ้านติดอยู่บนหลังคา รถจมหมด ต้องช่วยด่วน #หาดใหญ่ #น้ำท่วม',
    image: 'assets/flood-scene.svg',
    verdict: 'misleading',
    confidence: 94,
    title: 'ภาพจริง — แต่ไม่ใช่เหตุการณ์ที่อ้าง',
    summary: 'ภาพนี้เป็นเหตุการณ์น้ำท่วมในฟิลิปปินส์เมื่อเดือน ส.ค. 2567 ไม่ได้เกิดขึ้นที่หาดใหญ่ และไม่ใช่สถานการณ์ปัจจุบัน การนำภาพเก่ามาเล่าประกอบข้อความเร่งด่วนทำให้เกิดความเข้าใจผิดในวงกว้าง',
    advice: 'ก่อนแชร์ ให้ตรวจภาพย้อนกลับและเช็กประกาศล่าสุดของ ปภ. จังหวัดสงขลา หรือศูนย์ข่าวท้องถิ่น',
    evidence: [
      {
        tool: 'Google Lens', icon: 'lens', source: 'Reuters · AP', state: 'hit', visual: 'lens',
        finding: 'พบภาพต้นฉบับตรงกัน 98% ในรายงานน้ำท่วมฟิลิปปินส์ วันที่ 25 ส.ค. 2567',
        meta: 'MATCH 98% · ภาพเก่า 2 ปี',
      },
      {
        tool: 'Google Maps', icon: 'map', source: 'พิกัด อ.หาดใหญ่ จ.สงขลา', state: 'miss', visual: 'maps',
        finding: 'ภาพถนนและระดับน้ำไม่ตรงกับพิกัดที่อ้าง ต้นฉบับอยู่ห่างออกไป 2,132 กม.',
        meta: '2,132 KM OFF',
      },
      {
        tool: 'Fact-check DB', icon: 'db', source: 'ปภ. / สำนักตรวจสอบข้อเท็จจริง', state: 'hit', visual: 'db',
        finding: 'ตัวเลข 329,000 ครัวเรือน (700,000+ คน) เป็นข้อมูลจริงของปี 2567 แต่ไม่ใช่สถานการณ์ในภาพ',
        meta: '1 RECORD · ผิดบริบท',
      },
      {
        tool: 'AI Detector', icon: 'brain', source: 'Hive · Language Pattern', state: 'warn', visual: 'detector',
        finding: 'ใช้คำเร่งเร้าและขาดแหล่งอ้างอิงชัดเจน ตรงกับรูปแบบข่าวลวง 92%',
        meta: '92% HOAX PATTERN',
      },
    ],
    reasons: [
      { title: 'ภาพตรงกับต้นฉบับต่างประเทศ', detail: 'Google Lens จับคู่ได้ 98% กับเหตุน้ำท่วมฟิลิปปินส์ ปี 2567', weight: 40 },
      { title: 'พิกัดและสภาพพื้นที่ขัดแย้ง', detail: 'Street View ของหาดใหญ่ไม่ตรงกับภาพ และต้นฉบับอยู่ห่าง 2,132 กม.', weight: 30 },
      { title: 'ตัวเลขจริงแต่ผิดบริบท', detail: 'ข้อมูลผู้ได้รับผลกระทบ 329,000 ครัวเรือน มาจากรายงานปี 2567', weight: 20 },
      { title: 'น้ำเสียงชวนเชื่อ', detail: 'ใช้ภาษาเร่งด่วนและคำอุทาน กระตุ้นให้แชร์ต่อโดยไม่ตรวจสอบ', weight: 10 },
    ],
    sift: SIFT_BASE.flood,
  },
  {
    id: 'official-weather',
    category: 'disaster',
    sampleTitle: 'ประกาศพายุจากกรมอุตุฯ',
    snippet: 'ฉบับที่ 12 เตือนฝั่งอ่าวไทย วันที่ 9 ธ.ค. 69',
    tags: ['แหล่งทางการ', 'มีต้นฉบับ'],
    claim: 'กรมอุตุนิยมวิทยา ประกาศฉบับที่ 12 เรื่องพายุโซนร้อน “นกเตน” คาดขึ้นฝั่งวันที่ 9 ธ.ค. 2569 ขอให้พื้นที่ชายฝั่งระวังน้ำท่วมฉับพลัน',
    verdict: 'verified',
    confidence: 97,
    title: 'แหล่งข่าวทางการยืนยัน — ประกาศมีอยู่จริง',
    summary: 'พบประกาศฉบับเดียวกันบนเว็บไซต์กรมอุตุนิยมวิทยาและเพจทางการ เนื้อหา เลขฉบับ และวันที่ตรงกัน จึงยืนยันได้ว่าเป็นข้อมูลจริง แต่ควรติดตามฉบับล่าสุดก่อนตัดสินใจเดินทาง',
    advice: 'ติดตามประกาศฉบับล่าสุดที่ tmd.go.th และปฏิบัติตามคำแนะนำของหน่วยงานในพื้นที่อย่างเคร่งครัด',
    evidence: [
      {
        tool: 'Fact-check DB', icon: 'db', source: 'tmd.go.th · ประกาศฉบับที่ 12', state: 'hit', visual: 'db',
        finding: 'พบประกาศต้นฉบับบนโดเมนราชการ เนื้อหาและเลขฉบับตรงกัน 100%',
        meta: 'OFFICIAL · 8 ธ.ค. 2569',
      },
      {
        tool: 'Google Maps', icon: 'map', source: 'พื้นที่ชายฝั่งอ่าวไทย', state: 'hit', visual: 'maps',
        finding: 'จังหวัดที่ระบุในประกาศตรงกับพื้นที่เฝ้าระวังของ ปภ. และศูนย์อุตุฯ ภาคใต้',
        meta: 'AREA MATCH',
      },
      {
        tool: 'AI Detector', icon: 'brain', source: 'Hive · Language Pattern', state: 'ok', visual: 'detector',
        finding: 'ภาษาเป็นทางการ มีเลขฉบับ วันที่ และหน่วยงานชัดเจน ไม่พบสัญญาณข่าวลวง',
        meta: 'NO HOAX SIGNAL',
      },
    ],
    reasons: [
      { title: 'ต้นทางเป็นโดเมนราชการ', detail: 'ตรงกับประกาศบน tmd.go.th และเพจทางการของกรมอุตุฯ', weight: 50 },
      { title: 'เลขฉบับและวันที่ตรงกัน', detail: 'ฉบับที่ 12 ลงวันที่และพื้นที่ตรงกับประกาศต้นฉบับทุกจุด', weight: 30 },
      { title: 'เนื้อหาไม่ถูกตัดต่อ', detail: 'ไม่พบการเพิ่มหรือตัดข้อความที่เปลี่ยนความหมาย', weight: 20 },
    ],
    sift: SIFT_BASE.official,
  },
  {
    id: 'lemon-cancer',
    category: 'health',
    sampleTitle: 'น้ำมะนาวรักษามะเร็ง',
    snippet: 'สูตรจาก “แพทย์ญี่ปุ่น” รักษาได้ 100% ไม่ต้องทำคีโม',
    tags: ['สุขภาพ', 'อ้างผู้เชี่ยวชาญ'],
    claim: 'ดื่มน้ำมะนาวอุ่นตอนเช้าทุกวัน รักษามะเร็งได้ 100% ไม่ต้องทำคีโม! แพทย์ญี่ปุ่นยืนยัน',
    verdict: 'false',
    confidence: 98,
    title: 'ไม่มีหลักฐานทางการแพทย์ — และอ้างผู้เชี่ยวชาญปลอม',
    summary: 'ไม่พบงานวิจัยที่รองรับการรักษามะเร็งด้วยน้ำมะนาว และไม่พบแพทย์ญี่ปุ่นตามที่อ้าง ข้อความนี้ถูกตรวจสอบซ้ำโดยหลายสำนักข่าวและถูกจัดเป็นข้อมูลสุขภาพที่ทำให้เข้าใจผิด',
    advice: 'อย่าหยุดหรือเปลี่ยนแปลงการรักษาที่แพทย์แนะนำ และปรึกษาแพทย์ก่อนเชื่อคำโฆษณาสุขภาพทุกครั้ง',
    evidence: [
      {
        tool: 'Fact-check DB', icon: 'db', source: 'AFP Fact Check · ThaiHealth', state: 'hit', visual: 'db',
        finding: 'พบคำตรวจสอบยืนยันว่าไม่มีงานวิจัยรองรับ และข้อความนี้เคยถูกแชร์ซ้ำหลายรอบ',
        meta: 'DEBUNKED · 3 SOURCES',
      },
      {
        tool: 'Fact-check DB', icon: 'db', source: 'อย. · คำเตือนโฆษณาสุขภาพ', state: 'warn', visual: 'search',
        finding: 'การโฆษณารักษามะเร็งด้วยอาหารเป็นความผิดตามกฎหมาย และไม่มีผลิตภัณฑ์ใดได้รับอนุญาต',
        meta: 'OFFICIAL WARNING',
      },
      {
        tool: 'AI Detector', icon: 'brain', source: 'Hive · Scam Pattern', state: 'warn', visual: 'detector',
        finding: 'ใช้คำรับประกัน “100%” และชักชวนให้หยุดการรักษามาตรฐาน ตรงกับรูปแบบข้อมูลสุขภาพเท็จ 98%',
        meta: '98% SCAM PATTERN',
      },
      {
        tool: 'Google Lens', icon: 'lens', source: 'Reverse Image · Person Check', state: 'miss', visual: 'lens',
        finding: 'ไม่พบแพทย์ญี่ปุ่นหรือที่มาของภาพประกอบตามที่อ้าง ภาพถูกนำมาใช้ซ้ำในหลายบทความ',
        meta: 'NO SOURCE FOUND',
      },
    ],
    reasons: [
      { title: 'ไม่มีงานวิจัยรองรับ', detail: 'ไม่พบงานวิจัยทางคลินิกที่รับรองการรักษามะเร็งด้วยน้ำมะนาว', weight: 45 },
      { title: 'อ้างผู้เชี่ยวชาญปลอม', detail: 'ไม่พบตัวตนแพทย์ญี่ปุ่นตามข้อกล่าวอ้าง และภาพถูกใช้ซ้ำ', weight: 30 },
      { title: 'คำโฆษณาเกินจริง', detail: 'ใช้คำรับประกัน 100% และชักชวนให้หยุดการรักษามาตรฐาน', weight: 25 },
    ],
    sift: SIFT_BASE.lemon,
  },
  {
    id: 'mystery-money',
    category: 'society',
    sampleTitle: 'ชายปริศนาแจกเงินระยอง',
    snippet: 'คลิปไวรัสเมื่อคืน ยังไม่มีแหล่งข่าวยืนยัน',
    tags: ['ยังไม่ยืนยัน', 'ขาดต้นตอ'],
    claim: 'มีคนถ่ายคลิปชายปริศนาแจกเงินสดหน้าห้างดัง จ.ระยอง เมื่อคืนนี้ ใครรู้ตัวตนบ้าง?',
    verdict: 'unverified',
    confidence: 58,
    title: 'หลักฐานยังไม่พอ — ต้องตรวจสอบเพิ่ม',
    summary: 'ไม่พบต้นฉบับคลิปหรือรายงานจากหน่วยงานในพื้นที่ และภาพที่ส่งมาไม่มีความละเอียดพอสำหรับตรวจย้อนกลับ ระบบจึงยังไม่ฟันธง แต่ชี้จุดที่ควรตรวจเพิ่มก่อนแชร์ต่อ',
    advice: 'อย่าแชร์ต่อจนกว่าจะมีสื่อท้องถิ่นหรือหน่วยงานยืนยัน หรือส่งคลิปให้ศูนย์ต่อต้านข่าวปลอมตรวจสอบ',
    evidence: [
      {
        tool: 'Google Lens', icon: 'lens', source: 'Reverse Image · Low resolution', state: 'miss', visual: 'lens',
        finding: 'พบคลิปคล้ายกัน 12 รายการ แต่ไม่มีรายการใดตรงกัน ความละเอียดต่ำเกินไป',
        meta: 'LOW MATCH',
      },
      {
        tool: 'Google Maps', icon: 'map', source: 'Geolocation', state: 'miss', visual: 'maps',
        finding: 'ไม่พบพิกัดหรือป้ายสถานที่ที่ยืนยันได้ในคลิป ไม่สามารถระบุจุดเกิดเหตุ',
        meta: 'NO GEOTAG',
      },
      {
        tool: 'Fact-check DB', icon: 'db', source: 'ศูนย์ต่อต้านข่าวปลอม · สื่อท้องถิ่น', state: 'warn', visual: 'db',
        finding: 'ไม่พบรายงานหรือประกาศจากหน่วยงานในพื้นที่เกี่ยวกับเหตุการณ์นี้',
        meta: '0 RECORD',
      },
      {
        tool: 'AI Detector', icon: 'brain', source: 'Hive · Language Pattern', state: 'warn', visual: 'detector',
        finding: 'ไม่พบรูปแบบหลอกลวงชัดเจน แต่ไม่มีต้นตอและไม่มีผู้ยืนยันเหตุการณ์',
        meta: 'INSUFFICIENT · 58%',
      },
    ],
    reasons: [
      { title: 'ไม่พบต้นฉบับของคลิป', detail: 'ผลตรวจภาพย้อนกลับไม่พบวิดีโอต้นทางหรือผู้ถ่าย', weight: 40 },
      { title: 'ไม่มีแหล่งข่าวยืนยัน', detail: 'ไม่พบรายงานจากสื่อท้องถิ่นหรือหน่วยงานในระยอง', weight: 35 },
      { title: 'ข้อมูลไม่พอสำหรับสรุป', detail: 'คลิปความละเอียดต่ำ ไม่มีพิกัดหรือวันที่ที่ตรวจสอบได้', weight: 25 },
    ],
    sift: SIFT_BASE.unknown,
  },
];

TN.UPLOADED_CASE = {
  id: 'uploaded-image',
  category: 'society',
  claim: 'ภาพที่อัปโหลดเพื่อตรวจสอบ',
  verdict: 'unverified',
  confidence: 64,
  title: 'ยังยืนยันไม่ได้ — ภาพไม่มีต้นฉบับชัดเจน',
  summary: 'ระบบตรวจภาพย้อนกลับแล้วไม่พบต้นฉบับหรือภาพที่ตรงกัน และไม่พบข้อมูลพิกัดในไฟล์ ขอแนะนำให้ส่งภาพให้ผู้เชี่ยวชาญหรือหน่วยงานที่เกี่ยวข้องตรวจสอบก่อนนำไปใช้หรือแชร์ต่อ',
  advice: 'เก็บไฟล์ต้นฉบับไว้ อย่าบีบอัดซ้ำ และตรวจสอบกับแหล่งที่มาของภาพก่อนแชร์',
  evidence: [
    {
      tool: 'Google Lens', icon: 'lens', source: 'Reverse Image Search', state: 'miss', visual: 'lens',
      finding: 'ไม่พบภาพที่ตรงกันในฐานข้อมูลสาธิต ไม่สามารถระบุต้นฉบับหรือวันที่เผยแพร่ได้',
      meta: 'NO MATCH',
    },
    {
      tool: 'AI Detector', icon: 'brain', source: 'Hive · Manipulation Check', state: 'warn', visual: 'detector',
      finding: 'พบสัญญาณที่อาจบ่งชี้การปรับแต่งภาพ 78% แต่ยังไม่เพียงพอสำหรับสรุปว่าเป็นภาพตัดต่อ',
      meta: '78% SUSPICIOUS',
    },
    {
      tool: 'Google Maps', icon: 'map', source: 'Metadata · Geolocation', state: 'miss', visual: 'maps',
      finding: 'ไม่พบพิกัดหรือข้อมูลสถานที่ใน Metadata ของไฟล์',
      meta: 'NO GEOTAG',
    },
  ],
  reasons: [
    { title: 'ไม่พบต้นฉบับภาพ', detail: 'ผลตรวจภาพย้อนกลับไม่พบภาพที่ตรงกัน', weight: 45 },
    { title: 'ไม่พบพิกัดในไฟล์', detail: 'Metadata ไม่มีข้อมูลตำแหน่งหรือเวลา', weight: 30 },
    { title: 'สัญญาณตัดต่อไม่ชัดเจน', detail: 'พบร่องรอยที่น่าสงสัยแต่ยังไม่พอสรุป', weight: 25 },
  ],
  sift: SIFT_BASE.upload,
};

TN.ALERTS = [
  { id: 'a1', title: 'ภาพน้ำท่วมหาดใหญ่ “หนักสุดในรอบ 50 ปี”', province: 'สงขลา', lat: 7.0084, lng: 100.4767, category: 'disaster', verdict: 'misleading', confidence: 94, time: '12 นาที', count: 86, weight: 0.95 },
  { id: 'a2', title: 'ธปท. ปิดระบบโอนเงิน 3 วัน เริ่มพรุ่งนี้', province: 'กรุงเทพฯ', lat: 13.7563, lng: 100.5018, category: 'policy', verdict: 'false', confidence: 91, time: '38 นาที', count: 120, weight: 1 },
  { id: 'a3', title: 'ดื่มน้ำมะนาวร้อนรักษามะเร็งได้ 100%', province: 'กรุงเทพฯ', lat: 13.72, lng: 100.56, category: 'health', verdict: 'false', confidence: 98, time: '1 ชม.', count: 74, weight: 0.9 },
  { id: 'a4', title: 'ภาพน้ำท่วมเชียงใหม่ปี 2554 ถูกอ้างเป็นเหตุการณ์ล่าสุด', province: 'เชียงใหม่', lat: 18.7883, lng: 98.9853, category: 'disaster', verdict: 'misleading', confidence: 89, time: '2 ชม.', count: 54, weight: 0.75 },
  { id: 'a5', title: 'พบผู้เสียชีวิตจากวัคซีนในขอนแก่น 7 ราย', province: 'ขอนแก่น', lat: 16.4322, lng: 102.8236, category: 'health', verdict: 'false', confidence: 95, time: '3 ชม.', count: 48, weight: 0.8 },
  { id: 'a6', title: 'โรงงานสารเคมีระยองระเบิด ต้องอพยพ 5 กม.', province: 'ระยอง', lat: 12.6816, lng: 101.2815, category: 'disaster', verdict: 'unverified', confidence: 62, time: '4 ชม.', count: 41, weight: 0.65 },
  { id: 'a7', title: 'แจกเงินดิจิทัล 10,000 ลงทะเบียนวันนี้เท่านั้น', province: 'อุดรธานี', lat: 17.4138, lng: 102.787, category: 'policy', verdict: 'misleading', confidence: 87, time: '5 ชม.', count: 37, weight: 0.6 },
  { id: 'a8', title: 'หาดป่าตองปิดถาวร ทำธุรกิจท่องเที่ยวพัง', province: 'ภูเก็ต', lat: 7.8804, lng: 98.3923, category: 'economy', verdict: 'false', confidence: 90, time: '6 ชม.', count: 33, weight: 0.55 },
  { id: 'a9', title: 'ศูนย์อุตุฯ ภาคใต้ เตือนคลื่นลมแรง 9–11 ธ.ค.', province: 'สุราษฎร์ธานี', lat: 9.1382, lng: 99.3215, category: 'disaster', verdict: 'verified', confidence: 97, time: '7 ชม.', count: 62, weight: 0.5 },
  { id: 'a10', title: 'เขื่อนเจ้าพระยาจะปล่อยน้ำสูงสุด 3,000 ลบ.ม. คืนนี้', province: 'พระนครศรีอยุธยา', lat: 14.3692, lng: 100.5877, category: 'disaster', verdict: 'unverified', confidence: 58, time: '8 ชม.', count: 44, weight: 0.7 },
];

TN.CLUSTERS = [
  { label: 'น้ำท่วม / ภัยพิบัติ', value: 42, count: 539, tone: 'blue' },
  { label: 'ข้อมูลลูกหนี้ / นโยบายรัฐ', value: 35, count: 449, tone: 'cyan' },
  { label: 'ข่าวสุขภาพ / ผลิตภัณฑ์', value: 23, count: 296, tone: 'amber' },
];

TN.TREND = [34, 52, 46, 71, 64, 88, 96];
