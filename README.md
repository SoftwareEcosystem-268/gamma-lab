# 👻 Ghost World — คลังข้อมูลเหนือธรรมชาติ

ฐานข้อมูลค้นหาของผี วิญญาณ และตำนานน่ากลัวจากทั่วโลก

![Ghost World](https://img.shields.io/badge/Version-1.0-00cc44)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)

## 🌟 เกี่ยวกับโปรเจกต์

**Ghost World** เป็นเว็บไซต์หน้าเดียว (Static Single-Page) ที่รวบรวมเอนทิตี้เหนือธรรมชาติจากหลายแหล่งข้อมูลมาไว้ในอินเทอร์เฟซที่สามารถค้นหาได้ สำรวจผี วิญญาณ และตำนานกว่า 500+ รายการจากทุกมุมโลก

<img width="2538" height="1341" alt="Screenshot 2026-05-13 073727" src="https://github.com/user-attachments/assets/90637a90-b313-49e9-8554-edd8a11497a0" />

### ฟีเจอร์หลัก

- 📖 **ดึงข้อมูลจาก Wikipedia API** — ข้อมูลโครงสร้างของเอนทิตี้ผีและตำนานพื้นบ้าน
- 👻 **ดึงข้อมูลจาก Reddit** — เรื่องผีจาก r/scarystories (ผ่าน Local Proxy)
- 📁 **ข้อมูลสำรองในเครื่อง** — 20 รายการผีที่คัดสรรมาแล้ว เมื่อ API ใช้งานไม่ได้
- 🔍 **การค้นหาแบบ Fuzzy** — ขับเคลื่อนโดย Fuse.js สำหรับการค้นหาที่ชาญฉลาด
- 🌍 **กรองตามภูมิภาค** — กรองตามทวีปและประเทศ
- ⚡ **การแสดงผลแบบ Progressive** — เห็นผีปรากฏขึ้นเรื่อยๆ ขณะดึงข้อมูล

## 🎨 ธีมการออกแบบ

**"Early Web 2.0 Chunky Retro"** — ได้รับแรงบันดาลใจจาก Cartoon Network (2001–2005) และ YouTube (2005–2008)

- ขอบสีดำหนา 3-4px เหมือนการ์ตูนการ์ตูนบนการ์ดทุกใบ
- สีเขียวผีสดใส Neon (#00cc44)
- ลวดลายสี่เหลี่ยม Checkerboard สไตล์ CN
- แถวข้อมูลและแท็บหมวดหมู่สไตล์ YouTube
- เอฟเฟกต์ Scanlines เหมือนจอ CRT ยุคเก่า
- ปรับแต่ง Scrollbar แบบกำหนดเอง

## 🚀 เริ่มต้นใช้งาน

### วิธีที่ 1: เปิดไฟล์โดยตรง (แนะนำ)

ไม่ต้องใช้ build process เพียงแค่เปิด `index.html` ในเบราว์เซอร์:

```bash
# บน Windows
start index.html

# บน macOS/Linux
open index.html
```

### วิธีที่ 2: Live Server

สำหรับประสบการณ์ที่ดีที่สุด (โดยเฉพาะสำหรับการเรียก API):

```bash
# ใช้ Python 3
python -m http.server 8000

# ใช้ Node.js (npx)
npx serve

# ใช้ VS Code Live Server extension
# คลิกขวาที่ index.html → "Open with Live Server"
```

จากนั้นไปที่ `http://localhost:8000`

## 📁 โครงสร้างโปรเจกต์

```
ghost-world/
├── index.html              # โครงสร้าง HTML หลัก
├── css/
│   ├── style.css          # สไตล์หลัก, ตัวแปร, เลย์เอาต์
│   ├── cards.css          # สไตล์การ์ดผี
│   ├── search.css         # แถบค้นหา, ฟิลเตอร์, แท็บภูมิภาค
│   └── modal.css          # ป๊อปอัปโมดาลเรื่อง
├── js/
│   ├── api/
│   │   ├── wikipedia.js   # ลอจิกเรียก Wikipedia API
│   │   └── reddit.js      # ลอจิกเรียก Reddit API (ผ่าน proxy)
│   ├── main.js            # ลอจิกแอปพลิเคชันหลัก
│   ├── search.js          # การรวม Fuse.js search
│   ├── ui.js              # ฟังก์ชัน rendering UI
│   ├── modal.js           # การโต้ตอบโมดาล
│   └── countries.js       # การแม็ปภูมิภาค/ประเทศ
├── data/
│   ├── ghosts.js          # ข้อมูลสำรองในเครื่อง (20 รายการ)
│   └── ghosts.json        # เวอร์ชัน JSON (อ้างอิง)
├── assets/
│   └── images/            # รูปผี (ตัวเลือก)
├── docs/
│   ├── PLAN.md            # เอกสารวางแผนโปรเจกต์
│   ├── STYLE.md           # อ้างอิงระบบการออกแบบ
│   └── REDDIT_JSON.md     # ตัวอย่าง Reddit API
└── .github/
    └── workflows/
        └── ci.yml         # Pipeline CI/CD สำหรับ deploy EC2
```

## 🔧 การตั้งค่า

### Local Proxy สำหรับ Reddit

Reddit API บล็อกการเรียกจากเบราว์เซอร์เนื่องจาก CORS เพื่อดึงเรื่องผีจาก Reddit:

1. **ตัวเลือก A: ใช้ proxy server ที่มีให้**
   ```bash
   cd js/proxy
   npm install
   node server.js  # รันที่ http://localhost:3001
   ```

2. **ตัวเลือก B: ข้าม Reddit**
   - แอปจะทำงานต่อด้วย Wikipedia + ข้อมูลในเครื่องถ้า proxy ไม่ว่าง

### แถบสถานะ API

เว็บไซต์แสดงสถานะ API แบบเรียลไทม์ที่ด้านบน:
- ✓ Wikipedia — ดึงข้อมูลจาก en.wikipedia.org
- ✓ Reddit — ดึงข้อมูลจาก local proxy (port 3001)
- ✓ Local Archive — ใช้งานได้เสมอ

## 🎯 ฟีเจอร์

### ค้นหาและกรอง

- **Fuzzy search** — หาผีตามชื่อ, ต้นกำเนิด, หรือคำอธิบาย
- **Region tabs** — กรองตามทวีป (เอเชียตะวันออก, ยุโรป, อเมริกา ฯลฯ)
- **Country dropdown** — เลือกประเทศเฉพาะเพื่อผลลัพธ์ที่แม่นยำ
- **Type filter** — กรองตามประเภท (ผี, ปีศาจ, วิญญาณ, สัตว์ประหลาด ฯลฯ)
- **Source filter** — แสดงเฉพาะ Wikipedia, Reddit, หรือคลังข้อมูลในเครื่อง
- **Danger level** — กรองตามระดับอันตราย (1-4)

### Progressive Rendering

เมื่อเลือกประเทศ:
1. ตัวนับโหลดปรากฏ: "พบ 0 รายการ..."
2. ค้นหา Wikipedia สำหรับแต่ละคำสำคัญ
3. ผีปรากฏขึ้น **ทันที** พร้อมแอนิเมชันนุ่มนวล
4. ความคืบหน้าอัปเดตแบบเรียลไทม์

ไม่ต้องรอให้คำขอทั้งหมดเสร็จ!

### Ghost Cards

แต่ละการ์ดผีแสดง:
- รูปภาพ 16:9 (ภาพย่อ Wikipedia หรือไฟล์ในเครื่อง)
- แถบชื่อ (สีตามระดับอันตราย)
- แถวข้อมูลสไตล์ YouTube (ตำแหน่ง, ยอดวิว)
- ป้ายประเภทและภูมิภาค
- ตัวบ่งชี้ระดับอันตราย (⚠)
- คำอธิบายสั้นๆ
- ป้ายที่มา
- ปุ่ม "อ่านเรื่องเต็ม"

### Story Modal

คลิกการ์ดผีใดๆ เพื่อดู:
- ภาพเต็มแบบ Cinematic
- เนื้อเรื่อง/ตำนานทั้งหมด
- เอนทิตี้ที่เกี่ยวข้อง
- แหล่งที่มา
- แถบชื่อสไตล์ Windows พร้อมปุ่มควบคุม

## 🎨 ระบบการออกแบบ

### จานสี

```css
--accent-green: #00cc44;  /* เขียวผีหลัก */
--accent-red: #cc0000;    /* อันตราย/ร้ายแรง */
--accent-yellow: #ffcc00; /* น่ากลัว */
--accent-orange: #ff6600; /* อันตราย */
--accent-blue: #0066cc;   /* ลิงก์/ข้อมูล */
--accent-purple: #6600cc; /* เหนือธรรมชาติ */
--bg-page: #0a0a0a;       /* พื้นหลังดำเกือบทั้งหมด */
--border-hard: #000000;   /* ขอบหนาสไตล์ CN */
```

### ตัวอักษร

| บทบาท | ฟอนต์ | การใช้งาน |
|------|------|-------|
| โลโก้/ชื่อ | Black Han Sans | ชื่อผี, ข้อความหลัก |
| หัวข้อ | Oswald 700 | หัวข้อส่วน, นำทาง |
| เนื้อหา/ข้อมูล | Share Tech Mono | คำอธิบาย, แท็ก, สถิติ |

### ระดับอันตราย

- 🟢 **ระดับ 1** — ไม่อันตราย (เขียว)
- 🟡 **ระดับ 2** — น่ากลัว (เหลือง)
- 🟠 **ระดับ 3** — อันตราย (ส้ม)
- 🔴 **ระดับ 4** — ร้ายแรง (แดง)

## 🌐 ภูมิภาคที่ครอบคลุม

- 🌏 **เอเชียตะวันออก** — ญี่ปุ่น, จีน, เกาหลี, ไต้หวัน
- 🌏 **เอเชียตะวันออกเฉียงใต้** — ไทย, ฟิลิปปินส์, อินโดนีเซีย, เวียดนาม, มาเลเซีย
- 🌍 **เอเชียใต้** — อินเดีย, เนปาล, ปากีสถาน, บังกลาเทศ
- 🌍 **ยุโรปตะวันตก** — อังกฤษ, ไอร์แลนด์, ฝรั่งเศส, เยอรมนี, สเปน, อิตาลี
- 🌍 **ยุโรปตะวันออก** — รัสเซีย, โปแลนด์, โรมาเนีย, ยูเครน
- 🌎 **อเมริกาเหนือ** — อเมริกา, แคนาดา, เม็กซิโก
- 🌎 **ละตินอเมริกา** — บราซิล, เปรู, โคลอมเบีย, อาร์เจนตินา
- 🌍 **แอฟริกา** — ไนจีเรีย, กานา, เคนยา, แอฟริกาใต้, อียิปต์
- 🌍 **ตะวันออกกลาง** — ซาอุดิอาระเบีย, อิหร่าน, อิรัก, จอร์แดน, เลบานอน
- 🌏 **โอเชียเนีย** — ออสเตรเลีย, นิวซีแลนด์, เกาะแปซิฟิก

## 🛠️ เทคโนโลยีที่ใช้

- **HTML5** — Semantic markup
- **CSS3** — Custom properties, ไม่ใช้ framework
- **Vanilla JavaScript (ES6+)** — ไม่ใช้ jQuery, ไม่มี build tools
- **Fuse.js** (CDN) — ไลบรารี Fuzzy search
- **Font Awesome 4.7** (CDN) — ไอคอน
- **Wikipedia REST API** — ข้อมูลเอนทิตี้ผี
- **Reddit JSON API** — เรื่องผี (ผ่าน proxy)

## 📦 Dependencies

โหลดทุกอย่างผ่าน CDN — ไม่ต้อง `npm install`:

```html
<!-- Fonts -->
<link href="https://fonts.googleapis.com/css2?family=Black+Han+Sans&family=Share+Tech+Mono&family=Oswald:wght@700&display=swap" rel="stylesheet">

<!-- Icons -->
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/4.7.0/css/font-awesome.min.css">

<!-- Search -->
<script src="https://cdn.jsdelivr.net/npm/fuse.js@6.6.2"></script>
```

## 🚢 การ Deploy

### GitHub Actions CI/CD

โปรเจกต์มี workflow GitHub Actions ที่ deploy ไปยัง EC2 เมื่อ push ไปที่ `main`:

```yaml
# .github/workflows/ci.yml
- ตรวจสอบโครงสร้าง HTML
- Deploy ไป EC2 ผ่าน SSH
- คัดลอกไฟล์ไป path ที่กำหนด
```

ต้องการ secrets:
- `EC2_HOST` — ที่อยู่ IP server
- `EC2_USER` — ชื่อผู้ใช้ SSH
- `EC2_SSH_KEY` — กุญแจ SSH ส่วนตัว
- `DEPLOY_PATH` — ไดเรกทอรีปลายทางบน server

### Manual Deployment

คัดลอกไฟล์ทั้งหมดไปยัง web server:

```bash
# ใช้ SCP
scp -r ./* user@server:/var/www/ghost-world/

# ใช้ rsync
rsync -avz . user@server:/var/www/ghost-world/
```

## 🔍 ความเข้ากันได้ของเบราว์เซอร์

- ✅ Chrome/Edge (แนะนำ)
- ✅ Firefox
- ✅ Safari
- ⚠️ IE11 (ฟีเจอร์บางอย่างอาจไม่ทำงาน)

## 📝 ใบอนุญาต

โปรเจกต์นี้เป็น open source และใช้ได้ภายใต้ MIT License

## 👻 เครดิต

- **ได้รับแรงบันดาลใจจาก** — Cartoon Network (2001-2005), YouTube (2005-2008)
- **แหล่งข้อมูล** — Wikipedia, Reddit (r/scarystories)
- **ไอคอน** — Font Awesome 4.7
- **ฟอนต์** — Google Fonts (Black Han Sans, Share Tech Mono, Oswald)

## 🐛 ปัญหาที่ทราบ

- Reddit API ต้องการ local proxy เนื่องจากข้อจำกัด CORS
- ภาพ Wikipedia อาจไม่โหลดถ้าใช้ `file://` protocol (ใช้ Live Server)
- ผีบางรายการอาจไม่มีภาพย่อ (ใช้ตัวยึดตำแหน่ง ASCII)

## 🤝 การมีส่วนร่วม

ยินดีรับความช่วยเหลือ! สามารถ:

1. เพิ่มผีใน `data/ghosts.js`
2. ปรับปรุงรายการ seed ของ Wikipedia ใน `js/api/wikipedia.js`
3. เพิ่มคำค้นหาเฉพาะประเทศ
4. แก้ไข bug หรือปรับปรุง UI

## 📧 ติดต่อ

- **โปรเจกต์**: Ghost World — คลังข้อมูลเหนือธรรมชาติ
- **ก่อตั้ง** 2005 (สร้างใหม่ 2026)
- **แนะนำให้ดู** — ในเบราว์เซอร์สมัยใหม่ที่ 1920x1080

---

*"คลังข้อมูลเหนือธรรมชาติที่ไม่เคยปิด"* 👻
