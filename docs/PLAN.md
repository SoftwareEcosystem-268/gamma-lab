# 👻 GHOST WORLD — Static Website Build Prompt v3

# Now with: Wikipedia API + Reddit API

## PROJECT OVERVIEW

Build a static, single-page landing website called **"Ghost World"** — a searchable
database of ghosts, spirits, and creepy legends from around the world.
Stack: HTML + CSS + Vanilla JavaScript. No frameworks, no build tools, no backend.
Data comes from TWO live external APIs + a local JSON fallback.

---

## TECH STACK

- **HTML5** — semantic markup
- **CSS3** — custom properties, no Tailwind, no Bootstrap
- **Vanilla JavaScript (ES6+)** — no jQuery, no frameworks
- **Google Fonts** — VT323 + Inconsolata (CDN)
- **Fuse.js** (CDN) — fuzzy search
- **Font Awesome 4.7** (CDN)
- **data/ghosts.json** — local fallback data if APIs fail

---

## VISUAL THEME — "WEB 1.0 / EARLY WEB 2.0" (2003–2008)

read STYLE.md

---

## DATA ARCHITECTURE — DUAL API SYSTEM

The site pulls from two sources simultaneously on page load and merges
the results into one unified ghost card feed.

```
                    ┌─────────────────────┐
                    │     Page Load        │
                    └──────────┬──────────┘
                               │
              ┌────────────────┼────────────────┐
              ▼                                  ▼
   ┌─────────────────────┐          ┌──────────────────────┐
   │   Wikipedia API      │          │      Reddit API        │
   │  (Ghost Entities)    │          │  (r/Paranormal +      │
   │                      │          │   r/nosleep Stories)   │
   └──────────┬──────────┘          └──────────┬───────────┘
              │                                  │
              ▼                                  ▼
   ┌─────────────────────┐          ┌──────────────────────┐
   │  normalizeWiki()     │          │  normalizeReddit()    │
   │  → Ghost object      │          │  → Story object       │
   └──────────┬──────────┘          └──────────┬───────────┘
              │                                  │
              └────────────────┬─────────────────┘
                               ▼
                    ┌─────────────────────┐
                    │   mergeAndRender()   │
                    │  unified ghost feed  │
                    └─────────────────────┘
```

---

## API 1 — WIKIPEDIA REST API

### Purpose

Pull structured data for named ghost entities, folklore spirits, and
regional legends by name. Wikipedia is the source of truth for:

- Ghost name, origin, region, description
- Mythological background and first recorded date
- Thumbnail image (when available)

### Base URL

```
https://en.wikipedia.org/api/rest_v1/
```

No API key or auth required. Free, CORS-enabled.

### Endpoints to Use

**1. Search for ghosts by query:**

```
GET https://en.wikipedia.org/w/api.php?action=query
  &list=search
  &srsearch=ghost+legend+[region]
  &format=json
  &origin=*
  &srlimit=10
```

Note: `origin=*` is required for browser CORS requests.

**2. Get page summary + thumbnail by title:**

```
GET https://en.wikipedia.org/api/rest_v1/page/summary/{title}
```

Returns: `title`, `extract` (description), `thumbnail.source` (image URL),
`content_urls.desktop.page` (link)

**3. Pre-seeded ghost title list (hardcoded array in JS):**
Since Wikipedia doesn't have a "list all ghosts by region" endpoint,
seed the app with a hardcoded array of Wikipedia page titles per region
and fetch each one's summary on load:

