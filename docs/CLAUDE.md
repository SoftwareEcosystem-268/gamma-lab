# CLAUDE.md — Ghost World Project Guide

This file provides context for Claude Code to understand and work effectively with the Ghost World project.

## 📋 Project Overview

**Ghost World** is a static single-page website that aggregates supernatural entities from Wikipedia API, Reddit API (via local proxy), and local JSON data into a searchable, filterable interface.

### Key Characteristics
- **Zero build tools** — Pure HTML, CSS, Vanilla JavaScript
- **No frameworks** — No React, Vue, jQuery, or build steps
- **CDN dependencies only** — Fuse.js, Font Awesome, Google Fonts
- **Retro aesthetic** — Cartoon Network 2001-2005 + YouTube 2005-2008 inspired

### Architecture Pattern
```
Page Load
    ↓
Fetch from 3 sources in parallel:
├── Wikipedia API (ghost entities)
├── Reddit API via proxy (horror stories)
└── Local JSON fallback (20 ghosts)
    ↓
Merge → Deduplicate → Render to grid
```

## 📁 File Structure & Responsibilities

```
js/
├── main.js              # Core app logic, data loading, filter state
├── api/
│   ├── wikipedia.js     # Wikipedia REST API fetch + normalize
│   └── reddit.js        # Reddit JSON API fetch + normalize (via proxy)
├── search.js            # Fuse.js fuzzy search integration
├── ui.js                # Card rendering, loading states, API status bar
├── modal.js             # Story modal open/close/populate
└── countries.js         # Region→Country mapping + country search

css/
├── style.css            # Variables, global styles, layout, scrollbar
├── cards.css            # Ghost card, name band, image slot, skeleton
├── search.css           # Search bar, region tabs, filter panel
└── modal.css            # Modal, titlebar, close buttons

data/
├── ghosts.js            # Local fallback data (window.LOCAL_GHOSTS)
└── ghosts.json          # JSON reference (not used directly due to CORS)
```

## 🔧 Key Technical Patterns

### 1. No SessionStorage Caching (Quota Issue)
**Problem**: SessionStorage quota exceeded when caching 500+ ghosts
**Solution**: Caching is DISABLED in both `wikipedia.js` and `reddit.js`

```js
// ❌ DON'T do this:
sessionStorage.setItem(key, JSON.stringify(data));

// ✅ Instead, fetch fresh data each time:
return await loadWikipediaGhosts();
```

### 2. Progressive Rendering (Country Search)
When user selects a country, ghosts appear INSTANTLY as they're fetched:

```js
// In main.js - searchByCountry()
for (const title of titles) {
  const ghost = await fetchWikiGhostByTitle(title);
  if (ghost) {
    appendGhostCard(ghost);  // IMMEDIATE render
    updateProgress(count);
  }
}
```

### 3. Local Data Loading via Script Tag
**Problem**: `fetch('data/ghosts.json')` blocked by CORS when opening `file://`
**Solution**: Load as JavaScript via `<script>` tag:

```html
<!-- In index.html -->
<script src="data/ghosts.js"></script>
```

```js
// In ghosts.js
window.LOCAL_GHOSTS = [...];

// In main.js
const localGhosts = window.LOCAL_GHOSTS || [];
```

### 4. Reddit API via Local Proxy
**Problem**: Reddit blocks browser fetches (403/CORS)
**Solution**: Local proxy server at `http://localhost:3001`

```js
// In reddit.js
const url = `http://localhost:3001`;  // Local proxy
const res = await fetch(url);
```

To start proxy:
```bash
cd js/proxy
npm install
node server.js
```

### 5. Batch Fetching with Rate Limiting
Wikipedia API politeness pattern:

```js
// Batch size of 2-3 with 150-300ms delay
for (let i = 0; i < titles.length; i += 2) {
  const batch = titles.slice(i, i + 2);
  await Promise.allSettled(batch.map(fetch));
  await new Promise(r => setTimeout(r, 150));  // Be polite
}
```

### 6. Duplicate Sleep Function Error
**Problem**: Multiple files declared `const sleep = ...` causing "Identifier already declared"
**Solution**: Use inline promises instead:

```js
// ❌ DON'T declare sleep in multiple files
const sleep = (ms) => new Promise(...);

// ✅ Use inline
await new Promise(resolve => setTimeout(resolve, 200));
```

## 🎨 Design System References

### CSS Custom Properties (css/style.css)
```css
:root {
  --accent-green: #00cc44;
  --accent-red: #cc0000;
  --accent-yellow: #ffcc00;
  --accent-orange: #ff6600;
  --accent-blue: #0066cc;
  --accent-purple: #6600cc;
  --bg-page: #0a0a0a;
  --border-hard: #000000;
  --font-title: "Black Han Sans", sans-serif;
  --font-header: "Oswald", sans-serif;
  --font-body: "Share Tech Mono", monospace;
}
```

### Card Structure (css/cards.css)
- 3px solid black border (`--border-hard`)
- Hard offset shadow: `4px 4px 0px #000000`
- Name band colored by danger level
- YouTube-style metadata row
- 16:9 aspect ratio images

### Danger Level Colors
```css
--danger-1: #00cc44;  /* Harmless */
--danger-2: #ffcc00;  /* Eerie */
--danger-3: #ff6600;  /* Dangerous */
--danger-4: #cc0000;  /* Deadly */
```

## 📊 Data Model

