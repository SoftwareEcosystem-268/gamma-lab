// ═══════════════════════════════════════════════════════════════
// GHOST WORLD — Main Application Entry Point
// Initializes the app, loads data, sets up event listeners
// ═══════════════════════════════════════════════════════════════

// Global app state
let appState = {
  ghosts: [],
  countryGhosts: [], // Store country-specific Wikipedia results
  filters: {
    search: "",
    region: "all",
    country: null, // Selected country object
    danger: "all",
    type: "all",
    source: "all"
  },
  apiStatus: {
    wikipedia: false,
    reddit: false,
    local: false
  }
};

// Deduplicate ghosts by name
function deduplicateByName(ghosts) {
  const seen = new Set();
  return ghosts.filter((g) => {
    const key = g.name.toLowerCase().trim();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

// Load all data sources with timeout and fallback
async function loadAllData() {
  console.log("[App] Loading data...");

  let wikiGhosts = [];
  let redditStories = [];
  let localGhosts = [];

  // Load local data FIRST (from window.LOCAL_GHOSTS loaded by ghosts.js)
  console.log("[App] Loading local data...");

  if (window.LOCAL_GHOSTS && Array.isArray(window.LOCAL_GHOSTS)) {
    localGhosts = window.LOCAL_GHOSTS;
    appState.apiStatus.local = localGhosts.length > 0;
    console.log(`[App] ✓ Loaded ${localGhosts.length} local ghosts`);
    updateLoadingStatus(`Loaded ${localGhosts.length} ghosts from local archive`);
  } else {
    console.error("[App] ✗ Local data not available!");
    appState.apiStatus.local = false;
  }

  // If no local data, we can't continue
  if (localGhosts.length === 0) {
    console.error("[App] CRITICAL: No local data available!");
    showErrorState("Failed to load ghost data. Please refresh.");
    return [];
  }

  // Use seed data from Wikipedia module - optimized loading
  console.log("[App] Loading Wikipedia seed data...");
  try {
    updateLoadingStatus("Fetching Wikipedia articles...");

    // Get the seed titles directly
    const { WIKI_GHOST_SEEDS } = await getWikiSeeds();
    const seedTitles = Object.values(WIKI_GHOST_SEEDS).flat();

    console.log(`[App] Fetching ${seedTitles.length} Wikipedia titles`);

    // Fetch with shorter timeout and no storage caching
    wikiGhosts = await fetchWikiGhostsFromSeeds(seedTitles);

    appState.apiStatus.wikipedia = wikiGhosts.length > 0;
    console.log(`[App] ✓ Loaded ${wikiGhosts.length} Wikipedia ghosts`);
    if (wikiGhosts.length > 0) {
      updateLoadingStatus(`Added ${wikiGhosts.length} Wikipedia ghosts`);
    }
  } catch (err) {
    console.warn("[App] ✗ Wikipedia fetch failed:", err);
    appState.apiStatus.wikipedia = false;
    updateLoadingStatus("Wikipedia unavailable (using local data)");
  }

  // Try Reddit with timeout
  console.log("[App] Loading Reddit data...");
  try {
    updateLoadingStatus("Fetching Reddit stories...");
    redditStories = await fetchWithTimeout(
      window.getCachedRedditStories(),
      8000
    );
    appState.apiStatus.reddit = redditStories.length > 0;
    console.log(`[App] ✓ Loaded ${redditStories.length} Reddit stories`);
    if (redditStories.length > 0) {
      updateLoadingStatus(`Added ${redditStories.length} Reddit stories`);
    }
  } catch (err) {
    console.warn("[App] ✗ Reddit fetch failed:", err);
    appState.apiStatus.reddit = false;
    updateLoadingStatus("Reddit unavailable (using local data)");
  }

  // Merge all data sources, with local as baseline
  let allGhosts = [...localGhosts, ...wikiGhosts, ...redditStories];
  allGhosts = deduplicateByName(allGhosts);

  console.log(`[App] ✓ Total unique ghosts: ${allGhosts.length}`);

  // Update API status display
  window.GhostUI.updateApiStatus(
    appState.apiStatus.wikipedia,
    appState.apiStatus.reddit,
    appState.apiStatus.local
  );

  // Initialize search with all ghosts
  window.GhostSearch.initializeSearch(allGhosts);

  // Store in app state
  appState.ghosts = allGhosts;

  // Apply initial filters and render
  applyFiltersAndRender();

  console.log("=== DATA LOADING COMPLETE ===");
  return allGhosts;
}

// Update loading status message
function updateLoadingStatus(message) {
  const statusEl = document.getElementById("loading-status");
  if (statusEl) {
    statusEl.textContent = message;
  }
  console.log(`[Status] ${message}`);
}

// Fetch Wikipedia ghosts from seed titles with batching
async function fetchWikiGhostsFromSeeds(titles) {
  const results = [];
  const batchSize = 3; // Reduced to avoid overwhelming the API

  for (let i = 0; i < titles.length; i += batchSize) {
    const batch = titles.slice(i, i + batchSize);

    for (const title of batch) {
      try {
        const ghost = await fetchWikiGhostByTitle(title);
        if (ghost) {
          results.push(ghost);
        }
      } catch (err) {
        // Skip failed individual fetches
        console.warn(`[App] Skipped: ${title}`);
      }
    }

    // Delay between batches to be polite to the API
    await sleep(300);
  }

  console.log(`[App] Wikipedia fetch: ${results.length}/${titles.length} succeeded`);
  return results;
}

// Fetch single Wikipedia ghost by title
async function fetchWikiGhostByTitle(pageTitle) {
  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${pageTitle}`;

  try {
    const res = await fetch(url);
    if (!res.ok) return null;

    const data = await res.json();

    return {
      id: `wiki-${data.pageid}`,
      source: "wikipedia",
      name: data.title,
      alias: null,
      origin: extractOriginFromExtract(data.extract) || "Unknown",
      region: "unknown",
      type: inferTypeFromExtract(data.extract),
      dangerLevel: inferDangerLevelFromExtract(data.extract),
      description: data.extract?.slice(0, 200) + "..." || "No description available.",
      fullStory: data.extract || "",
      imageSlug: pageTitle.toLowerCase().replace(/_/g, "-"),
      imageUrl: data.thumbnail?.source || null,
      imageCredit: "Wikimedia Commons",
      wikiUrl: data.content_urls?.desktop?.page || null,
      views: Math.floor(Math.random() * 50000) + 1000,
      featured: false,
      firstSeen: "Unknown",
      tags: ["wikipedia"],
      source_label: "📖 Wikipedia"
    };
  } catch (err) {
    return null;
  }
}

// Get Wikipedia seeds
async function getWikiSeeds() {
  // Import from Wikipedia module
  if (window.WIKI_GHOST_SEEDS) {
    return { WIKI_GHOST_SEEDS: window.WIKI_GHOST_SEEDS };
  }
  // Fallback empty seeds
  return { WIKI_GHOST_SEEDS: {} };
}

// Fetch with timeout utility
async function fetchWithTimeout(promise, timeout) {
  const timeoutPromise = new Promise((_, reject) => {
    setTimeout(() => reject(new Error(`Timeout after ${timeout}ms`)), timeout);
  });

  return Promise.race([promise, timeoutPromise]);
}

// Show error state
function showErrorState(message) {
  const grid = document.getElementById("ghost-grid");
  if (grid) {
    grid.innerHTML = `
      <div class="no-results" style="grid-column: 1 / -1;">
        <div class="no-results-icon">⚠</div>
        <h3 class="no-results-title">LOADING FAILED</h3>
        <p class="no-results-text">${message}</p>
      </div>
    `;
  }
}

// Apply current filters and render
function applyFiltersAndRender() {
  let ghostsToRender;

  // If a country is selected, use country-specific Wikipedia results
  if (appState.filters.country && appState.countryGhosts.length > 0) {
    // Combine country-specific Wikipedia ghosts with local data that matches the country
    const countryName = appState.filters.country.name;
    const localGhostsForCountry = appState.ghosts.filter((g) =>
      g.source === "local" && g.origin === countryName
    );

    ghostsToRender = [...appState.countryGhosts, ...localGhostsForCountry];
    ghostsToRender = deduplicateByName(ghostsToRender);

    // Apply other filters (danger, type, source) to country results
    const filtered = applyBasicFilters(ghostsToRender);
    window.GhostUI.renderGhostCards(filtered);
  } else {
    // No country selected - use all ghosts and apply all filters
    const filtered = window.GhostSearch.applyFilters();
    window.GhostUI.renderGhostCards(filtered);
  }
}

// Apply basic filters (excluding region and search) to a ghost array
function applyBasicFilters(ghosts) {
  let results = ghosts;

  // Apply danger level filter
  if (appState.filters.danger !== "all") {
    const dangerLevel = parseInt(appState.filters.danger);
    results = results.filter((g) => g.dangerLevel === dangerLevel);
  }

  // Apply type filter
  if (appState.filters.type !== "all") {
    results = results.filter((g) => g.type === appState.filters.type);
  }

  // Apply source filter
  if (appState.filters.source !== "all") {
    results = results.filter((g) => g.source === appState.filters.source);
  }

  // Apply search filter
  if (appState.filters.search) {
    const fuse = window.GhostSearch?.fuse;
    if (fuse) {
      const searchResults = fuse.search(appState.filters.search);
      const searchIds = new Set(searchResults.map((r) => r.item.id));
      results = results.filter((g) => searchIds.has(g.id));
    }
  }

  return results;
}

// Initialize search input listener
function initializeSearch() {
  const searchInput = document.getElementById("search-input");
  if (!searchInput) return;

  let debounceTimer;
  searchInput.addEventListener("input", (e) => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      const query = e.target.value;
      window.GhostSearch.setSearch(query);
      applyFiltersAndRender();
    }, 300);
  });
}

// Initialize region tabs
function initializeRegionTabs() {
  const tabs = document.querySelectorAll(".region-tab");
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const region = tab.dataset.region;

      // Update active state
      tabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");

      // Update country filter visibility and options
      updateCountryFilter(region);

      // Apply filter
      window.GhostSearch.setFilter("region", region);
      applyFiltersAndRender();
    });
  });
}

// Update country filter based on selected region
function updateCountryFilter(region) {
  const countryFilter = document.getElementById("country-filter");
  const countrySelect = document.getElementById("country-select");

  if (!countryFilter || !countrySelect) return;

  // Reset country selection
  appState.filters.country = null;
  appState.countryGhosts = [];

  if (region === "all") {
    // Hide country filter when "all" regions selected
    countryFilter.style.display = "none";
  } else {
    // Show country filter and populate with countries for this region
    countryFilter.style.display = "flex";
    populateCountrySelect(region);
  }
}

// Populate country select dropdown
function populateCountrySelect(region) {
  const countrySelect = document.getElementById("country-select");
  if (!countrySelect) {
    console.error("[App] Country select element not found!");
    return;
  }

  console.log(`[App] Populating countries for region: ${region}`);

  // Check if GhostCountries is available
  if (!window.GhostCountries) {
    console.error("[App] GhostCountries module not available!");
    countrySelect.innerHTML = '<option value="">Countries not available</option>';
    return;
  }

  // Clear existing options except the first one
  countrySelect.innerHTML = '<option value="">All Countries</option>';

  // Get countries for this region
  let countries;
  try {
    countries = window.GhostCountries.getCountriesForRegion(region);
  } catch (err) {
    console.error("[App] Error getting countries:", err);
    countries = [];
  }

  console.log(`[App] Found ${countries.length} countries for ${region}`);
  console.log(`[App] Countries:`, countries.map(c => c.name));

  // Add country options
  if (countries.length === 0) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = "No countries available";
    option.disabled = true;
    countrySelect.appendChild(option);
  } else {
    countries.forEach((country) => {
      const option = document.createElement("option");
      option.value = country.code;
      option.textContent = country.name;
      option.dataset.country = JSON.stringify(country);
      countrySelect.appendChild(option);
    });
  }

  // Also search Wikipedia for this region to get more ghosts
  searchWikipediaForRegion(region);
}

// Initialize country filter
function initializeCountryFilter() {
  const countrySelect = document.getElementById("country-select");
  if (!countrySelect) return;

  countrySelect.addEventListener("change", async (e) => {
    const selectedOption = e.target.selectedOptions[0];
    const countryData = selectedOption?.dataset.country;

    if (countryData) {
      // Country selected - search Wikipedia for this country
      const country = JSON.parse(countryData);
      await searchByCountry(country);
    } else {
      // "All Countries" selected - clear country filter
      appState.filters.country = null;
      appState.countryGhosts = [];
      applyFiltersAndRender();
    }
  });
}

// Search Wikipedia by country - PROGRESSIVE RENDERING
async function searchByCountry(country) {
  console.log(`[App] Searching Wikipedia for ${country.name} (progressive mode)...`);

  // Show loading indicator
  const loadingEl = document.getElementById("country-loading");
  if (loadingEl) loadingEl.style.display = "flex";

  // Initialize country state
  appState.filters.country = country;
  appState.countryGhosts = [];

  // Show initial skeleton state
  const grid = document.getElementById("ghost-grid");
  grid.innerHTML = ''; // Clear existing

  // Show a loading message first
  grid.innerHTML = `
    <div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: var(--accent-green);">
      <div style="font-size: 32px; margin-bottom: 10px;">🔍</div>
      <h3 style="font-family: var(--font-title); font-size: 18px;">Searching Wikipedia for ${country.name}...</h3>
      <p style="font-family: var(--font-body); font-size: 11px; color: var(--text-muted);">
        Loading ghosts progressively as they're found
      </p>
      <div id="progress-count" style="margin-top: 10px; font-size: 12px;">
        0 ghosts found so far...
      </div>
    </div>
  `;

  let ghostsFound = 0;
  const progressEl = document.getElementById("progress-count");

  try {
    // Search Wikipedia for this country - multiple search terms
    const searchTerms = [
      country.keywords,
      `${country.name} folklore`,
      `${country.name} mythology`
    ];

    for (const searchTerm of searchTerms) {
      console.log(`[App] Searching: "${searchTerm}"`);

      try {
        // Fetch Wikipedia search results
        const searchUrl =
          `https://en.wikipedia.org/w/api.php?action=query` +
          `&list=search&srsearch=${encodeURIComponent(searchTerm)}` +
          `&format=json&origin=*&srlimit=8`;

        const res = await fetch(searchUrl);
        const data = await res.json();

        if (data.query && data.query.search) {
          const titles = data.query.search.map((r) => r.title);

          // Process each title individually and render immediately
          for (const title of titles) {
            try {
              const ghost = await fetchWikiGhostByTitle(title);
              if (ghost) {
                // Set the origin to the country name
                ghost.origin = country.name;

                // Add to country ghosts and deduplicate
                if (!appState.countryGhosts.find((g) => g.id === ghost.id)) {
                  appState.countryGhosts.push(ghost);
                  ghostsFound++;

                  // IMMEDIATE RENDER - append ghost to grid
                  appendGhostCard(ghost);
                  updateProgress(ghostsFound);
                }
              }
            } catch (err) {
              console.warn(`[App] Skipped: ${title}`);
            }

            // Small delay between individual fetches
            await sleep(200);
          }
        }
      } catch (err) {
        console.warn(`[App] Search failed for "${searchTerm}":`, err);
      }

      // Small delay between search terms
      await sleep(300);
    }

    console.log(`[App] ✓ Complete! Found ${appState.countryGhosts.length} ghosts for ${country.name}`);

    // Update final state
    applyFiltersAndRender();

  } catch (err) {
    console.error(`[App] Country search failed:`, err);
    showErrorState(`Failed to load ${country.name} ghosts. Please try again.`);
  } finally {
    // Hide loading indicator
    if (loadingEl) loadingEl.style.display = "none";
  }
}