```js
const WIKI_GHOST_SEEDS = {
  "east-asia": [
    "Kuchisake-onna",
    "Yūrei",
    "Gashadokuro",
    "Teke-Teke",
    "Jiangshi",
    "Aswang",
    "Kumiho",
  ],
  "southeast-asia": [
    "Pontianak_(folklore)",
    "Krasue",
    "Penanggalan",
    "Toyol",
    "Manananggal",
    "Langsuir",
  ],
  "south-asia": [
    "Vetala",
    "Churel",
    "Bhoot_(South_Asian_folklore)",
    "Mohini",
    "Preta",
  ],
  "europe-west": [
    "Banshee",
    "Will-o%27-the-wisp",
    "Black_Shuck",
    "Spring_Heeled_Jack",
    "Bloody_Mary_(folklore)",
  ],
  "europe-east": ["Strigoi", "Rusalka", "Domovoi", "Baba_Yaga", "Leshy"],
  "north-america": [
    "Wendigo",
    "La_Llorona",
    "Slender_Man",
    "Bell_Witch",
    "Resurrection_Mary",
  ],
  "latin-america": [
    "El_Silbón",
    "Chupacabra",
    "Sayona",
    "Coco_(folklore)",
    "Patasola",
  ],
  africa: [
    "Tokoloshe",
    "Popobawa",
    "Adze_(folklore)",
    "Impundulu",
    "Tikoloshe",
  ],
  "middle-east": ["Jinn", "Ifrit", "Ghoul", "Dybbuk", "Alp_(folklore)"],
  oceania: ["Taniwha", "Bunyip", "Yara-ma-yha-who", "Ponaturi", "Muldjewangk"],
};
```

### Wikipedia Fetch Function:

```js
async function fetchWikiGhost(pageTitle) {
  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${pageTitle}`;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Wiki 404: ${pageTitle}`);
    const data = await res.json();
    return normalizeWikiData(data, pageTitle);
  } catch (err) {
    console.warn(`[Wiki] Failed to fetch: ${pageTitle}`, err);
    return null; // silently skip missing pages
  }
}

function normalizeWikiData(data, pageTitle) {
  // Find which region this title belongs to
  const region =
    Object.entries(WIKI_GHOST_SEEDS).find(([, titles]) =>
      titles.includes(pageTitle),
    )?.[0] ?? "unknown";

  return {
    id: `wiki-${data.pageid}`,
    source: "wikipedia",
    name: data.title,
    alias: null,
    origin: extractOriginFromExtract(data.extract) ?? "Unknown",
    region: region,
    type: inferTypeFromExtract(data.extract), // e.g. "Ghost", "Demon", "Spirit"
    dangerLevel: inferDangerLevel(data.extract),
    description:
      data.extract?.slice(0, 200) + "..." ?? "No description available.",
    fullStory: data.extract ?? "",
    imageSlug: pageTitle.toLowerCase().replace(/_/g, "-"),
    imageUrl: data.thumbnail?.source ?? null, // real Wikipedia image if available
    imageCredit: "Wikimedia Commons",
    wikiUrl: data.content_urls?.desktop?.page ?? null,
    views: Math.floor(Math.random() * 50000) + 1000, // cosmetic fake view count
    featured: false,
    firstSeen: "Unknown",
    tags: [region, "wikipedia"],
    source_label: "📖 Wikipedia",
  };
}

// Helper: crude NLP to guess entity type from extract text
function inferTypeFromExtract(text = "") {
  const t = text.toLowerCase();
  if (t.includes("demon") || t.includes("demonic")) return "Demon";
  if (t.includes("spirit")) return "Spirit";
  if (t.includes("cryptid") || t.includes("creature")) return "Cryptid";
  if (t.includes("urban legend")) return "Urban Legend";
  if (t.includes("folklore")) return "Folklore Entity";
  if (t.includes("poltergeist")) return "Poltergeist";
  return "Ghost";
}

// Helper: crude danger level inference
function inferDangerLevel(text = "") {
  const t = text.toLowerCase();
  if (t.includes("kill") || t.includes("death") || t.includes("murder"))
    return 4;
  if (t.includes("attack") || t.includes("harm") || t.includes("curse"))
    return 3;
  if (t.includes("scare") || t.includes("frighten") || t.includes("haunt"))
    return 2;
  return 1;
}
```

### Load All Wikipedia Ghosts:

```js
async function loadWikipediaGhosts() {
  const allTitles = Object.values(WIKI_GHOST_SEEDS).flat();

  // Fetch in batches of 5 to avoid overwhelming the API
  const results = [];
  for (let i = 0; i < allTitles.length; i += 5) {
    const batch = allTitles.slice(i, i + 5);
    const fetched = await Promise.allSettled(batch.map(fetchWikiGhost));
    fetched.forEach((r) => {
      if (r.status === "fulfilled" && r.value) results.push(r.value);
    });
    await sleep(300); // polite delay between batches
  }
  return results;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
```

### Wikipedia Image Handling in Cards:

