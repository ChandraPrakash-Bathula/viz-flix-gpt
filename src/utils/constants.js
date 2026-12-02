export const USER_AVATAR =
  "https://avatars.githubusercontent.com/u/72041165?v=4";

// TMDB requests go through our serverless proxy (api/tmdb.js), which holds the key.
export const tmdbUrl = (path, params = {}) =>
  "/api/tmdb?" + new URLSearchParams({ path, ...params }).toString();

export const IMG_URL = "https://image.tmdb.org/t/p/w780";

export const SUPPORTED_LANGUAGES = [
  { identifier: "en", name: "English" },
  { identifier: "hindi", name: "Hindi" },
  { identifier: "telugu", name: "Telugu" },
  { identifier: "spanish", name: "Spanish" },
  { identifier: "german", name: "German" },
];
