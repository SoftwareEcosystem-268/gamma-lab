// ═══════════════════════════════════════════════════════════════
// GHOST WORLD — UI Rendering Module
// Renders ghost cards, handles loading states, updates API status
// ═══════════════════════════════════════════════════════════════

// Format view count
function formatViews(views) {
  if (views >= 1000000) return (views / 1000000).toFixed(1) + "M";
  if (views >= 1000) return (views / 1000).toFixed(1) + "K";
  return views.toString();
}

// Format region for display
function formatRegion(region) {
  return region
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

// Get danger level emoji
function getDangerEmoji(level) {
  return "⚠".repeat(level);
}

// Get image source for ghost
function getImageSrc(ghost) {
  if (ghost.imageUrl) return ghost.imageUrl;
  return `assets/images/${ghost.imageSlug}.jpg`;
}

// Create ghost card HTML
function createGhostCard(ghost) {
  const imageSrc = getImageSrc(ghost);
  const regionDisplay = formatRegion(ghost.region);
  const viewsDisplay = formatViews(ghost.views);
  const dangerEmoji = getDangerEmoji(ghost.dangerLevel);

  const sourceBadgeClass = ghost.source === "wikipedia" ? "source-wiki"
    : ghost.source === "reddit" && ghost.tags && ghost.tags.includes("scarystories") ? "source-scarystories"
    : ghost.source === "reddit" ? "source-reddit"
    : "source-local";

  return `
    <div class="ghost-card danger-${ghost.dangerLevel}" data-id="${ghost.id}">
      <div class="ghost-img-wrapper">
        <img
          src="${imageSrc}"
          alt="${ghost.name}"
          class="ghost-img"
          onerror="this.style.display='none'; this.nextElementSibling.style.display='flex'"
          loading="lazy"
        />
        <div class="ghost-img-placeholder" style="display: none;">
          <pre class="card-placeholder-ascii">
    ╔═══════════════╗
    ║  NO IMAGE     ║
    ║  AVAILABLE    ║
    ╚═══════════════╝
          </pre>
        </div>
      </div>
      <div class="card-name-band">
        ${ghost.name.toUpperCase()}
      </div>
      <div class="card-content">
        <div class="card-metadata">
          <span class="metadata-item">
            <span class="metadata-icon">📍</span>
            <span class="metadata-text">${ghost.origin || regionDisplay}</span>
          </span>
          <span class="metadata-item">
            <span class="metadata-icon">👁</span>
            <span class="metadata-text">${viewsDisplay} views</span>
          </span>
        </div>
        <div class="card-badges">
          <span class="badge badge-type">${ghost.type}</span>
          <span class="badge badge-region">${regionDisplay}</span>
          <span class="badge badge-danger">${dangerEmoji}</span>
        </div>
        <p class="card-description">
          ${ghost.description}
        </p>
        <span class="source-badge ${sourceBadgeClass}">${ghost.source_label}</span>
        <div class="card-action">
          <button class="btn btn-primary btn-full" data-action="open-modal" data-id="${ghost.id}">
            READ FULL STORY →
          </button>
        </div>
      </div>
    </div>
  `;
}

// Render ghost cards to grid
function renderGhostCards(ghosts) {
  const grid = document.getElementById("ghost-grid");

  if (!ghosts || ghosts.length === 0) {
    grid.innerHTML = `
      <div class="no-results" style="grid-column: 1 / -1;">
        <div class="no-results-icon">👻</div>
        <h3 class="no-results-title">NO GHOSTS FOUND</h3>
        <p class="no-results-text">Try adjusting your search or filters</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = ghosts.map(createGhostCard).join("");

  // Update count
  const countEl = document.getElementById("total-count");
  if (countEl) {
    countEl.textContent = `${ghosts.length} entities`;
  }
}

// Show skeleton loading state
function showLoadingState() {
  const grid = document.getElementById("ghost-grid");
  grid.innerHTML = `
    <div class="ghost-card skeleton">
      <div class="skeleton-img"></div>
      <div class="skeleton-line wide"></div>
      <div class="skeleton-line medium"></div>
      <div class="skeleton-line short"></div>
    </div>
    <div class="ghost-card skeleton">
      <div class="skeleton-img"></div>
      <div class="skeleton-line wide"></div>
      <div class="skeleton-line medium"></div>
      <div class="skeleton-line short"></div>
    </div>
    <div class="ghost-card skeleton">
      <div class="skeleton-img"></div>
      <div class="skeleton-line wide"></div>
      <div class="skeleton-line medium"></div>
      <div class="skeleton-line short"></div>
    </div>
    <div class="ghost-card skeleton">
      <div class="skeleton-img"></div>
      <div class="skeleton-line wide"></div>
      <div class="skeleton-line medium"></div>
      <div class="skeleton-line short"></div>
    </div>
    <div class="ghost-card skeleton">
      <div class="skeleton-img"></div>
      <div class="skeleton-line wide"></div>
      <div class="skeleton-line medium"></div>
      <div class="skeleton-line short"></div>
    </div>
    <div class="ghost-card skeleton">
      <div class="skeleton-img"></div>
      <div class="skeleton-line wide"></div>
      <div class="skeleton-line medium"></div>
      <div class="skeleton-line short"></div>
    </div>
  `;
}

// Hide loading state (called after data loads)
function hideLoadingState() {
  // Skeleton cards will be replaced by renderGhostCards
}

// Update API status bar
function updateApiStatus(wikiOk, redditOk, localOk) {
  const apiStatus = document.getElementById("api-status");
  if (!apiStatus) return;

  const wikiClass = wikiOk ? "status-ok" : "status-fail";
  const redditClass = redditOk ? "status-ok" : "status-fail";
  const localClass = localOk ? "status-ok" : "status-fail";

  apiStatus.innerHTML = `
    <span class="${wikiClass}">${wikiOk ? "✓" : "✗"} Wikipedia</span>
    <span class="${redditClass}">${redditOk ? "✓" : "✗"} Reddit</span>
    <span class="${localClass}">${localOk ? "✓" : "✗"} Local Archive</span>
    <span class="status-count" id="total-count">Loading...</span>
  `;
}

// Update visitor count with animation
function updateVisitorCount() {
  const visitorEl = document.getElementById("visitor-count");
  if (!visitorEl) return;

  const baseCount = 847293;
  const randomAdd = Math.floor(Math.random() * 1000);
  const total = baseCount + randomAdd;

  visitorEl.textContent = total.toLocaleString();
}

// Update online count
function updateOnlineCount() {
  const onlineEl = document.getElementById("online-count");
  if (!onlineEl) return;

  const baseCount = 800;
  const randomAdd = Math.floor(Math.random() * 100);
  onlineEl.textContent = baseCount + randomAdd;
}

// Start ticker animation
function startTicker() {
  const tickerEl = document.getElementById("ticker");
  if (!tickerEl) return;

  const ghosts = [
    "Krasue", "Pontianak", "Wendigo", "Kuchisake-onna",
    "Banshee", "Jiangshi", "Aswang", "Strigoi",
    "La Llorona", "Bunyip", "Tokoloshe", "Dybbuk"
  ];

  let index = 0;
  const updateTicker = () => {
    tickerEl.textContent = `TICKER: ${ghosts[index]} · ${ghosts[(index + 1) % ghosts.length]} · ${ghosts[(index + 2) % ghosts.length]} ...`;
    index = (index + 1) % ghosts.length;
  };

  updateTicker();
  setInterval(updateTicker, 3000);
}

// Export functions
window.GhostUI = {
  renderGhostCards,
  showLoadingState,
  hideLoadingState,
  updateApiStatus,
  updateVisitorCount,
  updateOnlineCount,
  startTicker,
  createGhostCard,
  formatViews,
  formatRegion,
  getDangerEmoji,
  getImageSrc
};