Wikipedia ghosts may have a real `imageUrl` from Wikimedia Commons.
Use it if available, otherwise fall back to local file, otherwise placeholder:

```js
function getImageSrc(ghost) {
  if (ghost.imageUrl) return ghost.imageUrl; // Wikipedia CDN
  return `assets/images/${ghost.imageSlug}.jpg`; // local file
}
```

```html
<img
  src="${getImageSrc(ghost)}"
  alt="${ghost.name}"
  class="ghost-img"
  onerror="this.style.display='none'; this.nextElementSibling.style.display='flex'"
  loading="lazy"
/>
```

---

## API 2 — REDDIT API (No Auth Required)

### Purpose

Pull real user-submitted paranormal and horror stories from:

- `r/Paranormal` — real ghost encounter stories with locations
- `r/nosleep` — horror fiction with atmospheric creepy writing

### Why No Auth Needed

Reddit exposes public subreddit feeds as plain JSON by appending `.json`
to any Reddit URL. This requires zero OAuth, zero API key, and is
CORS-friendly from the browser.

### Endpoints

**Top posts from r/Paranormal (all time):**

```
GET https://www.reddit.com/r/Paranormal/top.json?limit=25&t=all
```

**Top posts from r/nosleep (all time):**

```
GET https://www.reddit.com/r/nosleep/top.json?limit=25&t=all
```

**Hot posts (for fresher content):**

```
GET https://www.reddit.com/r/Paranormal/hot.json?limit=15
GET https://www.reddit.com/r/nosleep/hot.json?limit=15
```

**Search within subreddit by region keyword:**

```
GET https://www.reddit.com/r/Paranormal/search.json
  ?q=Thailand+ghost
  &restrict_sr=true
  &sort=top
  &limit=10
```

### Reddit Fetch Function:

```js
async function fetchRedditPosts(
  subreddit,
  sort = "top",
  limit = 25,
  time = "all",
) {
  const url = `https://www.reddit.com/r/${subreddit}/${sort}.json?limit=${limit}&t=${time}`;
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "GhostWorldApp/1.0" },
    });
    if (!res.ok) throw new Error(`Reddit API error: ${res.status}`);
    const data = await res.json();
    return data.data.children
      .map((post) => normalizeRedditPost(post.data, subreddit))
      .filter(Boolean);
  } catch (err) {
    console.warn(`[Reddit] Failed to fetch r/${subreddit}`, err);
    return [];
  }
}

function normalizeRedditPost(post, subreddit) {
  // Skip posts that are too short or are just links
  if (!post.selftext || post.selftext.length < 100) return null;
  if (post.selftext === "[removed]" || post.selftext === "[deleted]")
    return null;

  return {
    id: `reddit-${post.id}`,
    source: "reddit",
    name: post.title.slice(0, 60),
    alias: null,
    origin: extractLocationFromText(post.title + " " + post.selftext),
    region: inferRegionFromText(post.title + " " + post.selftext),
    type: subreddit === "nosleep" ? "Urban Legend" : "Ghost",
    dangerLevel: inferDangerLevel(post.selftext),
    description: post.selftext.slice(0, 220).replace(/\n/g, " ") + "...",
    fullStory: post.selftext,
    imageSlug: null,
    imageUrl:
      post.thumbnail !== "self" && post.thumbnail !== "default"
        ? post.thumbnail
        : null,
    imageCredit: `u/${post.author} on Reddit`,
    redditUrl: `https://reddit.com${post.permalink}`,
    views: post.score * 10, // upvotes × 10 as fake view count
    featured: post.score > 5000,
    firstSeen: new Date(post.created_utc * 1000).toLocaleDateString(),
    tags: ["reddit", subreddit, "user-story"],
    source_label: subreddit === "nosleep" ? "💀 r/nosleep" : "👁 r/Paranormal",
    author: post.author,
    upvotes: post.score,
  };
}

// Crude location extractor from post text
function extractLocationFromText(text) {
  const patterns = [
    /in ([A-Z][a-z]+(?:,\s[A-Z][a-z]+)?)/, // "in Thailand", "in New York"
    /from ([A-Z][a-z]+)/,
    /([A-Z][a-z]+) ghost/,
  ];
  for (const p of patterns) {
    const match = text.match(p);
    if (match) return match[1];
  }
  return "Unknown";
}

