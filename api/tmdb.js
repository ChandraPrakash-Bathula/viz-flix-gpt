// Vercel serverless function: proxies TMDB so the API token stays on the server.
// Set TMDB_KEY (no REACT_APP_ prefix) in Vercel → Settings → Environment Variables.
// Usage from the app: GET /api/tmdb?path=movie/popular&language=en-US&page=1

const TMDB_BASE = "https://api.themoviedb.org/3/";

// Only the endpoints the app actually uses.
const ALLOWED_PATHS = [
  /^movie\/(now_playing|popular|top_rated|upcoming)$/,
  /^movie\/\d+\/videos$/,
  /^discover\/movie$/,
  /^search\/movie$/,
];

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!process.env.TMDB_KEY) {
    return res.status(500).json({ error: "Server is missing TMDB_KEY" });
  }

  const { path, ...params } = req.query;
  if (typeof path !== "string" || !ALLOWED_PATHS.some((re) => re.test(path))) {
    return res.status(400).json({ error: "Path not allowed" });
  }

  const url = new URL(path, TMDB_BASE);
  for (const [key, value] of Object.entries(params)) {
    if (typeof value === "string") url.searchParams.set(key, value);
  }

  try {
    const tmdbRes = await fetch(url, {
      headers: {
        accept: "application/json",
        Authorization: "Bearer " + process.env.TMDB_KEY,
      },
    });
    const body = await tmdbRes.json();

    // Let Vercel's CDN cache successful responses to save function calls.
    if (tmdbRes.ok) {
      res.setHeader(
        "Cache-Control",
        "public, s-maxage=3600, stale-while-revalidate=86400"
      );
    }
    return res.status(tmdbRes.status).json(body);
  } catch (error) {
    console.error(error);
    return res.status(502).json({ error: "TMDB request failed" });
  }
}
