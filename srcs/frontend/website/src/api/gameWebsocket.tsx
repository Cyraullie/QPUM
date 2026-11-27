import { useEffect, useReducer } from "react";
import useWebSocketModule, { ReadyState } from "react-use-websocket";
import { useNavigate } from "react-router-dom";
import { quizReducer } from "./context/QuizReducer";
import { initialQuizState, type IncomingMessage } from "./context/QuizType";
import host from "./api";

export function useGameSocket(gameCode: string | null) {
  const navigate = useNavigate();
  const [state, dispatch] = useReducer(quizReducer, initialQuizState);
  const { default: useWebSocket = useWebSocketModule } =
    useWebSocketModule as unknown as {
      default: typeof useWebSocketModule;
    };
  const { sendJsonMessage, readyState, lastJsonMessage } = useWebSocket(
    gameCode ? `${host.ws}session/${gameCode}/` : null,
    {
      shouldReconnect: (event) => {
        if (event.code === 4003) {
          navigate("/");
          return false;
        }
        return true;
      },
      reconnectAttempts: 30,
      reconnectInterval: 1000,
      heartbeat: {
        message: JSON.stringify({ type: "ping" }),
        returnMessage: JSON.stringify({ type: "pong", message: "heartbeat" }),
        interval: 30000,
        timeout: 60000,
      },
      onOpen: () => console.log("WebSocket connecté"),
      onClose: (event) => console.log("WebSocket fermé", event.code),
    },
  );

  useEffect(() => {
    if (!lastJsonMessage) return;
    console.log("RECEIVED:", lastJsonMessage);
    dispatch({ type: "MESSAGE", payload: lastJsonMessage as IncomingMessage });
  }, [lastJsonMessage]);

  function sendJson(action: string, message?: object) {
    console.log("SENDING:", action, message);
    sendJsonMessage({ type: "action", action, payload: message });
  }

  const isConnected = readyState === ReadyState.OPEN;

  function resolveComplain(
    username: string,
    complain: string,
    choice: "accepted" | "refused",
  ) {
    sendJson("resolve", { username, choice });
    dispatch({ type: "REMOVE_COMPLAIN", payload: { username, complain } });
  }

  return { isConnected, state, sendJson, resolveComplain };
}
