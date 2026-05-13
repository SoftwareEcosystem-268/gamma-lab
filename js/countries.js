// ═══════════════════════════════════════════════════════════════
// GHOST WORLD — Country Selection Module
// Maps regions to countries and searches Wikipedia by country
// ═══════════════════════════════════════════════════════════════

// Region to countries mapping
const REGION_COUNTRIES = {
  "east-asia": [
    { code: "jp", name: "Japan", keywords: "Japanese ghost legend spirit yokai" },
    { code: "kr", name: "South Korea", keywords: "Korean ghost legend spirit" },
    { code: "cn", name: "China", keywords: "Chinese ghost legend spirit" },
    { code: "tw", name: "Taiwan", keywords: "Taiwanese ghost legend spirit" },
    { code: "hk", name: "Hong Kong", keywords: "Hong Kong ghost legend" }
  ],
  "southeast-asia": [
    { code: "th", name: "Thailand", keywords: "Thai ghost legend spirit" },
    { code: "ph", name: "Philippines", keywords: "Philippine ghost legend spirit" },
    { code: "id", name: "Indonesia", keywords: "Indonesian ghost legend spirit" },
    { code: "my", name: "Malaysia", keywords: "Malaysian ghost legend spirit" },
    { code: "vn", name: "Vietnam", keywords: "Vietnamese ghost legend spirit" },
    { code: "sg", name: "Singapore", keywords: "Singapore ghost legend" },
    { code: "kh", name: "Cambodia", keywords: "Cambodian ghost legend" },
    { code: "la", name: "Laos", keywords: "Laotian ghost legend" },
    { code: "mm", name: "Myanmar", keywords: "Burmese ghost legend" }
  ],
  "south-asia": [
    { code: "in", name: "India", keywords: "Indian ghost legend Hindu spirit" },
    { code: "pk", name: "Pakistan", keywords: "Pakistani ghost legend spirit" },
    { code: "bd", name: "Bangladesh", keywords: "Bangladeshi ghost legend" },
    { code: "np", name: "Nepal", keywords: "Nepalese ghost legend spirit" },
    { code: "lk", name: "Sri Lanka", keywords: "Sri Lankan ghost legend" }
  ],
  "europe-west": [
    { code: "gb", name: "United Kingdom", keywords: "British ghost legend spirit" },
    { code: "ie", name: "Ireland", keywords: "Irish ghost legend spirit" },
    { code: "fr", name: "France", keywords: "French ghost legend spirit" },
    { code: "de", name: "Germany", keywords: "German ghost legend spirit" },
    { code: "es", name: "Spain", keywords: "Spanish ghost legend spirit" },
    { code: "it", name: "Italy", keywords: "Italian ghost legend spirit" },
    { code: "pt", name: "Portugal", keywords: "Portuguese ghost legend" },
    { code: "nl", name: "Netherlands", keywords: "Dutch ghost legend" },
    { code: "be", name: "Belgium", keywords: "Belgian ghost legend" },
    { code: "ch", name: "Switzerland", keywords: "Swiss ghost legend" },
    { code: "at", name: "Austria", keywords: "Austrian ghost legend" },
    { code: "se", name: "Sweden", keywords: "Swedish ghost legend" },
    { code: "no", name: "Norway", keywords: "Norwegian ghost legend" },
    { code: "dk", name: "Denmark", keywords: "Danish ghost legend" },
    { code: "fi", name: "Finland", keywords: "Finnish ghost legend" }
  ],
  "europe-east": [
    { code: "ru", name: "Russia", keywords: "Russian ghost legend spirit" },
    { code: "pl", name: "Poland", keywords: "Polish ghost legend spirit" },
    { code: "ro", name: "Romania", keywords: "Romanian ghost legend vampire" },
    { code: "ua", name: "Ukraine", keywords: "Ukrainian ghost legend spirit" },
    { code: "cz", name: "Czech Republic", keywords: "Czech ghost legend spirit" },
    { code: "sk", name: "Slovakia", keywords: "Slovak ghost legend" },
    { code: "hu", name: "Hungary", keywords: "Hungarian ghost legend" },
    { code: "bg", name: "Bulgaria", keywords: "Bulgarian ghost legend" },
    { code: "rs", name: "Serbia", keywords: "Serbian ghost legend" },
    { code: "gr", name: "Greece", keywords: "Greek ghost legend spirit" }
  ],
  "north-america": [
    { code: "us", name: "United States", keywords: "American ghost legend folklore" },
    { code: "ca", name: "Canada", keywords: "Canadian ghost legend spirit" },
    { code: "mx", name: "Mexico", keywords: "Mexican ghost legend spirit" }
  ],
  "latin-america": [
    { code: "br", name: "Brazil", keywords: "Brazilian ghost legend spirit" },
    { code: "ar", name: "Argentina", keywords: "Argentine ghost legend" },
    { code: "co", name: "Colombia", keywords: "Colombian ghost legend" },
    { code: "pe", name: "Peru", keywords: "Peruvian ghost legend" },
    { code: "ve", name: "Venezuela", keywords: "Venezuelan ghost legend" },
    { code: "cl", name: "Chile", keywords: "Chilean ghost legend spirit" },
    { code: "ec", name: "Ecuador", keywords: "Ecuadorian ghost legend" },
    { code: "bo", name: "Bolivia", keywords: "Bolivian ghost legend" },
    { code: "py", name: "Paraguay", keywords: "Paraguayan ghost legend" },
    { code: "uy", name: "Uruguay", keywords: "Uruguayan ghost legend" },
    { code: "cu", name: "Cuba", keywords: "Cuban ghost legend" },
    { code: "do", name: "Dominican Republic", keywords: "Dominican ghost legend" },
    { code: "pr", name: "Puerto Rico", keywords: "Puerto Rican ghost legend" }
  ],
  "africa": [
    { code: "ng", name: "Nigeria", keywords: "Nigerian ghost legend spirit" },
    { code: "za", name: "South Africa", keywords: "South African ghost legend" },
    { code: "ke", name: "Kenya", keywords: "Kenyan ghost legend spirit" },
    { code: "gh", name: "Ghana", keywords: "Ghanaian ghost legend" },
    { code: "et", name: "Ethiopia", keywords: "Ethiopian ghost legend spirit" },
    { code: "eg", name: "Egypt", keywords: "Egyptian ghost legend spirit" },
    { code: "ma", name: "Morocco", keywords: "Moroccan ghost legend" },
    { code: "tz", name: "Tanzania", keywords: "Tanzanian ghost legend" },
    { code: "cd", name: "DR Congo", keywords: "Congolese ghost legend" },
    { code: "ci", name: "Ivory Coast", keywords: "Ivorian ghost legend" },
    { code: "sn", name: "Senegal", keywords: "Senegalese ghost legend" },
    { code: "mz", name: "Mozambique", keywords: "Mozambican ghost legend" },
    { code: "zw", name: "Zimbabwe", keywords: "Zimbabwean ghost legend" },
    { code: "ao", name: "Angola", keywords: "Angolan ghost legend" },
    { code: "ug", name: "Uganda", keywords: "Ugandan ghost legend" }
  ],
  "middle-east": [
    { code: "sa", name: "Saudi Arabia", keywords: "Saudi Arabian ghost jinn" },
    { code: "ir", name: "Iran", keywords: "Iranian ghost legend spirit" },
    { code: "iq", name: "Iraq", keywords: "Iraqi ghost legend spirit" },
    { code: "tr", name: "Turkey", keywords: "Turkish ghost legend spirit" },
    { code: "ae", name: "UAE", keywords: "Emirati ghost legend" },
    { code: "il", name: "Israel", keywords: "Israeli ghost legend spirit" },
    { code: "jo", name: "Jordan", keywords: "Jordanian ghost legend" },
    { code: "lb", name: "Lebanon", keywords: "Lebanese ghost legend" },
    { code: "sy", name: "Syria", keywords: "Syrian ghost legend" },
    { code: "kw", name: "Kuwait", keywords: "Kuwaiti ghost legend" },
    { code: "qa", name: "Qatar", keywords: "Qatari ghost legend" },
    { code: "bh", name: "Bahrain", keywords: "Bahraini ghost legend" },
    { code: "om", name: "Oman", keywords: "Omani ghost legend" },
    { code: "ye", name: "Yemen", keywords: "Yemeni ghost legend" }
  ],
  "oceania": [
    { code: "au", name: "Australia", keywords: "Australian ghost legend spirit" },
    { code: "nz", name: "New Zealand", keywords: "New Zealand Maori ghost legend" },
    { code: "pg", name: "Papua New Guinea", keywords: "Papua New Guinea ghost legend" },
    { code: "fj", name: "Fiji", keywords: "Fijian ghost legend spirit" },
    { code: "sb", name: "Solomon Islands", keywords: "Solomon Islands ghost legend" },
    { code: "vu", name: "Vanuatu", keywords: "Vanuatu ghost legend" },
    { code: "ws", name: "Samoa", keywords: "Samoan ghost legend spirit" },
    { code: "to", name: "Tonga", keywords: "Tongan ghost legend" }
  ]
};

