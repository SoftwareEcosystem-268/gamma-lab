// ═══════════════════════════════════════════════════════════════
// GHOST WORLD — Search & Filter Module
// Fuzzy search with Fuse.js, region/type/danger filtering
// ═══════════════════════════════════════════════════════════════

// Global state
let allGhosts = [];
let filteredGhosts = [];
let fuse = null;

// Export fuse instance for external use
window.GhostSearch = {
  initializeSearch,
  applyFilters,
  setFilter,
  setSearch,
  getFilteredGhosts,
  getAllGhosts,
  getGhostsByRegion,
  getFeaturedGhosts,
  getFilterOptions,
  clearFilters,
  getFilterState,
  get fuse() { return fuse; },
  set fuse(value) { fuse = value; }
};

// Current filter state
const filters = {
  search: "",
  region: "all",
  danger: "all",
  type: "all",
  source: "all"
};

// Initialize Fuse.js search instance
function initializeSearch(ghosts) {
  allGhosts = ghosts;
  filteredGhosts = ghosts;

  fuse = new Fuse(ghosts, {
    keys: [
      { name: "name", weight: 3 },
      { name: "description", weight: 2 },
      { name: "origin", weight: 1.5 },
      { name: "tags", weight: 1 },
      { name: "fullStory", weight: 1 }
    ],
    threshold: 0.4,
    includeScore: true
  });
}

// Apply all filters and search
function applyFilters() {
  let results = allGhosts;

  // Apply fuzzy search if query exists
  if (filters.search) {
    const searchResults = fuse.search(filters.search);
    results = searchResults.map((r) => r.item);
  }

  // Apply region filter
  if (filters.region !== "all") {
    results = results.filter((g) => g.region === filters.region);
  }

  // Apply danger level filter
  if (filters.danger !== "all") {
    const dangerLevel = parseInt(filters.danger);
    results = results.filter((g) => g.dangerLevel === dangerLevel);
  }

  // Apply type filter
  if (filters.type !== "all") {
    results = results.filter((g) => g.type === filters.type);
  }

  // Apply source filter
  if (filters.source !== "all") {
    results = results.filter((g) => g.source === filters.source);
  }

  filteredGhosts = results;
  return results;
}

// Update filter and reapply
function setFilter(key, value) {
  filters[key] = value;
  return applyFilters();
}

// Set search query
function setSearch(query) {
  filters.search = query;
  return applyFilters();
}

// Get current filtered results
function getFilteredGhosts() {
  return filteredGhosts;
}

// Get all ghosts
function getAllGhosts() {
  return allGhosts;
}

// Get ghosts by region
function getGhostsByRegion(region) {
  if (region === "all") return allGhosts;
  return allGhosts.filter((g) => g.region === region);
}

// Get featured ghosts
function getFeaturedGhosts() {
  return allGhosts.filter((g) => g.featured);
}

// Get unique values for filter options
function getFilterOptions() {
  const types = new Set();
  const regions = new Set();

  allGhosts.forEach((g) => {
    types.add(g.type);
    regions.add(g.region);
  });

  return {
    types: Array.from(types).sort(),
    regions: Array.from(regions).sort()
  };
}

// Clear all filters
function clearFilters() {
  filters.search = "";
  filters.region = "all";
  filters.danger = "all";
  filters.type = "all";
  filters.source = "all";
  filteredGhosts = allGhosts;
  return allGhosts;
}

// Get current filter state
function getFilterState() {
  return { ...filters };
}