// Append a single ghost card to the grid (progressive rendering)
function appendGhostCard(ghost) {
  const grid = document.getElementById("ghost-grid");

  // Remove the loading message if this is the first ghost
  const loadingMsg = grid.querySelector('[style*="grid-column: 1 / - 1"]');
  if (loadingMsg) {
    loadingMsg.remove();
  }

  // Create the card HTML
  const cardHTML = window.GhostUI.createGhostCard(ghost);

  // Convert to DOM element and append
  const tempDiv = document.createElement("div");
  tempDiv.innerHTML = cardHTML;
  const card = tempDiv.firstElementChild;

  if (card) {
    // Add animation class
    card.style.animation = "fadeInSlide 0.3s ease-out";
    grid.appendChild(card);
  }
}

// Update progress count during progressive loading
function updateProgress(count) {
  const progressEl = document.getElementById("progress-count");
  if (progressEl) {
    progressEl.textContent = `${count} ghosts found so far...`;
  }
}

// Search Wikipedia for region (adds more ghosts when region is selected)
async function searchWikipediaForRegion(region) {
  console.log(`[App] Searching Wikipedia for region: ${region}`);

  const regionSearchTerms = {
    "east-asia": [
      "Japanese ghost yokai",
      "Korean ghost folklore",
      "Chinese ghost legend",
      "Asian mythology spirits",
      "East Asian supernatural"
    ],
    "southeast-asia": [
      "Southeast Asian ghost",
      "Thai ghost phi",
      "Philippine folklore aswang",
      "Indonesian mythology pontianak",
      "Malaysian ghost legends"
    ],
    "south-asia": [
      "Indian ghost spirits",
      "Hindu mythology supernatural",
      "Pakistani folklore jinn",
      "South Asian legends",
      "Bengali folklore"
    ],
    "europe-west": [
      "European ghost legends",
      "Celtic mythology spirits",
      "Norse folklore supernatural",
      "British ghost stories",
      "Western European mythology"
    ],
    "europe-east": [
      "Slavic mythology spirits",
      "Eastern European folklore",
      "Romanian vampire strigoi",
      "Russian legends supernatural",
      "Balkan mythology"
    ],
    "north-america": [
      "Native American spirits",
      "American urban legends",
      "Canadian folklore supernatural",
      "North American myths",
      "US ghost stories"
    ],
    "latin-america": [
      "Latin American folklore",
      "Mexican legends chupacabra",
      "South American mythology",
      "Hispanic supernatural",
      "Brazilian folklore"
    ],
    "africa": [
      "African folklore spirits",
      "African mythology supernatural",
      "West African legends",
      "East African myths",
      "Traditional African spirits"
    ],
    "middle-east": [
      "Middle Eastern jinn",
      "Arabian folklore supernatural",
      "Islamic mythology spirits",
      "Persian mythology",
      "Levantine legends"
    ],
    "oceania": [
      "Australian Aboriginal spirits",
      "Maori mythology supernatural",
      "Pacific Island legends",
      "Oceanian folklore",
      "New Zealand myths"
    ]
  };

  const searchTerms = regionSearchTerms[region] || [`${region} ghost legend`];

  try {
    for (const searchTerm of searchTerms) {
      const ghosts = await searchWikipediaByKeyword(searchTerm, 10);
      if (ghosts.length > 0) {
        // Add to main ghost collection
        appState.ghosts = [...appState.ghosts, ...ghosts];
        appState.ghosts = deduplicateByName(appState.ghosts);

        // Re-initialize search with updated data
        window.GhostSearch.initializeSearch(appState.ghosts);
      }
      await sleep(200);
    }

    console.log(`[App] Added Wikipedia ghosts for ${region}`);
  } catch (err) {
    console.warn(`[App] Region search failed:`, err);
  }
}

