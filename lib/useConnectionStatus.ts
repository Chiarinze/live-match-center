"use client";

import { useEffect, useState } from "react";
import {
  ConnectionStatus,
  getConnectionStatus,
  getSocket,
  onConnectionStatusChange,
} from "./socket";

export function useConnectionStatus(): ConnectionStatus {
  const [status, setStatus] = useState<ConnectionStatus>("connecting");

  useEffect(() => {
    // Ensure the shared socket is instantiated.
    getSocket();
    setStatus(getConnectionStatus());
    const unsubscribe = onConnectionStatusChange(setStatus);
    return unsubscribe;
  }, []);

  return status;
}
