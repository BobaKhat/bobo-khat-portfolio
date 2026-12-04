import { NextResponse } from "next/server";

/*
  Spotify Now Playing route.

  Reads credentials from env (see CLAUDE.md — Environment Variables). Refreshes
  an access token via the refresh-token grant, then reads the currently-playing
  track; when nothing is playing it falls back to the most recently played
  track (flagged isCurrentlyPlaying:false). Any failure resolves to
  { isPlaying: false } so the widget never breaks or throws a 500.
*/

// Runs per request (live playback), but the response is cacheable at the CDN
// edge for 15s with a 30s stale-while-revalidate window (perf review P3-13),
// so bursts of visitors/polls collapse onto one upstream call instead of each
// hitting Spotify. Applied to every response via `json()` below.
export const dynamic = "force-dynamic";
const CACHE_HEADERS = {
  "Cache-Control": "public, s-maxage=15, stale-while-revalidate=30",
};
const json = (body: unknown) => NextResponse.json(body, { headers: CACHE_HEADERS });

const TOKEN_ENDPOINT = "https://accounts.spotify.com/api/token";
const CURRENTLY_PLAYING_ENDPOINT =
  "https://api.spotify.com/v1/me/player/currently-playing";
const RECENTLY_PLAYED_ENDPOINT =
  "https://api.spotify.com/v1/me/player/recently-played?limit=1";

const NOT_PLAYING = { isPlaying: false } as const;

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

  if (!res.ok) return null;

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

  if (!res.ok) return json(NOT_PLAYING);

  const data = (await res.json()) as {
    items?: { track?: SpotifyTrack }[];
  };
  const track = data.items?.[0]?.track;
  if (!track) return json(NOT_PLAYING);

  return json(
    normalizeTrack(track, { isCurrentlyPlaying: false, progressMs: 0 })
  );
}

export async function GET() {
  try {
    const { SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET, SPOTIFY_REFRESH_TOKEN } =
      process.env;

    if (!SPOTIFY_CLIENT_ID || !SPOTIFY_CLIENT_SECRET || !SPOTIFY_REFRESH_TOKEN) {
      return json(NOT_PLAYING);
    }

    const accessToken = await getAccessToken(
      SPOTIFY_CLIENT_ID,
      SPOTIFY_CLIENT_SECRET,
      SPOTIFY_REFRESH_TOKEN
    );
    if (!accessToken) return json(NOT_PLAYING);

    const res = await fetch(CURRENTLY_PLAYING_ENDPOINT, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    });

    // 204 No Content = nothing currently playing → fall back to recent.
    if (res.status === 204) {
      return getRecentlyPlayed(accessToken);
    }

    if (!res.ok) return json(NOT_PLAYING);

    const data = (await res.json()) as {
      item?: SpotifyTrack | null;
      progress_ms?: number | null;
      is_playing?: boolean;
    };

    // No item (e.g. ad break, private session) → fall back to recent.
    if (!data.item) {
      return getRecentlyPlayed(accessToken);
    }

    return json(
      normalizeTrack(data.item, {
        isCurrentlyPlaying: data.is_playing ?? true,
        progressMs: data.progress_ms ?? 0,
      })
    );
  } catch {
    return json(NOT_PLAYING);
  }
}
