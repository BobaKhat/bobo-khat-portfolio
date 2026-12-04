import { NextResponse } from "next/server";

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

function normalizeTrack(
  track: SpotifyTrack,
  {
    isCurrentlyPlaying,
    progressMs,
  }: { isCurrentlyPlaying: boolean; progressMs: number }
) {
  return {
    isPlaying: true,
    isCurrentlyPlaying,
    track: track.name,
    artist: (track.artists ?? []).map((a) => a.name).join(", "),
    // images[0] is 640px; the widget shows it at 40px, so request the 300px
    // variant (images[1]) and fall back to the largest (perf review P2-7).
    albumArt: track.album?.images?.[1]?.url ?? track.album?.images?.[0]?.url ?? null,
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
    normalizeTrack(track, { isCurrentlyPlaying: false, progressMs: 0 })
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
      normalizeTrack(data.item, {
        isCurrentlyPlaying: data.is_playing ?? true,
        progressMs: data.progress_ms ?? 0,
      })
    );
  } catch (e) {
    console.error(`[spotify] route error: ${e instanceof Error ? e.message : String(e)}`);
    return fallbackResponse();
  }
}
