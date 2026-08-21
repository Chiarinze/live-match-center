"use client";

import { useEffect, useRef, useState } from "react";
import { getSocket } from "@/lib/socket";
import {
  ChatMessagePayload,
  SocketErrorPayload,
  TypingIndicatorPayload,
  UserJoinedPayload,
  UserLeftPayload,
} from "@/lib/types";

const MAX_MESSAGE_LENGTH = 500;
const TYPING_STOP_DELAY_MS = 2000;
const USERNAME_STORAGE_KEY = "lmc_username";
const USER_ID_STORAGE_KEY = "lmc_user_id";

function getOrCreateUserId(): string {
  let id = localStorage.getItem(USER_ID_STORAGE_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(USER_ID_STORAGE_KEY, id);
  }
  return id;
}

interface SystemEntry {
  kind: "system";
  id: string;
  text: string;
}
interface MessageEntry extends ChatMessagePayload {
  kind: "message";
}
type FeedEntry = SystemEntry | MessageEntry;

export default function MatchChat({ matchId }: { matchId: string }) {
  const [username, setUsername] = useState<string | null>(null);
  const [usernameDraft, setUsernameDraft] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  const [feed, setFeed] = useState<FeedEntry[]>([]);
  const [draft, setDraft] = useState("");
  const [typingUsers, setTypingUsers] = useState<Map<string, string>>(new Map());
  const [rateLimitNotice, setRateLimitNotice] = useState<string | null>(null);
  const feedEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isTypingRef = useRef(false);

  // Restore identity from localStorage on mount.
  useEffect(() => {
    const storedName = localStorage.getItem(USERNAME_STORAGE_KEY);
    setUserId(getOrCreateUserId());
    if (storedName) setUsername(storedName);
  }, []);

  // Join/leave the chat room; rejoin automatically after a reconnect.
  useEffect(() => {
    if (!username || !userId) return;

    const socket = getSocket();

    const join = () => {
      socket.emit("join_chat", { matchId, userId, username });
    };

    const handleMessage = (payload: ChatMessagePayload) => {
      if (payload.matchId !== matchId) return;
      setFeed((prev) => [...prev, { kind: "message", ...payload }]);
    };

    const handleUserJoined = (payload: UserJoinedPayload) => {
      if (payload.matchId !== matchId || payload.userId === userId) return;
      setFeed((prev) => [
        ...prev,
        { kind: "system", id: `join-${payload.userId}-${Date.now()}`, text: `${payload.username} joined the chat` },
      ]);
    };

    const handleUserLeft = (payload: UserLeftPayload) => {
      if (payload.matchId !== matchId) return;
      setFeed((prev) => [
        ...prev,
        { kind: "system", id: `left-${payload.userId}-${Date.now()}`, text: `${payload.username} left the chat` },
      ]);
      setTypingUsers((prev) => {
        const next = new Map(prev);
        next.delete(payload.userId);
        return next;
      });
    };

    const handleTyping = (payload: TypingIndicatorPayload) => {
      if (payload.matchId !== matchId || payload.userId === userId) return;
      setTypingUsers((prev) => {
        const next = new Map(prev);
        if (payload.isTyping) next.set(payload.userId, payload.username);
        else next.delete(payload.userId);
        return next;
      });
    };

    const handleError = (payload: SocketErrorPayload) => {
      setRateLimitNotice(payload.message || "Message could not be sent.");
      setTimeout(() => setRateLimitNotice(null), 4000);
    };

    socket.on("connect", join);
    socket.on("chat_message", handleMessage);
    socket.on("user_joined", handleUserJoined);
    socket.on("user_left", handleUserLeft);
    socket.on("typing_indicator", handleTyping);
    socket.on("error", handleError);

    join();

    return () => {
      socket.emit("leave_chat", { matchId, userId });
      socket.off("connect", join);
      socket.off("chat_message", handleMessage);
      socket.off("user_joined", handleUserJoined);
      socket.off("user_left", handleUserLeft);
      socket.off("typing_indicator", handleTyping);
      socket.off("error", handleError);
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    };
  }, [matchId, username, userId]);

  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [feed]);

  function handleSetUsername() {
    const trimmed = usernameDraft.trim();
    if (!trimmed) return;
    localStorage.setItem(USERNAME_STORAGE_KEY, trimmed);
    setUsername(trimmed);
  }

  function emitTypingStart() {
    if (!username || !userId) return;
    const socket = getSocket();
    if (!isTypingRef.current) {
      isTypingRef.current = true;
      socket.emit("typing_start", { matchId, userId, username });
    }
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      isTypingRef.current = false;
      socket.emit("typing_stop", { matchId, userId });
    }, TYPING_STOP_DELAY_MS);
  }

  function handleDraftChange(value: string) {
    setDraft(value.slice(0, MAX_MESSAGE_LENGTH));
    emitTypingStart();
  }

  function sendMessage() {
    const trimmed = draft.trim();
    if (!trimmed || !username || !userId) return;

    const socket = getSocket();
    socket.emit("send_message", { matchId, userId, username, message: trimmed });
    setDraft("");

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    isTypingRef.current = false;
    socket.emit("typing_stop", { matchId, userId });
  }

  if (!username) {
    return (
      <div className="rounded-lg border border-pitch-700 bg-pitch-800/70 p-4">
        <p className="mb-2 font-display uppercase tracking-wide text-chalk-100">Pick a username to join the chat</p>
        <div className="flex gap-2">
          <input
            value={usernameDraft}
            onChange={(e) => setUsernameDraft(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSetUsername()}
            placeholder="e.g. RedDevil99"
            maxLength={30}
            className="flex-1 rounded-lg border border-pitch-700 bg-pitch-900 px-3 py-2 text-sm text-chalk-100 outline-none placeholder:text-chalk-500 focus:border-turf-400"
          />
          <button
            onClick={handleSetUsername}
            className="rounded-lg bg-turf-500 px-4 py-2 font-display text-sm uppercase tracking-wide text-pitch-950 hover:bg-turf-400"
          >
            Join
          </button>
        </div>
      </div>
    );
  }

  const typingList = Array.from(typingUsers.values());

  return (
    <div className="flex h-[28rem] flex-col rounded-lg border border-pitch-700 bg-pitch-800/70">
      <div className="flex-1 space-y-2 overflow-y-auto p-4">
        {feed.length === 0 && (
          <p className="text-sm text-chalk-500">No messages yet. Say hello!</p>
        )}
        {feed.map((entry) =>
          entry.kind === "system" ? (
            <p key={entry.id} className="text-center font-mono text-[11px] italic text-chalk-500">
              {entry.text}
            </p>
          ) : (
            <div
              key={`${entry.userId}-${entry.timestamp}-${entry.message}`}
              className={entry.userId === userId ? "text-right" : "text-left"}
            >
              <span className="font-mono text-[11px] uppercase tracking-wide text-chalk-500">
                {entry.username}
              </span>
              <p
                className={`inline-block max-w-[80%] break-words rounded-lg px-3 py-1.5 text-sm ${
                  entry.userId === userId
                    ? "bg-turf-500 text-pitch-950"
                    : "bg-pitch-700 text-chalk-100"
                }`}
              >
                {entry.message}
              </p>
            </div>
          )
        )}
        <div ref={feedEndRef} />
      </div>

      <div className="border-t border-pitch-700 px-4 py-2 font-mono text-[11px] text-chalk-500">
        {typingList.length > 0 &&
          `${typingList.join(", ")} ${typingList.length === 1 ? "is" : "are"} typing…`}
        {rateLimitNotice && (
          <span className="ml-2 text-floodlight-400">{rateLimitNotice}</span>
        )}
      </div>

      <div className="flex items-center gap-2 border-t border-pitch-700 p-3">
        <input
          value={draft}
          onChange={(e) => handleDraftChange(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          placeholder="Send a message…"
          className="flex-1 rounded-lg border border-pitch-700 bg-pitch-900 px-3 py-2 text-sm text-chalk-100 outline-none placeholder:text-chalk-500 focus:border-turf-400"
        />
        <span className="tabular font-mono text-[11px] text-chalk-500">
          {draft.length}/{MAX_MESSAGE_LENGTH}
        </span>
        <button
          onClick={sendMessage}
          disabled={!draft.trim()}
          className="rounded-lg bg-turf-500 px-4 py-2 font-display text-sm uppercase tracking-wide text-pitch-950 hover:bg-turf-400 disabled:opacity-30"
        >
          Send
        </button>
      </div>
    </div>
  );
}