// Map extracted location text to a region key
function inferRegionFromText(text) {
  const t = text.toLowerCase();
  if (/japan|korea|china|taiwan|hong kong/.test(t)) return "east-asia";
  if (/thailand|philippines|indonesia|vietnam|malaysia|singapore/.test(t))
    return "southeast-asia";
  if (/india|nepal|pakistan|bangladesh|sri lanka/.test(t)) return "south-asia";
  if (/nigeria|ghana|kenya|south africa|ethiopia/.test(t)) return "africa";
  if (/egypt|iraq|iran|saudi|jordan|lebanon/.test(t)) return "middle-east";
  if (/uk|england|ireland|france|germany|spain|italy/.test(t))
    return "europe-west";
  if (/russia|poland|romania|ukraine|czech/.test(t)) return "europe-east";
  if (/usa|america|united states|canada/.test(t)) return "north-america";
  if (/mexico|brazil|peru|colombia|argentina/.test(t)) return "latin-america";
  if (/australia|new zealand|pacific/.test(t)) return "oceania";
  return "unknown";
}
```

### Load All Reddit Stories:

```js
async function loadRedditStories() {
  const [paranormal, nosleep] = await Promise.all([
    fetchRedditPosts("Paranormal", "top", 25, "all"),
    fetchRedditPosts("nosleep", "top", 20, "all"),
  ]);
  return [...paranormal, ...nosleep];
}
```

---

## MERGING ALL DATA SOURCES

```js
async function loadAllData() {
  showLoadingState(); // show skeleton cards while loading

  const [wikiGhosts, redditStories, localGhosts] = await Promise.allSettled([
    loadWikipediaGhosts(),
    loadRedditStories(),
    fetch("data/ghosts.json").then((r) => r.json()),
  ]);

  const wiki = wikiGhosts.status === "fulfilled" ? wikiGhosts.value : [];
  const reddit =
    redditStories.status === "fulfilled" ? redditStories.value : [];
  const local = localGhosts.status === "fulfilled" ? localGhosts.value : [];

  // Local JSON is the fallback — if APIs returned nothing, local still works
  const allGhosts = deduplicateByName([...local, ...wiki, ...reddit]);

  hideLoadingState();
  return allGhosts;
}

