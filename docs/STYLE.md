# 👻 GHOST WORLD — Static Website Build Prompt v3

# Stack: Wikipedia API + Reddit API + Retro Web Theme

## PROJECT OVERVIEW

Build a static single-page website called **"Ghost World"** — a searchable
database of ghosts, spirits, and creepy legends from around the world.
Stack: HTML + CSS + Vanilla JavaScript. No frameworks, no build tools, no backend.
Data comes from Wikipedia API + Reddit API + a local JSON fallback.

---

## TECH STACK

- **HTML5** — semantic markup
- **CSS3** — custom properties, no Tailwind, no Bootstrap
- **Vanilla JavaScript (ES6+)** — no jQuery, no frameworks
- **Google Fonts** — loaded via CDN link in <head>
- **Fuse.js** (CDN) — fuzzy search
- **Font Awesome 4.7** (CDN) — icons
- **data/ghosts.json** — local fallback data

---

## ═══════════════════════════════════════════════

## VISUAL THEME — "EARLY WEB 2.0 CHUNKY RETRO"

## Reference: Cartoon Network 2001–2005 + YouTube 2005–2008

## ═══════════════════════════════════════════════

This is the most critical section. Every design decision must trace back
to these two references. No modern aesthetics — no rounded corners,
no soft gradients, no glassmorphism, no Inter font.

### THE LOOK IN ONE SENTENCE:

> Black chunky comic-book panels with neon ghost-green accents,
> thick outlined cards that look like old CN show boxes,
> with YouTube-style boxy metadata rows and view counters underneath.

---

### CORE AESTHETIC REFERENCES

**FROM CARTOON NETWORK (2001–2005):**

- The black-and-white checkerboard CN logo pattern used as a repeating
  background texture on hero sections and section dividers
- Thick 3px–4px solid black outlines on ALL cards, panels, and buttons
  (everything looks like it has a comic ink border)
- Chunky block sections — content areas are solid color rectangles
  with hard edges, zero softness
- Color is applied in flat, 100% opacity blocks — no opacity tricks
- Navigation tabs look like physical chunky buttons with a pressed state
- Show title cards: big bold name on a solid colored band at the
  bottom of an image — copy this exactly for ghost cards
- Heavy use of BLACK as a structural color, not just text color

**FROM YOUTUBE (2005–2008):**

- The page header is a DARK BAR (near-black) with the site logo left
  and nav items right — exactly like YouTube's original header
- Content cards are boxy thumbnails: image on top, title + metadata below,
  hard 1px border wrapping the whole card
- Metadata row under each card: `👁 views · 📍 region · ⚠ danger`
  in small monospace — exactly like YouTube's "views · time ago" rows
- A "Featured" spotlight section at the top with one large card,
  like YouTube's "Featured Video" hero unit
- Category tabs: `All | East Asia | Europe | Americas | Africa` as
  flat horizontal tab buttons — exactly like YouTube's Browse page tabs
- Section headers styled as dark horizontal bars with white text:
  `[ ★ MOST VIEWED THIS WEEK ]` `[ 🌏 EAST ASIA ]`

---

### FONTS

```html
<link
  href="https://fonts.googleapis.com/css2?family=Black+Han+Sans
  &family=Share+Tech+Mono
  &family=Oswald:wght@700
  &display=swap"
  rel="stylesheet"
/>
```

| Role                    | Font                 | Why                                                               |
| ----------------------- | -------------------- | ----------------------------------------------------------------- |
| Page logo / Ghost names | `Black Han+Sans`     | Thick, heavy, Korean-influenced — feels like a CN show title card |
| Section headers         | `Oswald 700`         | Condensed bold — era-accurate web header font                     |
| Body / metadata / tags  | `Share Tech Mono`    | Monospace — early web utilitarian feel, like YouTube's info text  |
| Code / counters         | `monospace` fallback | For visitor counters, file paths, status text                     |

---

### COLOR PALETTE

