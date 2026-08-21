"use client";

import { io, Socket } from "socket.io-client";
import { API_BASE_URL } from "./api";

export type ConnectionStatus = "connecting" | "connected" | "reconnecting" | "disconnected";

type StatusListener = (status: ConnectionStatus) => void;

let socket: Socket | null = null;
const statusListeners = new Set<StatusListener>();
let currentStatus: ConnectionStatus = "connecting";

function setStatus(status: ConnectionStatus) {
  currentStatus = status;
  statusListeners.forEach((listener) => listener(status));
}

/**
 * Returns a single shared Socket.IO connection for the whole app.
 * Reconnection (with backoff) is handled by the socket.io-client
 * runtime itself; we just surface status changes so the UI can react,
 * and re-emit subscriptions after a reconnect (handled by callers via
 * the "reconnected" custom hook logic in useSocketStatus/useMatchRoom).
 */
export function getSocket(): Socket {
  if (socket) return socket;

  socket = io(API_BASE_URL, {
    transports: ["websocket", "polling"],
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 10000,
    randomizationFactor: 0.5,
  });

  socket.on("connect", () => setStatus("connected"));
  socket.on("disconnect", () => setStatus("disconnected"));
  socket.on("reconnect_attempt", () => setStatus("reconnecting"));
  socket.on("connect_error", () => {
    if (currentStatus === "connected") setStatus("reconnecting");
  });

  return socket;
}

export function getConnectionStatus(): ConnectionStatus {
  return currentStatus;
}

export function onConnectionStatusChange(listener: StatusListener): () => void {
  statusListeners.add(listener);
  return () => statusListeners.delete(listener);
}
