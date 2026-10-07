export type TimerData = {
  status: string;
  duration_seconds: number;
  started_at: string | null;
  accumulated_pause: number;
  paused_at: string | null;
};

export type LeaderboardEntry = {
  rank: number;
  name: string;
  score: number;
  is_ready: boolean;
};

export type QuizState = {
  question: { type: string; question: string } | null;
  timer: TimerData | null;
  leaderboard: LeaderboardEntry[];
  answer: string | null; // la vraie réponse, révélée par l'admin
  answerStatus: "correct" | "incorrect" | "no_life" | null;
  readyCount: number | null;
  error: string | null;
  eventID: number; // incrémenté à chaque message, utile pour déclencher des useEffect
};

export const initialQuizState: QuizState = {
  question: null,
  timer: null,
  leaderboard: [],
  answer: null,
  answerStatus: null,
  readyCount: null,
  error: null,
  eventID: 0,
};

export type IncomingMessage = { type: string; message: unknown };
export type QuizAction = { type: "MESSAGE"; payload: IncomingMessage };