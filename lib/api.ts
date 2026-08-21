import { Match, MatchDetail } from "./types";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  "https://profootball.srv883830.hstgr.cloud";

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

/** The resource doesn't exist (e.g. a finished match that's since been rotated out). */
export class ApiNotFoundError extends Error {
  constructor(path: string) {
    super(`Not found: ${path}`);
    this.name = "ApiNotFoundError";
  }
}

/** The request never reached the server at all — no network, DNS failure, CORS, etc. */
export class ApiNetworkError extends Error {
  constructor(path: string) {
    super(`Network error while requesting: ${path}`);
    this.name = "ApiNetworkError";
  }
}

async function request<T>(path: string): Promise<T> {
  let res: Response;

  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      // Always hit the network for live data; never let the browser cache stale scores.
      cache: "no-store",
    });
  } catch {
    // fetch() throws a generic TypeError ("Failed to fetch") when there's no
    // network at all, there's no HTTP response to inspect, so we can't tell
    // this apart from a CORS/DNS issue, but either way it's not a "this
    // resource doesn't exist" situation.
    throw new ApiNetworkError(path);
  }

  if (res.status === 404) {
    throw new ApiNotFoundError(path);
  }

  if (!res.ok) {
    throw new Error(`Request to ${path} failed with status ${res.status}`);
  }

  const json: ApiResponse<T> = await res.json();

  if (!json.success) {
    throw new Error(`API reported failure for ${path}`);
  }

  return json.data;
}

export async function getAllMatches(): Promise<Match[]> {
  const data = await request<{ matches: Match[]; total: number }>(
    "/api/matches"
  );
  return data.matches;
}

export async function getLiveMatches(): Promise<Match[]> {
  const data = await request<{ matches: Match[]; total: number }>(
    "/api/matches/live"
  );
  return data.matches;
}

export async function getMatchDetail(id: string): Promise<MatchDetail> {
  return request<MatchDetail>(`/api/matches/${id}`);
}

export async function checkHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE_URL}/health`, { cache: "no-store" });
    return res.ok;
  } catch {
    return false;
  }
}