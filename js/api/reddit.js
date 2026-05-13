// ═══════════════════════════════════════════════════════════════
// GHOST WORLD — Reddit API Module
// Fetches horror stories from r/scarystories
// ═══════════════════════════════════════════════════════════════

// Fetch posts from a subreddit using multiple proxy fallbacks
async function fetchRedditPosts() {
  const url = `http://localhost:3001`;

  try {
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      const posts = data.data.children
        .map((post) => normalizeRedditPost(post.data, "scarystories"))
        .filter(Boolean);

      console.log(`[Reddit] ✓ Local proxy fetch: ${posts.length} posts`);
      return posts;
    }
  } catch (err) {
    console.warn(`[Reddit] Local proxy failed:`, err.message);
    return [];
  }

  return [];
}

// Normalize Reddit post to Ghost object
function normalizeRedditPost(post, subreddit) {
  if (!post.selftext || post.selftext.length < 100) return null;
  if (post.selftext === "[removed]" || post.selftext === "[deleted]")
    return null;

  const fullText = post.title + " " + post.selftext;

  return {
    id: `reddit-${post.id}`,
    source: "reddit",
    name: post.title.slice(0, 60),
    alias: null,
    origin: extractLocationFromText(fullText),
    region: inferRegionFromText(fullText),
    type: subreddit === "scarystories" ? "True Horror" : "Ghost Story",
    dangerLevel: inferDangerLevel(post.selftext),
    description: post.selftext.slice(0, 220).replace(/\n/g, " ") + "...",
    fullStory: post.selftext,
    imageSlug: null,
    imageUrl:
      post.thumbnail && post.thumbnail !== "self" && post.thumbnail !== "default" && post.thumbnail !== "nsfw" && post.thumbnail !== ""
        ? post.thumbnail
        : null,
    imageCredit: `u/${post.author} on Reddit`,
    redditUrl: `https://reddit.com${post.permalink}`,
    views: post.score * 10,
    featured: post.score > 100,
    firstSeen: new Date((post.created_utc || post.created || 0) * 1000).toLocaleDateString(),
    tags: ["reddit", subreddit, "user-story", "horror"],
    source_label: subreddit === "scarystories" ? "😱 r/scarystories" : "👁 r/Paranormal",
    author: post.author,
    upvotes: post.score
  };
}

// Helper: Extract location from text
function extractLocationFromText(text) {
  const patterns = [
    /in ([A-Z][a-z]+(?:,\s[A-Z][a-z]+)?)/,
    /from ([A-Z][a-z]+)/,
    /([A-Z][a-z]+) ghost/i
  ];
  for (const p of patterns) {
    const match = text.match(p);
    if (match) return match[1];
  }
  return "Unknown";
}

// Helper: Infer region from text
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

// Helper: Infer danger level from text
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

// Load all Reddit stories from r/scarystories
async function loadRedditStories() {
  try {
    console.log("[Reddit] Fetching from r/scarystories...");
    const scarystories = await fetchRedditPosts();

    console.log(`[Reddit] ✓ Loaded ${scarystories.length} stories from r/scarystories`);
    if (scarystories.length > 0) {
      console.log("[Reddit] Sample story:", scarystories[0].name);
    }

    return scarystories;
  } catch (err) {
    console.warn("[Reddit] ✗ Failed to load scarystories:", err);
    return [];
  }
}

// Cache wrapper for Reddit data - DISABLED to avoid quota issues
async function getCachedRedditStories() {
  // Skip caching to avoid quota exceeded errors
  return await loadRedditStories();
}