```css
:root {
  /* ── BACKGROUNDS ── */
  --bg-page: #0a0a0a; /* near-black page background */
  --bg-header: #111111; /* YouTube-style dark top bar */
  --bg-card: #141414; /* card background */
  --bg-section: #0f0f1a; /* section background, slightly blue-tinted */
  --bg-tag: #1a1a1a; /* tag/badge background */
  --bg-input: #1c1c1c; /* search input background */

  /* ── BORDERS (thick, everywhere, like CN outlines) ── */
  --border-hard: #000000; /* 3-4px black outline on cards — the CN line */
  --border-ui: #2a2a2a; /* 1px borders for UI separation */
  --border-accent: #333366; /* subtle blue border on section containers */

  /* ── ACCENT COLORS (flat, 100% opacity, CN-style) ── */
  --accent-green: #00cc44; /* ghost/supernatural green — primary accent */
  --accent-red: #cc0000; /* YouTube red — danger, featured, alerts */
  --accent-yellow: #ffcc00; /* CN yellow — warnings, highlights */
  --accent-blue: #0066cc; /* CN/early web blue — links, info */
  --accent-purple: #6600cc; /* dark paranormal purple — deadly danger */
  --accent-orange: #ff6600; /* Reddit orange — source badge */

  /* ── TEXT ── */
  --text-primary: #eeeeee;
  --text-muted: #777788;
  --text-link: #4499ff;
  --text-ghost: #00ff44; /* glowing ghost-green for logo/hero text */

  /* ── DANGER LEVEL COLORS ── */
  --danger-1: #00cc44; /* Harmless — green */
  --danger-2: #ffcc00; /* Eerie — yellow */
  --danger-3: #ff6600; /* Dangerous — orange */
  --danger-4: #cc0000; /* Deadly — red */

  /* ── FONTS ── */
  --font-title: "Black Han Sans", sans-serif;
  --font-header: "Oswald", sans-serif;
  --font-body: "Share Tech Mono", monospace;
}
```

---

### CHECKERED PATTERN (CN Signature Texture)

Use this on the hero background and section dividers:

```css
.cn-checker {
  background-color: #0a0a0a;
  background-image:
    linear-gradient(45deg, #1a1a1a 25%, transparent 25%),
    linear-gradient(-45deg, #1a1a1a 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, #1a1a1a 75%),
    linear-gradient(-45deg, transparent 75%, #1a1a1a 75%);
  background-size: 20px 20px;
  background-position:
    0 0,
    0 10px,
    10px -10px,
    -10px 0px;
}
```

Apply `.cn-checker` to:

- The hero section background
- The horizontal divider bars between page sections
- The modal overlay background

---

### CN-STYLE THICK CARD BORDERS

Every card must look like it was drawn with a thick ink pen:

```css
.ghost-card {
  background: var(--bg-card);
  border: 3px solid var(--border-hard); /* THE CN LINE */
  box-shadow:
    4px 4px 0px #000000,
    /* hard drop shadow, no blur */ 6px 6px 0px #00cc4422; /* faint green second shadow */
  transition:
    transform 0.1s ease,
    box-shadow 0.1s ease;
}

.ghost-card:hover {
  transform: translate(-2px, -2px); /* lifts toward top-left */
  box-shadow:
    6px 6px 0px #000000,
    8px 8px 0px #00cc4444;
}
```

---

### BUTTONS (Embossed CN-Style, NOT Modern Pills)

```css
.btn {
  font-family: var(--font-header);
  font-size: 12px;
  letter-spacing: 2px;
  text-transform: uppercase;
  padding: 6px 14px;
  border: 2px solid var(--border-hard);
  box-shadow: 3px 3px 0 #000;
  cursor: pointer;
  transition:
    transform 0.08s,
    box-shadow 0.08s;
  border-radius: 0; /* ZERO radius — not modern */
}

.btn:active {
  transform: translate(2px, 2px); /* physically "pressed" feel */
  box-shadow: 1px 1px 0 #000;
}

.btn-primary {
  background: var(--accent-green);
  color: #000;
}
.btn-danger {
  background: var(--accent-red);
  color: #fff;
}
.btn-ghost {
  background: transparent;
  color: var(--accent-green);
  border-color: var(--accent-green);
}
```

---

### SECTION HEADER BARS (YouTube Browse-Style)

Every section starts with a full-width dark bar, like YouTube's
old category headers:

```css
.section-header {
  background: #111111;
  border-top: 3px solid var(--accent-green);
  border-bottom: 1px solid var(--border-ui);
  padding: 8px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-family: var(--font-header);
  font-size: 14px;
  letter-spacing: 2px;
  text-transform: uppercase;
  color: var(--text-primary);
}

.section-header .section-icon {
  color: var(--accent-green);
  margin-right: 8px;
}

.section-header .section-more {
  font-size: 10px;
  color: var(--text-link);
  letter-spacing: 1px;
}
```

Usage:

```html
<div class="section-header">
  <span><span class="section-icon">★</span> MOST VIEWED THIS WEEK</span>
  <span class="section-more">VIEW ALL →</span>
</div>
```

---

### GHOST CARD — FULL STRUCTURE

Mirrors the YouTube 2005 video card layout exactly,
adapted for ghosts:

```
┌──────────────────────────────┐  ← 3px black border (CN ink line)
│                              │
│   [IMAGE — 16:9]             │  ← image or ASCII placeholder
│                              │
├──────[NAME BAND]─────────────┤  ← solid colored band, like CN show title bar
│  KUCHISAKE-ONNA              │  ← Black Han Sans, white text on colored bg
├──────────────────────────────┤
│  📍 Japan  •  👁 48,291 views│  ← Share Tech Mono, small — YouTube metadata row
│  [GHOST] [DANGER ⚠⚠⚠]       │  ← type badge + danger badge
│                              │
│  Short 2–3 sentence desc...  │
│                              │
│  [📖 Wikipedia] ──────────── │  ← source badge (right-aligned)
│                              │
│  [ READ FULL STORY → ]       │  ← primary btn, full width
└──────────────────────────────┘
    4px 4px 0px #000 shadow  ↗    ← hard offset shadow, no blur
```

**The NAME BAND** (critical CN detail):

```css
.card-name-band {
  background: var(--accent-green); /* or red for featured, purple for deadly */
  color: #000;
  padding: 6px 10px;
  font-family: var(--font-title);
  font-size: 18px;
  border-top: 2px solid #000;
  border-bottom: 2px solid #000;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Color the band by danger level */
.danger-4 .card-name-band {
  background: var(--danger-4);
  color: #fff;
}
.danger-3 .card-name-band {
  background: var(--danger-3);
  color: #000;
}
.danger-2 .card-name-band {
  background: var(--danger-2);
  color: #000;
}
.danger-1 .card-name-band {
  background: var(--danger-1);
  color: #000;
}
```

---

### SITE HEADER (YouTube 2005 Top Bar)

```
┌──────────────────────────────────────────────────────────┐
│  👻 GHOSTWORLD        [Home][Browse][Submit][About]  🔍  │  ← #111 bg, 3px green bottom border
└──────────────────────────────────────────────────────────┘
 ● LIVE   ⚡ 847 online now   [ TICKER: Krasue · Pontianak · Wendigo ... ]
```

```css
.site-header {
  background: var(--bg-header);
  border-bottom: 3px solid var(--accent-green);
  box-shadow: 0 2px 0 #000;
  position: sticky;
  top: 0;
  z-index: 100;
}

.nav-tab {
  font-family: var(--font-header);
  font-size: 12px;
  letter-spacing: 1px;
  text-transform: uppercase;
  padding: 8px 14px;
  border-bottom: 3px solid transparent;
  color: var(--text-muted);
  transition:
    color 0.1s,
    border-color 0.1s;
}

.nav-tab:hover,
.nav-tab.active {
  color: var(--accent-green);
  border-bottom-color: var(--accent-green);
}
```

---

### HERO SECTION

Full-width, CN checkered background, with a "spotlight panel"
feel like the CN homepage show spotlight:

```
╔══════════════════════════════════════════════════════════╗
║  [CHECKER TEXTURE BACKGROUND]                            ║
║                                                          ║
║     .-.                                                  ║
║    (o o)     THE WORLD'S                                 ║
║    | O |     GHOST ARCHIVE                               ║
║     ---                                                  ║
║             Explore 500+ spirits from every corner       ║
║             of the earth  _  (typewriter cursor)         ║
║                                                          ║
║   [ 👁 VISITORS: 000,847,293 ]  [ BROWSE NOW → ]        ║
╚══════════════════════════════════════════════════════════╝
```

Hero headline CSS:

```css
.hero-title {
  font-family: var(--font-title);
  font-size: clamp(48px, 8vw, 96px);
  color: var(--text-ghost);
  text-shadow:
    0 0 10px #00cc44,
    0 0 30px #00cc4466,
    3px 3px 0 #000; /* CN hard shadow PLUS glow */
  line-height: 1;
  letter-spacing: -1px;
}
```

---

### REGION TABS (YouTube Browse Category Bar)

Below the search bar, a horizontal scrollable row of region tabs:

```
[ ALL ] [ 🌏 EAST ASIA ] [ 🌏 SE ASIA ] [ 🌍 AFRICA ] [ 🌎 AMERICAS ] ...
```

```css
.region-tabs {
  display: flex;
  gap: 4px;
  overflow-x: auto;
  padding: 8px 0;
  scrollbar-width: none;
  border-bottom: 1px solid var(--border-ui);
}

.region-tab {
  font-family: var(--font-header);
  font-size: 11px;
  letter-spacing: 1px;
  text-transform: uppercase;
  padding: 5px 12px;
  border: 2px solid var(--border-ui);
  background: var(--bg-tag);
  color: var(--text-muted);
  white-space: nowrap;
  cursor: pointer;
  border-radius: 0;
  transition: all 0.1s;
}

.region-tab:hover,
.region-tab.active {
  background: var(--accent-green);
  color: #000;
  border-color: var(--accent-green);
  box-shadow: 2px 2px 0 #000;
}
```

---

### STORY MODAL (Old Windows Popup + CN Panel)

