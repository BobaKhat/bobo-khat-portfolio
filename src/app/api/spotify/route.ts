import { NextResponse } from "next/server";
import sharp from "sharp";

/*
  Spotify Now Playing route.

  Reads credentials from env (see CLAUDE.md — Environment Variables). Refreshes
  an access token via the refresh-token grant, then reads the currently-playing
  track; when nothing is playing it falls back to the most recently played
  track (flagged isCurrentlyPlaying:false). On any failure — or outside
  production (see the gate in GET) — it serves FALLBACK_TRACK, labeled
  "On repeat", so the widget never shows an empty state.
*/

// —— The "On repeat" fallback. Shown when Spotify is unreachable / rate-limited
// with nothing cached, AND returned as the mock outside production (so dev /
// preview / test browsers never touch the live token — see GET). Change the
// track here; it's the single source of truth. albumArt is a LOCAL file so the
// fallback never depends on Spotify's image CDN either.
const FALLBACK_TRACK = {
  track: "Not Even Love",
  artist: "Seven Lions, ILLENIUM, ÁSDÍS",
  albumArt: "/images/spotify-fallback.jpg",
  trackUrl: "https://open.spotify.com/track/65s9dLrylbHp60IYIcUZEz",
};

// Runs per request (live playback); responses are edge-cacheable so bursts of
// visitors/polls collapse onto one upstream call (perf review P3-13). Caching
// the fallback too is deliberate: it throttles the Spotify calls so a
// transient 429/5xx can't be sustained by every widget poll hammering the
// origin during an outage.
export const dynamic = "force-dynamic";
// Successful now-playing/last-played: short fresh window + a long
// stale-while-revalidate so the last known REAL track keeps showing through a
// brief upstream blip before the fallback takes over.
const trackJson = (body: unknown) =>
  NextResponse.json(body, {
    headers: { "Cache-Control": "public, s-maxage=15, stale-while-revalidate=300" },
  });
// Fallback response, cached ~30s: throttles Spotify during an outage, and
// recovers promptly once upstream is healthy / a real track is cached again.
const fallbackResponse = () =>
  NextResponse.json(
    {
      isPlaying: true,
      isCurrentlyPlaying: false,
      isFallback: true,
      track: FALLBACK_TRACK.track,
      artist: FALLBACK_TRACK.artist,
      albumArt: FALLBACK_TRACK.albumArt,
      // Precomputed vibrant color of the local fallback cover (its dominant
      // saturated hue is blue — see vibrantColor below).
      albumColor: "9,47,130",
      progressMs: 0,
      durationMs: 0,
      trackUrl: FALLBACK_TRACK.trackUrl,
    },
    { headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=30" } },
  );

const TOKEN_ENDPOINT = "https://accounts.spotify.com/api/token";
const CURRENTLY_PLAYING_ENDPOINT =
  "https://api.spotify.com/v1/me/player/currently-playing";
const RECENTLY_PLAYED_ENDPOINT =
  "https://api.spotify.com/v1/me/player/recently-played?limit=1";

type SpotifyArtist = { name: string };
type SpotifyImage = { url: string };
type SpotifyTrack = {
  name: string;
  artists?: SpotifyArtist[];
  album?: { images?: SpotifyImage[] };
  duration_ms?: number;
  external_urls?: { spotify?: string };
};

async function getAccessToken(
  clientId: string,
  clientSecret: string,
  refreshToken: string
): Promise<string | null> {
  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

  const res = await fetch(TOKEN_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    // Diagnostic (console.error survives `removeConsole`): surface Spotify's
    // non-secret error code so the token-refresh failure isn't swallowed. No
    // credentials are logged. invalid_client → bad client id/secret;
    // invalid_grant → the refresh token is expired/revoked.
    const err = await res.json().catch(() => ({}));
    console.error(
      `[spotify] token refresh failed: ${res.status} ${(err as { error?: string }).error ?? ""}`,
    );
    return null;
  }

  const data = (await res.json()) as { access_token?: string };
  return data.access_token ?? null;
}

// Dominant *vibrant* color of an image, as an "r,g,b" string — fetched
// server-side (the Spotify image CDN is cross-origin, so a browser canvas read
// would taint). A flat pixel average muddies two-tone covers (a half-blue /
// half-orange cover averages to a dull plum); instead we bin pixels by hue,
// merge adjacent bins into clusters, and score each by population × saturation³
// so the most saturated dominant hue wins (matching Orion's card color). The
// chosen cluster's mean is returned; near-grayscale art falls back to the
// overall mean, and any failure returns null.
async function vibrantColor(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    const { data, info } = await sharp(buf)
      .resize(64, 64, { fit: "cover" })
      .raw()
      .toBuffer({ resolveWithObject: true });

    const ch = info.channels;
    const BINS = 24;
    const bins = Array.from({ length: BINS }, () => ({
      r: 0,
      g: 0,
      b: 0,
      c: 0,
      score: 0,
    }));
    let mR = 0,
      mG = 0,
      mB = 0,
      n = 0,
      saturated = 0;

    for (let i = 0; i < data.length; i += ch) {
      const r = data[i],
        g = data[i + 1],
        b = data[i + 2];
      mR += r;
      mG += g;
      mB += b;
      n++;
      // RGB → HSV (hue in degrees; s, v in 0..1).
      const mx = Math.max(r, g, b),
        mn = Math.min(r, g, b),
        d = mx - mn;
      const v = mx / 255;
      const s = mx === 0 ? 0 : d / mx;
      // Skip gray, near-black and near-white — they carry no vibrant hue.
      if (s < 0.35 || v < 0.12 || v > 0.97) continue;
      let h = 0;
      if (d) {
        if (mx === r) h = ((g - b) / d) % 6;
        else if (mx === g) h = (b - r) / d + 2;
        else h = (r - g) / d + 4;
        h = (h * 60 + 360) % 360;
      }
      saturated++;
      const bi = Math.min(BINS - 1, Math.floor((h / 360) * BINS));
      const bk = bins[bi];
      bk.r += r;
      bk.g += g;
      bk.b += b;
      bk.c++;
      bk.score += s * s * s * v; // emphasize saturated, prominent hues
    }

    if (n === 0) return null;
    const mean = () =>
      `${Math.round(mR / n)},${Math.round(mG / n)},${Math.round(mB / n)}`;
    // Near-grayscale cover: no vibrant hue to pick, so use the overall mean.
    if (saturated === 0) return mean();

    // Strongest hue cluster = a bin plus its immediate neighbors, so a hue
    // split across two adjacent bins still merges into one cluster.
    let best = 0,
      bestScore = -1;
    for (let i = 0; i < BINS; i++) {
      let sc = 0;
      for (let k = -1; k <= 1; k++) sc += bins[(i + k + BINS) % BINS].score;
      if (sc > bestScore) {
        bestScore = sc;
        best = i;
      }
    }
    let R = 0,
      G = 0,
      B = 0,
      C = 0;
    for (let k = -1; k <= 1; k++) {
      const bk = bins[(best + k + BINS) % BINS];
      R += bk.r;
      G += bk.g;
      B += bk.b;
      C += bk.c;
    }
    if (C === 0) return mean();
    return `${Math.round(R / C)},${Math.round(G / C)},${Math.round(B / C)}`;
  } catch {
    return null;
  }
}

