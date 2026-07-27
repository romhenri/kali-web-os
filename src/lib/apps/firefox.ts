// Firefox ESR only carries genuinely functional tabs:
// - Sites that allow being iframed (YouTube via /embed, Wikipedia, OpenStreetMap's
//   embed export) render live inside the window ("embed" tabs).
// - The translator has no live site that permits framing, so it's a real, in-app
//   feature backed by a keyless client-side API ("translator" tab).
// Sites that refuse framing (GitHub/LinkedIn/etc.) are intentionally omitted — a
// dead "open in a new tab" card is not a functional page.
// "fill" embeds (web pages, maps) stretch to the whole window; "video" embeds
// sit centered on a dark backdrop at a capped width, like a video playing in a page.
export type EmbedLayout = "fill" | "video";

export type FirefoxTab =
  | { kind: "embed"; label: string; url: string; embedUrl: string; layout: EmbedLayout }
  | { kind: "translator"; label: string; url: string };

// São Paulo, with the OpenStreetMap embed's bounding box derived from the center
// so the two can't drift apart (~0.2° half-span → a ~0.4° box).
const SAO_PAULO = { lat: -23.5505, lon: -46.6333 };
const OSM_HALF_SPAN = 0.2;

const YOUTUBE_VIDEO_ID = "vvp_OnKjhik";

function osmEmbedUrl(): string {
  const { lat, lon } = SAO_PAULO;
  const bbox = `${lon - OSM_HALF_SPAN},${lat - OSM_HALF_SPAN},${lon + OSM_HALF_SPAN},${lat + OSM_HALF_SPAN}`;
  const marker = `${lat},${lon}`;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${marker}`;
}

// The full, fixed tab set — every entry is functional.
export const FIREFOX_TABS: FirefoxTab[] = [
  {
    kind: "embed",
    label: "YouTube",
    layout: "video",
    url: `https://www.youtube.com/watch?v=${YOUTUBE_VIDEO_ID}`,
    embedUrl: `https://www.youtube.com/embed/${YOUTUBE_VIDEO_ID}`,
  },
  {
    kind: "embed",
    label: "Wikipedia",
    layout: "fill",
    // Wikipedia allows framing, so the address-bar URL and the embed URL match.
    url: "https://en.wikipedia.org/wiki/Kali_Linux",
    embedUrl: "https://en.wikipedia.org/wiki/Kali_Linux",
  },
  {
    kind: "embed",
    label: "OpenStreetMap",
    layout: "fill",
    url: `https://www.openstreetmap.org/#map=11/${SAO_PAULO.lat}/${SAO_PAULO.lon}`,
    embedUrl: osmEmbedUrl(),
  },
  {
    kind: "translator",
    label: "Translate",
    url: "https://mymemory.translated.net",
  },
];

export type LanguageCode = "en" | "pt" | "es" | "fr" | "de" | "it" | "ja";

// Languages offered in the translator's source/target pickers.
export const TRANSLATE_LANGUAGES: { code: LanguageCode; label: string }[] = [
  { code: "en", label: "English" },
  { code: "pt", label: "Portuguese" },
  { code: "es", label: "Spanish" },
  { code: "fr", label: "French" },
  { code: "de", label: "German" },
  { code: "it", label: "Italian" },
  { code: "ja", label: "Japanese" },
];

// MyMemory: keyless, CORS-enabled GET, so the browser calls it directly and the
// project stays backend-free. langpair is "<source>|<target>".
export function buildTranslateUrl(
  text: string,
  source: LanguageCode,
  target: LanguageCode,
): string {
  const q = encodeURIComponent(text);
  const langpair = encodeURIComponent(`${source}|${target}`);
  return `https://api.mymemory.translated.net/get?q=${q}&langpair=${langpair}`;
}

interface MyMemoryResponse {
  responseData?: { translatedText?: string };
  responseStatus?: number | string;
  responseDetails?: string;
}

// MyMemory signals failure through responseStatus (non-200) while still returning
// HTTP 200, so a bad status is turned into a thrown error rather than shown as text.
export function parseTranslateResponse(json: MyMemoryResponse): string {
  const status = Number(json.responseStatus);
  if (status !== 200) {
    throw new Error(json.responseDetails || `Translation failed (status ${json.responseStatus})`);
  }
  const translated = json.responseData?.translatedText;
  if (!translated) {
    throw new Error("Translation returned no text");
  }
  return translated;
}
