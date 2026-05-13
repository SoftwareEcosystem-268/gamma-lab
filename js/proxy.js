const http = require("http");
const https = require("https");

http.createServer((req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Content-Type", "application/json");

  const target = `https://www.reddit.com/r/scarystories/.json`;

  https.get(target, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
    }
  }, (r) => {
    r.pipe(res);
  }).on("error", (err) => {
    res.writeHead(500);
    res.end(JSON.stringify({ error: err.message }));
  });

}).listen(3001, () => console.log("✅ Proxy running on http://localhost:3001"));