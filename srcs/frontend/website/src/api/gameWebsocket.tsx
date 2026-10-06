// hooks/useGameSocket.ts
import { } from "react";
import useWebSocketModule from "react-use-websocket";
import { useNavigate } from "react-router";

export function useGameSocket(gameCode: string | null) {
  
  const navigate = useNavigate();
  const { default: useWebSocket = useWebSocketModule } =
    useWebSocketModule as unknown as {
      default: typeof useWebSocketModule;
    };


  const {
    sendJsonMessage,
    readyState,
    lastMessage,
  } = useWebSocket(
    gameCode
      ? `ws://localhost:8000/ws/session/${gameCode}/`
      : null,
    {
      shouldReconnect: (event) => {
        if (event.code === 4001) {
          return false;
        } else if (event.code === 4003) {
          navigate("/");
          return false;
        } else if (event.code === 4008) {
          return false;
        }
        return true;
      },
      reconnectAttempts: 30,
      reconnectInterval: 1000,
      heartbeat: {
        message: JSON.stringify({ type: "ping" }),
        returnMessage: JSON.stringify({ type: "pong" }),
        interval: 30000,
        timeout: 60000,
      },

      onOpen: () => {
        console.log({ type: "CONNECTED" });
      },

      onClose: (event) => {
        console.log({ type: "DISCONNECTED" });
        if (event.code === 4001) {
          navigate("/");
        }
      },

      onMessage: (event) => {console.log(event)},
  });

  function sendJson(action: string, message?: object) {
    sendJsonMessage({ type: "action", action: action, payload: message })
  }
  const isConnected = readyState === 1;

  return {
    isConnected,
    lastMessage,
    sendJson,
  };
}