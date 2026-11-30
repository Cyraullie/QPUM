import {
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import type { TimerData } from "../../api/context/QuizType";

function computeRemaining(timer: TimerData, nowMs: number): number {
  if (timer.status === "idle" || !timer.started_at) {
    return timer.duration_seconds;
  }

  const startedAt = Date.parse(timer.started_at);
  const end =
    timer.status === "paused" && timer.paused_at
      ? Date.parse(timer.paused_at)
      : nowMs;

  const elapsed = (end - startedAt) / 1000 - timer.accumulated_pause;
  const remaining = Math.ceil(timer.duration_seconds - elapsed);

  return Math.min(timer.duration_seconds, Math.max(0, remaining));
}

export default function Timer({
  setShowAnswer,
  timer,
  sendJson,
  superuser,
}: {
  setShowAnswer: Dispatch<SetStateAction<boolean>>;
  timer: TimerData | null;
  sendJson: (action: string, message?: object) => void;
  superuser: boolean;
}) {
  const totalTime = timer?.duration_seconds ?? 30;

  //const [now, setNow] = useState<number>(() => Date.now());
  //const endHandledFor = useRef<string | null>(null);
  //
  //const timeLeft = timer ? computeRemaining(timer, now) : totalTime;

  const [clock, setClock] = useState<{
    serverTime: number;
    nowMs: number;
  } | null>(null);

  const endHandledFor = useRef<string | null>(null);

  const timeLeft = timer
    ? computeRemaining(
        timer,
        clock && clock.serverTime === timer.server_now_ms
          ? clock.nowMs
          : timer.server_now_ms,
      )
    : totalTime;

  useEffect(() => {
    if (timer) {
      setShowAnswer(false);
    }
  }, [timer?.started_at]);

  //useEffect(() => {
  //  if (timer?.status !== "running") {
  //    return;
  //  }
  //
  //  setNow(Date.now());
  //  const intervalId = setInterval(() => setNow(Date.now()), 250);
  //  return () => clearInterval(intervalId);
  //}, [timer]);

  const serverTime = timer?.server_now_ms;
  const timerStatus = timer?.status;

  useEffect(() => {
    if (serverTime === undefined) {
      return;
    }

    const receivedAt = performance.now();

    const updateClock = () => {
      setClock({
        serverTime,
        nowMs: serverTime + (performance.now() - receivedAt),
      });
    };

    updateClock();

    if (timerStatus !== "running") {
      return;
    }

    const intervalId = setInterval(updateClock, 250);

    return () => clearInterval(intervalId);
  }, [serverTime, timerStatus]);

  useEffect(() => {
    if (!timer || timer.status !== "running" || timeLeft > 0) {
      return;
    }
    if (endHandledFor.current === timer.started_at) {
      return;
    }
    endHandledFor.current = timer.started_at;

    setShowAnswer(true);
    if (superuser) {
      sendJson("timer");
    }
  }, [timeLeft, timer, superuser, sendJson, setShowAnswer]);

  return (
    <div
      className="radial-progress text-accent bg-base-100"
      style={
        {
          "--value": (timeLeft / totalTime) * 100,
          "--size": "60px",
        } as React.CSSProperties
      }
      role="progressbar"
      aria-valuenow={timeLeft}
      aria-valuemax={totalTime}
    >
      {timeLeft}s
    </div>
  );
}
