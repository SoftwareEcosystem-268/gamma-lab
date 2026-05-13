// ═══════════════════════════════════════════════════════════════
// GHOST WORLD — Wikipedia API Module (Optimized)
// Fetches ghost entity data from Wikipedia REST API
// ═══════════════════════════════════════════════════════════════

// VERIFIED Wikipedia ghost titles by region - only essential pages
const WIKI_GHOST_SEEDS = {
  "east-asia": [
    "Kuchisake-onna",
    "Yurei",
    "Gashadokuro",
    "Jiangshi",
    "Kitsune",
    "Oni"
  ],
  "southeast-asia": [
    "Pontianak_(folklore)",
    "Krasue",
    "Penanggalan",
    "Manananggal",
    "Tikbalang",
    "Aswang"
  ],
  "south-asia": [
    "Vetala",
    "Churel",
    "Bhoot_(South_Asian_folklore)",
    "Preta",
    "Rakshasa"
  ],
  "europe-west": [
    "Banshee",
    "Will-o%27-the-wisp",
    "Black_Shuck",
    "Spring_Heeled_Jack",
    "Poltergeist"
  ],
  "europe-east": [
    "Strigoi",
    "Rusalka",
    "Domovoi",
    "Baba_Yaga",
    "Leshy"
  ],
  "north-america": [
    "Wendigo",
    "La_Llorona",
    "Bell_Witch",
    "Mothman",
    "Jersey_Devil",
    "Chupacabra"
  ],
  "latin-america": [
    "Chupacabra",
    "Ciguapa",
    "El_Cuco",
    "Nahual",
    "Rougarou"
  ],
  "africa": [
    "Tokoloshe",
    "Popobawa",
    "Mokele-mbembe",
    "Mimi"
  ],
  "middle-east": [
    "Jinn",
    "Ifrit",
    "Ghoul",
    "Dybbuk"
  ],
  "oceania": [
    "Taniwha",
    "Bunyip",
    "Mimis",
    "Menehune"
  ]
};

// Fetch a single Wikipedia ghost by page title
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

// Normalize Wikipedia API data to Ghost object
function normalizeWikiData(data, pageTitle) {
  const region =
    Object.entries(WIKI_GHOST_SEEDS).find(([, titles]) =>
      titles.includes(pageTitle)
    )?.[0] ?? "unknown";

  return {
    id: `wiki-${data.pageid}`,
    source: "wikipedia",
    name: data.title,
    alias: null,
    origin: extractOriginFromExtract(data.extract) ?? "Unknown",
    region: region,
    type: inferTypeFromExtract(data.extract),
    dangerLevel: inferDangerLevel(data.extract),
    description:
      data.extract?.slice(0, 200) + "..." ?? "No description available.",
    fullStory: data.extract ?? "",
    imageSlug: pageTitle.toLowerCase().replace(/_/g, "-"),
    imageUrl: data.thumbnail?.source ?? null,
    imageCredit: "Wikimedia Commons",
    wikiUrl: data.content_urls?.desktop?.page ?? null,
    views: Math.floor(Math.random() * 50000) + 1000,
    featured: false,
    firstSeen: "Unknown",
    tags: [region, "wikipedia"],
    source_label: "📖 Wikipedia"
  };
}

// Helper: Infer ghost type from extract text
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

// Helper: Infer danger level from extract text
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

// Helper: Extract origin from text
function extractOriginFromExtract(text = "") {
  if (!text) return null;
  const patterns = [
    /(?:from|originating in|in) (\w+(?: \w+)?)/i,
    /(\w+(?: \w+)?) folklore/i
  ];
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) return match[1];
  }
  return null;
}

// Load Wikipedia ghosts with batching - NO CACHING
async function loadWikipediaGhosts() {
  const allTitles = Object.values(WIKI_GHOST_SEEDS).flat();
  const results = [];

  console.log(`[Wiki] Fetching ${allTitles.length} Wikipedia titles (no caching)`);

  for (let i = 0; i < allTitles.length; i += 2) {
    const batch = allTitles.slice(i, i + 2);
    const fetched = await Promise.allSettled(batch.map(fetchWikiGhost));
    fetched.forEach((r) => {
      if (r.status === "fulfilled" && r.value) results.push(r.value);
    });
    // Minimal delay to be polite to the API
    await new Promise((resolve) => setTimeout(resolve, 150));
  }

  console.log(`[Wiki] Loaded ${results.length} of ${allTitles.length} Wikipedia ghosts`);
  return results;
}

// Search Wikipedia by region keyword - NO CACHING
async function searchWikiByRegion(region) {
  const regionKeywords = {
    "east-asia": "Japanese ghost legend spirit",
    "southeast-asia": "Southeast Asian folklore ghost spirit",
    "south-asia": "Indian ghost legend Hindu spirit",
    "africa": "African folklore spirit ghost legend",
    "middle-east": "Middle Eastern ghost jinn legend",
    "europe-west": "European ghost legend folklore spirit",
    "europe-east": "Eastern European ghost legend Slavic",
    "north-america": "American ghost legend folklore",
    "latin-america": "Latin American ghost legend folklore",
    "oceania": "Australian ghost legend Pacific folklore"
  };

  const keyword = regionKeywords[region];
  if (!keyword) return [];

  try {
    const searchUrl =
      `https://en.wikipedia.org/w/api.php?action=query` +
      `&list=search&srsearch=${encodeURIComponent(keyword)}` +
      `&format=json&origin=*&srlimit=5`;

    const res = await fetch(searchUrl);
    const data = await res.json();
    const titles = data.query.search.map((r) => r.title);
    const summaries = await Promise.all(titles.map(fetchWikiGhost));
    return summaries.filter(Boolean);
  } catch (err) {
    console.warn(`[Wiki] Region search failed for ${region}`, err);
    return [];
  }
}

// Cache wrapper - DISABLED to avoid quota issues
async function getCachedWikiGhosts() {
  return await loadWikipediaGhosts();
}

// Export seeds for use in main.js
window.WIKI_GHOST_SEEDS = WIKI_GHOST_SEEDS;