```
╔═ [👻] Ghost World — Kuchisake-onna ══════════[─][□][✕]╗
║                                                         ║
║  [CINEMATIC IMAGE 21:9 — or ASCII placeholder]          ║
╠═════════════════════════════════════════════════════════╣
║  KUCHISAKE-ONNA         [GHOST] [JAPAN] [DANGER ⚠⚠⚠]  ║
║  Also known as: The Slit-Mouthed Woman                  ║
║  First recorded: Heian Period, ~700 AD                  ║
║  ─────────────────────────────────────────────────────  ║
║  Full story text in Share Tech Mono...                  ║
║                                                         ║
║  RELATED:  [ Teke-Teke ] [ Yūrei ] [ Gashadokuro ]     ║
║                                                         ║
║                               [ ✕ CLOSE WINDOW ]       ║
╚═════════════════════════════════════════════════════════╝
```

```css
.modal-titlebar {
  background: #111;
  border-bottom: 2px solid #000;
  padding: 6px 10px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-family: var(--font-body);
  font-size: 11px;
  letter-spacing: 1px;
  color: var(--text-muted);
  user-select: none;
}

.modal-window-btns {
  display: flex;
  gap: 4px;
}

.modal-window-btn {
  width: 14px;
  height: 14px;
  border: 1px solid #000;
  font-size: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  background: #333;
  color: #ccc;
}

.modal-window-btn.close {
  background: var(--accent-red);
  color: #fff;
}
```

---

### SCROLLBAR STYLING (Custom, Era-Accurate)

```css
::-webkit-scrollbar {
  width: 10px;
  height: 10px;
}
::-webkit-scrollbar-track {
  background: #0a0a0a;
  border-left: 1px solid #222;
}
::-webkit-scrollbar-thumb {
  background: #333;
  border: 1px solid #000;
  box-shadow:
    inset 1px 1px 0 #555,
    inset -1px -1px 0 #111;
}
::-webkit-scrollbar-thumb:hover {
  background: var(--accent-green);
}
```

---

### SCANLINES OVERLAY

```css
body::after {
  content: "";
  position: fixed;
  inset: 0;
  background: repeating-linear-gradient(
    to bottom,
    transparent 0px,
    transparent 2px,
    rgba(0, 0, 0, 0.08) 2px,
    rgba(0, 0, 0, 0.08) 4px
  );
  pointer-events: none;
  z-index: 9999;
}
```

---

### FOOTER (BBS / Early Forum Style)

```
+═══════════════════════════════════════════════════════+
║  👻 GHOST WORLD — THE PARANORMAL ARCHIVE               ║
║  Est. 2005 | Powered by HTML + CSS + JS               ║
║  📧 webmaster@ghostworld.net                          ║
║  Best viewed in Internet Explorer 6.0 at 800x600      ║
║  ©2005 GhostWorld. All supernatural rights reserved.  ║
+═══════════════════════════════════════════════════════+
```

```css
.site-footer {
  background: #000;
  border-top: 3px solid var(--accent-green);
  padding: 24px;
  font-family: var(--font-body);
  font-size: 11px;
  color: var(--text-muted);
  text-align: center;
  box-shadow: 0 -2px 0 #000;
}
```

---

### WHAT NOT TO DO (Aesthetic Anti-Rules)

- ❌ NO border-radius above 2px anywhere
- ❌ NO box-shadow with blur (always `X Y 0 color` — no blur value)
- ❌ NO gradients on interactive elements (buttons, tabs, cards)
- ❌ NO Inter, Roboto, or system-ui fonts
- ❌ NO frosted glass / backdrop-filter
- ❌ NO CSS animations that feel "smooth and modern" — keep them snappy/instant
- ❌ NO white backgrounds anywhere
- ❌ NO soft muted color palette — colors must be flat and saturated

---

## DATA ARCHITECTURE (same as v2 — keep all API logic below)

[... insert full API section from v2 prompt here — Wikipedia + Reddit fetch
functions, normalizers, merge logic, caching, skeleton loading, all unchanged ...]

---

## IMAGE TEMPLATE SYSTEM (same as v2 — keep all image slot code)

[... insert full image template section from v2 prompt here — ghost-img-wrapper,
placeholder ASCII, modal-img-wrapper, onerror fallback, naming convention,
all unchanged ...]

---

## FILE STRUCTURE

```
ghost-world/
├── index.html
├── css/
│   ├── style.css        ← global styles, variables, layout, scrollbar, footer
│   ├── cards.css        ← ghost card + name band + image slot
│   ├── search.css       ← search bar + region tabs + filter panel
│   └── modal.css        ← story modal + titlebar + modal image
├── js/
│   ├── api/
│   │   ├── wikipedia.js
│   │   └── reddit.js
│   ├── search.js
│   ├── ui.js
│   └── modal.js
├── data/
│   └── ghosts.json
└── assets/
    └── images/
        └── [ghost-slug].jpg
```