function deduplicateByName(ghosts) {
  const seen = new Set();
  return ghosts.filter((g) => {
    const key = g.name.toLowerCase().trim();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
```

---

## SOURCE BADGE ON CARDS

Each card shows a small badge indicating where the data came from:

```html
<!-- Bottom of card, above the action row -->
<span class="source-badge source-wiki">📖 Wikipedia</span>
<span class="source-badge source-reddit">👁 r/Paranormal</span>
<span class="source-badge source-local">📁 Archive</span>
```

```css
.source-badge {
  font-size: 9px;
  font-family: var(--font-ui);
  padding: 2px 6px;
  border: 1px solid;
  letter-spacing: 1px;
  text-transform: uppercase;
}
.source-wiki {
  color: #7ab3ef;
  border-color: #7ab3ef;
}
.source-reddit {
  color: #ff6314;
  border-color: #ff6314;
}
.source-local {
  color: var(--accent-glow);
  border-color: var(--accent-glow);
}
```

---

## LOADING STATE (Skeleton Cards)

While APIs are fetching, show skeleton placeholder cards instead of
a blank grid:

```html
<div class="ghost-card skeleton">
  <div class="skeleton-img"></div>
  <div class="skeleton-line wide"></div>
  <div class="skeleton-line medium"></div>
  <div class="skeleton-line short"></div>
</div>
```

```css
.skeleton-img,
.skeleton-line {
  background: linear-gradient(90deg, #1a1a2e 25%, #2a2a4a 50%, #1a1a2e 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  border-radius: 2px;
}
@keyframes shimmer {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}
.skeleton-img {
  width: 100%;
  aspect-ratio: 16/9;
  margin-bottom: 12px;
}
.skeleton-line {
  height: 12px;
  margin: 8px 12px;
}
.skeleton-line.wide {
  width: 80%;
}
.skeleton-line.medium {
  width: 60%;
}
.skeleton-line.short {
  width: 40%;
}
```

Show 6 skeleton cards on load, replace with real cards when data arrives.

---

## ERROR & FALLBACK HANDLING

```js
// If Wikipedia AND Reddit both fail → local JSON is always the baseline
// Never show an empty grid — local JSON must always have 20 entries

// Display an API status bar at top of grid:
function renderApiStatus(wikiOk, redditOk) {
  const bar = document.getElementById("api-status");
  bar.innerHTML = `
    <span class="${wikiOk ? "status-ok" : "status-fail"}">
      ${wikiOk ? "✓" : "✗"} Wikipedia
    </span>
    <span class="${redditOk ? "status-ok" : "status-fail"}">
      ${redditOk ? "✓" : "✗"} Reddit
    </span>
    <span class="status-ok">✓ Local Archive</span>
    <span class="status-count" id="total-count"></span>
  `;
}
```

```css
#api-status {
  display: flex;
  gap: 16px;
  padding: 6px 12px;
  background: #0a0a1a;
  border: 1px solid var(--border);
  font-family: var(--font-ui);
  font-size: 10px;
  letter-spacing: 1px;
  margin-bottom: 12px;
}
.status-ok {
  color: var(--accent-glow);
}
.status-fail {
  color: var(--accent-red);
}
```

---

## REGION SEARCH ENHANCEMENT

When user selects a region from the filter dropdown, also trigger a
live Wikipedia search for that region to supplement results:

```js
async function searchWikiByRegion(region) {
  const regionKeywords = {
    "east-asia": "Japanese ghost legend spirit",
    "southeast-asia": "Southeast Asian folklore ghost spirit",
    "south-asia": "Indian ghost legend Hindu spirit",
    africa: "African folklore spirit ghost legend",
    "middle-east": "Middle Eastern ghost jinn legend",
    "europe-west": "European ghost legend folklore spirit",
    "europe-east": "Eastern European ghost legend Slavic",
    "north-america": "American ghost legend folklore",
    "latin-america": "Latin American ghost legend folklore",
    oceania: "Australian ghost legend Pacific folklore",
  };

  const keyword = regionKeywords[region];
  if (!keyword) return [];

  const searchUrl =
    `https://en.wikipedia.org/w/api.php?action=query` +
    `&list=search&srsearch=${encodeURIComponent(keyword)}` +
    `&format=json&origin=*&srlimit=5`;

  const res = await fetch(searchUrl);
  const data = await res.json();
  const titles = data.query.search.map((r) => r.title);
  const summaries = await Promise.all(titles.map(fetchWikiGhost));
  return summaries.filter(Boolean);
}
```

---

## IMAGE TEMPLATE SYSTEM

(Keep all image slot CSS and HTML exactly as specified in v2 — nothing changes here.
Wikipedia's `imageUrl` field plugs directly into the `<img src>` as a priority
over local files, with the same `onerror` placeholder fallback.)

---

## FILE STRUCTURE

```
ghost-world/
├── index.html
├── css/
│   ├── style.css
│   ├── cards.css
│   ├── search.css
│   └── modal.css
├── js/
│   ├── api/
│   │   ├── wikipedia.js   ← all Wiki fetch + normalize logic
│   │   └── reddit.js      ← all Reddit fetch + normalize logic
│   ├── search.js
│   ├── ui.js
│   └── modal.js
├── data/
│   └── ghosts.json        ← fallback data, always present
└── assets/
    └── images/
        └── [ghost-slug].jpg
```

---

## RATE LIMITING & ETIQUETTE

- Wikipedia: batch fetches in groups of 5 with 300ms delay between batches
- Reddit: one request per subreddit, no polling — data loaded once on page load
- Cache results in `sessionStorage` so refreshing the page doesn't re-fetch:

```js
async function getCachedOrFetch(key, fetchFn) {
  const cached = sessionStorage.getItem(key);
  if (cached) return JSON.parse(cached);
  const data = await fetchFn();
  sessionStorage.setItem(key, JSON.stringify(data));
  return data;
}

// Usage:
const wikiData = await getCachedOrFetch("wiki_ghosts", loadWikipediaGhosts);
const redditData = await getCachedOrFetch("reddit_stories", loadRedditStories);
```