// Get countries for a region
function getCountriesForRegion(region) {
  console.log(`[Countries] Getting countries for region: ${region}`);
  console.log(`[Countries] Available regions:`, Object.keys(REGION_COUNTRIES));

  const countries = REGION_COUNTRIES[region] || [];
  console.log(`[Countries] Found ${countries.length} countries`);
  return countries;
}

// Search Wikipedia by country
async function searchWikiByCountry(country) {
  if (!country) return [];

  try {
    const searchUrl =
      `https://en.wikipedia.org/w/api.php?action=query` +
      `&list=search&srsearch=${encodeURIComponent(country.keywords)}` +
      `&format=json&origin=*&srlimit=10`;

    const res = await fetch(searchUrl);
    const data = await res.json();

    if (!data.query || !data.query.search) {
      console.warn(`[Wiki] No search results for ${country.name}`);
      return [];
    }

    const titles = data.query.search.map((r) => r.title);

    // Fetch summaries for each title
    const summaries = [];
    for (const title of titles) {
      try {
        const ghost = await fetchWikiGhost(title);
        if (ghost) {
          // Override region with country-specific data
          ghost.origin = country.name;
          summaries.push(ghost);
        }
      } catch (err) {
        console.warn(`[Wiki] Failed to fetch ${title}`);
      }
      // Rate limiting
      await new Promise((resolve) => setTimeout(resolve, 200));
    }

    console.log(`[Wiki] Found ${summaries.length} ghosts for ${country.name}`);
    return summaries;
  } catch (err) {
    console.warn(`[Wiki] Country search failed for ${country.name}`, err);
    return [];
  }
}