// Search Wikipedia by keyword
async function searchWikipediaByKeyword(keyword, limit = 10) {
  try {
    const searchUrl =
      `https://en.wikipedia.org/w/api.php?action=query` +
      `&list=search&srsearch=${encodeURIComponent(keyword)}` +
      `&format=json&origin=*&srlimit=${limit}`;

    const res = await fetch(searchUrl);
    const data = await res.json();

    if (!data.query || !data.query.search) {
      return [];
    }

    const titles = data.query.search.map((r) => r.title);
    const ghosts = [];

    for (const title of titles) {
      try {
        const ghost = await fetchWikiGhostFromSearch(title);
        if (ghost) {
          ghosts.push(ghost);
        }
      } catch (err) {
        // Skip failed fetches
      }
      await sleep(150);
    }

    return ghosts;
  } catch (err) {
    console.warn(`[App] Wikipedia search failed for: ${keyword}`, err);
    return [];
  }
}

// Fetch Wikipedia ghost for search results
async function fetchWikiGhostFromSearch(pageTitle) {
  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${pageTitle}`;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();

    return {
      id: `wiki-${data.pageid}`,
      source: "wikipedia",
      name: data.title,
      alias: null,
      origin: extractOriginFromExtract(data.extract) || "Unknown",
      region: "unknown",
      type: inferTypeFromExtract(data.extract),
      dangerLevel: inferDangerLevelFromExtract(data.extract),
      description: data.extract?.slice(0, 200) + "..." || "No description available.",
      fullStory: data.extract || "",
      imageSlug: pageTitle.toLowerCase().replace(/_/g, "-"),
      imageUrl: data.thumbnail?.source || null,
      imageCredit: "Wikimedia Commons",
      wikiUrl: data.content_urls?.desktop?.page || null,
      views: Math.floor(Math.random() * 50000) + 1000,
      featured: false,
      firstSeen: "Unknown",
      tags: ["wikipedia", "region-search"],
      source_label: "📖 Wikipedia"
    };
  } catch (err) {
    return null;
  }
}

// Helper functions for ghost classification
function inferTypeFromExtract(text = "") {
  const t = text.toLowerCase();
  if (t.includes("demon") || t.includes("demonic")) return "Demon";
  if (t.includes("spirit")) return "Spirit";
  if (t.includes("cryptid") || t.includes("creature")) return "Cryptid";
  if (t.includes("urban legend")) return "Urban Legend";
  if (t.includes("folklore")) return "Folklore Entity";
  if (t.includes("poltergeist")) return "Poltergeist";
  if (t.includes("vampire") || t.includes("werewolf")) return "Undead";
  return "Ghost";
}

function inferDangerLevelFromExtract(text = "") {
  const t = text.toLowerCase();
  if (t.includes("kill") || t.includes("death") || t.includes("murder") || t.includes("blood"))
    return 4;
  if (t.includes("attack") || t.includes("harm") || t.includes("curse") || t.includes("evil"))
    return 3;
  if (t.includes("scare") || t.includes("frighten") || t.includes("haunt") || t.includes("creepy"))
    return 2;
  return 1;
}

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

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Helper functions for ghost classification
function inferTypeFromExtract(text = "") {
  if (!text) return "Ghost";
  const t = text.toLowerCase();
  if (t.includes("demon") || t.includes("demonic")) return "Demon";
  if (t.includes("spirit")) return "Spirit";
  if (t.includes("cryptid") || t.includes("creature")) return "Cryptid";
  if (t.includes("urban legend")) return "Urban Legend";
  if (t.includes("folklore")) return "Folklore Entity";
  if (t.includes("poltergeist")) return "Poltergeist";
  if (t.includes("vampire") || t.includes("werewolf")) return "Undead";
  return "Ghost";
}

function inferDangerLevelFromExtract(text = "") {
  if (!text) return 2;
  const t = text.toLowerCase();
  if (t.includes("kill") || t.includes("death") || t.includes("murder") || t.includes("blood"))
    return 4;
  if (t.includes("attack") || t.includes("harm") || t.includes("curse") || t.includes("evil"))
    return 3;
  if (t.includes("scare") || t.includes("frighten") || t.includes("haunt") || t.includes("creepy"))
    return 2;
  return 1;
}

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

// Initialize filter dropdowns
function initializeFilters() {
  // Danger filter
  const dangerFilter = document.getElementById("danger-filter");
  if (dangerFilter) {
    dangerFilter.addEventListener("change", (e) => {
      appState.filters.danger = e.target.value;
      window.GhostSearch.setFilter("danger", e.target.value);
      applyFiltersAndRender();
    });
  }

  // Type filter
  const typeFilter = document.getElementById("type-filter");
  if (typeFilter) {
    typeFilter.addEventListener("change", (e) => {
      appState.filters.type = e.target.value;
      window.GhostSearch.setFilter("type", e.target.value);
      applyFiltersAndRender();
    });
  }

  // Source filter
  const sourceFilter = document.getElementById("source-filter");
  if (sourceFilter) {
    sourceFilter.addEventListener("change", (e) => {
      appState.filters.source = e.target.value;
      window.GhostSearch.setFilter("source", e.target.value);
      applyFiltersAndRender();
    });
  }
}

// Initialize navigation
function initializeNavigation() {
  const navTabs = document.querySelectorAll(".nav-tab");
  navTabs.forEach((tab) => {
    tab.addEventListener("click", (e) => {
      e.preventDefault();

      navTabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");

      const href = tab.getAttribute("href");
      if (href === "#") {
        return;
      }

      console.log(`[App] Navigation to: ${href}`);
    });
  });
}

// Initialize live counters and ticker
function initializeLiveElements() {
  // Update visitor count
  window.GhostUI.updateVisitorCount();

  // Update online count
  window.GhostUI.updateOnlineCount();

  // Update online count periodically
  setInterval(() => {
    window.GhostUI.updateOnlineCount();
  }, 30000);

  // Start ticker
  window.GhostUI.startTicker();
}

// Initialize the application
async function initializeApp() {
  console.log("=== GHOST WORLD INITIALIZING ===");
  console.log("[App] Starting initialization...");

  // Clear old cached data to avoid quota issues
  try {
    sessionStorage.clear();
    console.log("[App] ✓ Cleared old cache data");
  } catch (err) {
    console.warn("[App] Could not clear cache:", err);
  }

  // Show loading message
  const grid = document.getElementById("ghost-grid");
  if (grid) {
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px; color: var(--accent-green);">
        <div style="font-size: 48px; margin-bottom: 20px;">👻</div>
        <h2 style="font-family: var(--font-title); font-size: 24px; margin-bottom: 10px;">LOADING ARCHIVE...</h2>
        <p style="font-family: var(--font-body); font-size: 12px; color: var(--text-muted);">
          Fetching ghost data from multiple sources
        </p>
        <div style="margin-top: 20px;">
          <span class="status-dot live" style="margin-right: 10px;"></span>
          <span id="loading-status">Connecting to archives...</span>
        </div>
      </div>
    `;
  }

  // Check if GhostCountries is loaded
  if (window.GhostCountries) {
    console.log("[App] ✓ GhostCountries module loaded");
    console.log("[App] Available regions:", Object.keys(window.GhostCountries.REGION_COUNTRIES || {}));
  } else {
    console.warn("[App] ✗ GhostCountries module not loaded!");
  }

  // Initialize modal
  window.GhostModal.initializeModal();

  // Load all data
  await loadAllData();

  // Initialize UI components
  initializeSearch();
  initializeRegionTabs();
  initializeCountryFilter();
  initializeFilters();
  initializeNavigation();
  initializeLiveElements();

  console.log("[App] Initialization complete!");
}

// Start the app when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeApp);
} else {
  initializeApp();
}