### Ghost Object Structure
```js
{
  id: "wiki-12345",              // Unique identifier
  source: "wikipedia",           // wikipedia | reddit | local
  name: "Kuchisake-onna",        // Display name
  alias: "The Slit-Mouthed Woman", // Optional alternate name
  origin: "Japan",               // Country/region
  region: "east-asia",           // One of 10 regions
  type: "Ghost",                 // Ghost | Demon | Spirit | Cryptid | etc.
  dangerLevel: 4,                // 1-4
  description: "Short excerpt...", // 200 chars max
  fullStory: "Full text here...", // Complete story
  imageSlug: "kuchisake-onna",   // For local images
  imageUrl: "https://...",       // Wikipedia thumbnail URL
  imageCredit: "Wikimedia Commons",
  wikiUrl: "https://en.wikipedia.org/...",
  redditUrl: "https://reddit.com/...",
  views: 48291,                  // Fake cosmetic count
  featured: true,                // Show in hero?
  firstSeen: "Heian Period (~700 AD)",
  tags: ["east-asia", "japan", "ghost"],
  source_label: "📖 Wikipedia",   // Display badge
  author: "username",             // For Reddit posts
  upvotes: 1234                   // For Reddit posts
}
```

## 🚫 Common Pitfalls to Avoid

### DON'T:
1. ❌ Enable sessionStorage caching — causes quota exceeded
2. ❌ Declare `const sleep` in multiple files
3. ❌ Use `fetch('data/ghosts.json')` — blocked by CORS
4. ❌ Fetch Wikipedia batches larger than 3 — API rate limits
5. ❌ Use modern CSS (border-radius > 2px, backdrop-filter) — breaks retro theme
6. ❌ Add new npm dependencies — keep it vanilla

### DO:
1. ✅ Use `<script src="data/ghosts.js"></script>` for local data
2. ✅ Use inline `new Promise(r => setTimeout(r, 200))` for delays
3. ✅ Render ghosts immediately as they're fetched (progressive)
4. ✅ Use `window.GhostUI` functions for rendering
5. ✅ Follow retro design patterns (thick borders, hard shadows)
6. ✅ Test with both `file://` and Live Server

## 🔧 Common Tasks

### Adding a New Local Ghost
Edit `data/ghosts.js`:
```js
window.LOCAL_GHOSTS.push({
  id: "local-new-ghost",
  source: "local",
  name: "Ghost Name",
  // ... rest of object
});
```

### Adding Wikipedia Seeds
Edit `js/api/wikipedia.js`:
```js
const WIKI_GHOST_SEEDS = {
  "east-asia": [
    "New_Ghost_Name",  // Add here
    // ...
  ]
};
```

### Adding Country Search Keywords
Edit `js/countries.js`:
```js
const REGION_COUNTRIES = {
  "east-asia": [
    {
      name: "Thailand",
      keywords: ["Thai ghost legend", "Thai folklore spirit"]
    }
  ]
};
```

### Styling a New Component
1. Use existing CSS custom properties
2. Follow naming convention: `.component-name`, `.component-name-element`
3. Add thick borders and hard shadows for cards/panels
4. Use appropriate fonts from `--font-*` variables
5. Test in both light and dark (though app is dark-only)

### Adding a New Filter
1. Add filter state to `appState.filters` in `js/main.js`
2. Add UI control (select/checkbox) in `index.html`
3. Wire up event listener in filter setup
4. Apply filter in `applyFilters()` function

## 🧪 Testing

### Manual Testing Checklist
- [ ] Open `index.html` directly (file://) — local ghosts load
- [ ] Open via Live Server (localhost) — Wikipedia fetches work
- [ ] Start proxy server — Reddit stories load
- [ ] Test search — fuzzy search works
- [ ] Test region tabs — filters by region
- [ ] Test country dropdown — progressive rendering works
- [ ] Test modal — opens/closes correctly
- [ ] Test danger filter — shows correct ghosts
- [ ] Test source filter — Wikipedia/Reddit/Local badges

### Browser Console
Watch for these logs:
```
[Data] Local ghost data loaded: 20 ghosts
[Wiki] Fetching 53 Wikipedia titles (no caching)
[Wiki] Loaded 45 of 53 Wikipedia ghosts
[Reddit] Fetching from r/scarystories...
[Reddit] ✓ Local proxy fetch: 25 posts
[App] Total ghosts: 90
```

## 📝 Code Conventions

### JavaScript
- Use `async/await` for async operations
- Use `const` by default, `let` when needed
- Use template literals for strings
- Use arrow functions for callbacks
- Add console logs with prefixes: `[Wiki]`, `[Reddit]`, `[App]`

### CSS
- Use CSS custom properties for all colors/fonts
- Use BEM-like naming: `.block`, `.block-element`, `.block--modifier`
- Group related styles with comment headers
- Use shorthand properties where appropriate

### HTML
- Use semantic elements (`header`, `main`, `section`, `nav`)
- Add `data-*` attributes for JavaScript hooks
- Use double quotes for attributes
- Indent with 2 spaces

## 🎯 Project Goals

1. **500+ ghosts from Wikipedia** — Via country search (70+ countries)
2. **Retro aesthetic** — CN 2001-2005 + YouTube 2005-2008
3. **Zero build process** — Open `index.html` and it works
4. **Progressive rendering** — See results immediately
5. **Mobile responsive** — Works on all screen sizes

## 📚 Reference Documents

- `docs/PLAN.md` — Original project plan and requirements
- `docs/STYLE.md` — Complete design system reference
- `docs/REDDIT_JSON.md` — Reddit API response examples

---

**Last Updated**: 2026-05-13
**Version**: 1.0
**Status**: Active Development