async function normalizeTrack(
  track: SpotifyTrack,
  {
    isCurrentlyPlaying,
    progressMs,
  }: { isCurrentlyPlaying: boolean; progressMs: number }
) {
  // images[0] is 640px; the widget shows it at 40px, so request the 300px
  // variant (images[1]) and fall back to the largest (perf review P2-7).
  const albumArt =
    track.album?.images?.[1]?.url ?? track.album?.images?.[0]?.url ?? null;
  // Use the smallest image for the color sample — fewer bytes, same mean.
  const colorSrc = track.album?.images?.at(-1)?.url ?? albumArt;
  return {
    isPlaying: true,
    isCurrentlyPlaying,
    track: track.name,
    artist: (track.artists ?? []).map((a) => a.name).join(", "),
    albumArt,
    albumColor: colorSrc ? await vibrantColor(colorSrc) : null,
    progressMs,
    durationMs: track.duration_ms ?? 0,
    trackUrl: track.external_urls?.spotify ?? null,
  };
}

async function getRecentlyPlayed(accessToken: string) {
  const res = await fetch(RECENTLY_PLAYED_ENDPOINT, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });

  if (!res.ok) {
    console.error(
      `[spotify] recently-played failed: ${res.status} retry-after=${res.headers.get("retry-after") ?? "-"}`,
    );
    return fallbackResponse();
  }

  const data = (await res.json()) as {
    items?: { track?: SpotifyTrack }[];
  };
  const track = data.items?.[0]?.track;
  if (!track) return fallbackResponse();

  return trackJson(
    await normalizeTrack(track, { isCurrentlyPlaying: false, progressMs: 0 })
  );
}

export async function GET() {
  // Only call Spotify from production (or when SPOTIFY_LIVE=1 is set locally).
  // Local dev and preview deployments return the fallback track instead, so
  // they never share the production token's rate limit.
  const live =
    process.env.VERCEL_ENV === "production" || process.env.SPOTIFY_LIVE === "1";
  if (!live) return fallbackResponse();

  try {
    const { SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET, SPOTIFY_REFRESH_TOKEN } =
      process.env;

    if (!SPOTIFY_CLIENT_ID || !SPOTIFY_CLIENT_SECRET || !SPOTIFY_REFRESH_TOKEN) {
      return fallbackResponse();
    }

    const accessToken = await getAccessToken(
      SPOTIFY_CLIENT_ID,
      SPOTIFY_CLIENT_SECRET,
      SPOTIFY_REFRESH_TOKEN
    );
    if (!accessToken) return fallbackResponse();

    const res = await fetch(CURRENTLY_PLAYING_ENDPOINT, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    });

    // 204 No Content = nothing currently playing → fall back to recent.
    if (res.status === 204) {
      return getRecentlyPlayed(accessToken);
    }

    if (!res.ok) {
      console.error(`[spotify] currently-playing failed: ${res.status}`);
      return fallbackResponse();
    }

    const data = (await res.json()) as {
      item?: SpotifyTrack | null;
      progress_ms?: number | null;
      is_playing?: boolean;
    };

    // No item (e.g. ad break, private session) → fall back to recent.
    if (!data.item) {
      return getRecentlyPlayed(accessToken);
    }

    return trackJson(
      await normalizeTrack(data.item, {
        isCurrentlyPlaying: data.is_playing ?? true,
        progressMs: data.progress_ms ?? 0,
      })
    );
  } catch (e) {
    console.error(`[spotify] route error: ${e instanceof Error ? e.message : String(e)}`);
    return fallbackResponse();
  }
}