// Fetch wiki ghost (import from wikipedia.js or define here)
async function fetchWikiGhost(pageTitle) {
  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${pageTitle}`;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Wiki 404: ${pageTitle}`);
    const data = await res.json();

    // Normalize the data
    return {
      id: `wiki-${data.pageid}`,
      source: "wikipedia",
      name: data.title,
      alias: null,
      origin: "Unknown",
      region: "unknown",
      type: "Ghost",
      dangerLevel: 2,
      description: data.extract?.slice(0, 200) + "..." || "No description available.",
      fullStory: data.extract || "",
      imageSlug: pageTitle.toLowerCase().replace(/_/g, "-"),
      imageUrl: data.thumbnail?.source || null,
      imageCredit: "Wikimedia Commons",
      wikiUrl: data.content_urls?.desktop?.page || null,
      views: Math.floor(Math.random() * 50000) + 1000,
      featured: false,
      firstSeen: "Unknown",
      tags: ["wikipedia", "country-search"],
      source_label: "📖 Wikipedia"
    };
  } catch (err) {
    console.warn(`[Wiki] Failed to fetch: ${pageTitle}`, err);
    return null;
  }
}

// Export functions
window.GhostCountries = {
  REGION_COUNTRIES,
  getCountriesForRegion,
  searchWikiByCountry,
  fetchWikiGhost
};

console.log("[Countries] Module loaded successfully");
console.log("[Countries] Available regions:", Object.keys(REGION_COUNTRIES));