# Live Match Center

A real-time football match dashboard built with Next.js 14 (App Router), TypeScript, and Tailwind CSS, integrating with the provided REST + Socket.IO backend.

## Getting Started

```bash
npm install
cp .env.local.example .env.local   # points at the backend by default
npm run dev
```

## Approach

**Data flow.** REST is used for the initial snapshot (all matches / match detail); Socket.IO is used for everything that changes after that (scores, status, events, stats, chat). On the dashboard, once matches are fetched I `subscribe_match` for each visible match so score/status pushes land for the whole grid, not just one match. On reconnect, I refetch the REST snapshot before re-subscribing, since events could have been missed while the socket was down — the socket stream is treated as a delta on top of a periodically-refreshed source of truth, not the sole source of truth.

**Connection handling.** A single Socket.IO client is shared app-wide (`lib/socket.ts`) rather than one per component, with built-in reconnection (capped exponential backoff, unlimited attempts). A small pub/sub layer surfaces `connecting / connected / reconnecting / disconnected` status to the UI so the user always knows if they're looking at live or possibly-stale data.

**Match detail cleanup.** The detail page's effects unsubscribe from the match room and the chat's effect leaves the chat room in their cleanup functions, so navigating away (or the id changing) always tears down the right subscriptions — no leaked listeners across route changes.

**Chat.** Identity is a `username` + generated `userId` persisted in `localStorage`, matching the assessment's "simple" identity bar. Typing indicators use a debounce: `typing_start` fires once per burst of keystrokes, `typing_stop` after 2s of inactivity or on send. The 500-char cap is enforced client-side (input is truncated as you type) and a live counter is shown. Server-side rate-limit errors surface as a transient inline notice rather than failing silently.

**Live match minute.** The backend only pushes a new `minute` on `status_change` events (start of 2nd half, half-time, full-time) — there's no per-second tick event. Since matches progress in real time (1 real second = 1 match minute per the assessment notes), a small `useLiveMinute` hook ticks the displayed minute up locally once a second while a half is in progress, and re-syncs to the server's value the moment a real update arrives — so any drift self-corrects instead of accumulating.

**Error handling.** `lib/api.ts` distinguishes a resource genuinely not existing (`ApiNotFoundError`, e.g. a finished match the backend has since rotated out) from a request never reaching the server at all (`ApiNetworkError`, offline/DNS/connectivity). Each gets its own in-context message instead of a raw error string: a "this match is no longer available" state with a way back to the dashboard, or a "you're offline" state that automatically retries via the socket's `connect` event and the browser's `online` event, with no manual refresh needed.

**Visual design.** Built around a "floodlit night matchday" identity rather than a generic dashboard theme: a deep green-black pitch background, Oswald for headlines and scores, IBM Plex Mono for the minute ticker and timestamps (an LED-scoreboard feel), and a recurring center-circle "kickoff ring" motif reused at several scales (hero watermark, section-divider marks, the first-load spinner on the match detail page). Live matches glow amber (floodlight); finished/offline states use a reserved warm red (matchday). Fonts are self-hosted via `@fontsource` packages rather than fetched from Google Fonts at build time, so the build has no external font-CDN dependency and can't fail due to DNS/network issues on a given machine or CI environment.

**Loading states.** First load (dashboard and match detail) shows skeleton placeholders matching the real layout, pulsing card/hero/timeline/stats/chat shapes, so there's no layout jump when data arrives. The match detail page additionally shows the kickoff-ring spinner as a one-time focal moment on first load; the dashboard intentionally omits it in favor of the plain skeleton grid, since a spinner competing with a whole grid of pulsing cards was more motion than the moment called for. These only appear on the true first load, not on background refetches triggered by a socket reconnect, so already-visible data is never replaced by a skeleton.

## Trade-offs / things I'd revisit with more time

- **Per-match socket rooms on the dashboard**: subscribing to every visible match works fine at the current match volume, but wouldn't scale to hundreds of concurrent matches. I'd want a "subscribe to a filtered list" or lobby-level broadcast instead of N individual room subscriptions. This would need backend cooperation (a new event), since the spec only exposes per-match `subscribe_match`/`unsubscribe_match`.
- **No optimistic chat UI**: sent messages only appear once they round-trip back via `chat_message`, which keeps the client simple but adds a small perceived-latency cost. I'd add optimistic local echo + reconciliation by message id if the assessment scope allowed it.
- **No client-side test suite**: given the time box, I prioritized a working, cleanly-typed real-time integration over test coverage. I'd add integration tests around the socket reconnection/resubscription logic first, since that's the highest-risk area for silent bugs.
- **No message pagination/history endpoint**: chat starts empty per session since the API doesn't expose a chat history endpoint; only messages sent after joining are shown.
- **Dashboard doesn't proactively prune stale cards**: the match list only refreshes on mount and on socket reconnect, so in the narrow window between a match being rotated out server-side and the next refresh, a stale card could still be clicked. This is handled gracefully by the detail page's "no longer available" state, but the ideal fix is the dashboard removing the card the moment that happens.

## Deployment

Deployed with Vercel, connected to this GitHub repository. `NEXT_PUBLIC_API_BASE_URL` is set as a Vercel project environment variable (same value as `.env.local.example`), so no code changes are needed between local and production.

## Environment

`NEXT_PUBLIC_API_BASE_URL` controls both the REST base URL and the Socket.IO endpoint (same host per the spec). Defaults to the provided backend if unset.