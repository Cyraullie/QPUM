// hooks/useGameSocket.ts
import { useEffect, useRef, useState } from "react";
import {  wsConnect } from "./api"

export function useGameSocket(gameCode: string | null) {
  const socketRef = useRef<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState<any>(null);

  useEffect(() => {
    if (!gameCode) return;

    let isCurrent = true; // flag pour ignorer les events d'un socket périmé
    const socket = wsConnect(`/ws/session/${gameCode}/`);
    socketRef.current = socket;

    socket.onopen = () => {
      if (isCurrent) setIsConnected(true);
    };
    socket.onclose = () => {
      if (isCurrent) setIsConnected(false);
    };
    socket.onmessage = (event) => {
      if (isCurrent) setLastMessage(JSON.parse(event.data));
    };

    return () => {
      isCurrent = false; // tout event futur de CE socket sera ignoré
      socket.close();
      if (socketRef.current === socket) {
        socketRef.current = null;
      }
    };
  }, [gameCode]);

  function sendMessage(data: object) {
    socketRef.current?.send(JSON.stringify(data));
  }

  return { isConnected, lastMessage, sendMessage };
}