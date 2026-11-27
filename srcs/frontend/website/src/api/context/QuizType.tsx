export type TimerData = {
  status: string;
  duration_seconds: number;
  started_at: string | null;
  accumulated_pause: number;
  paused_at: string | null;
  server_now_ms: number;
};

export type LeaderboardEntry = {
  rank: number;
  name: string;
  score: number;
  is_ready: boolean;
  is_qualified: boolean;
  streak: number;
};

export type TeamRank = {
  rank: number;
  name: string;
  score: number;
  is_ready: boolean;
  is_qualified: boolean;
  streak: number;
};

export type LeaderboardData = {
  leaderboard: LeaderboardEntry[];
  team_rank: TeamRank | null;
};

export type QualifyData = {
  team_id: number;
  name: string;
  score: number;
};

export type ComplainData = {
  complain: "question_false" | "answer_right";
  wrong_answers?: string[];
  username: string;
  game_team: {
    id: number;
    game_id: number;
    team_id: number;
    team_name: string;
    is_ready: boolean;
    life: number;
    score: number;
  };
};

export type RevealedAnswer = {
  id: number;
  answer: string;
};

export type QuizState = {
  question: {
    type: string;
    question: string;
    counter_question: number;
    total_questions: number;
    actual_question: number;
  } | null;
  timer: TimerData | null;
  leaderboard: LeaderboardData;
  qualify: QualifyData[];
  life: number;
  complains: ComplainData[];
  answer: RevealedAnswer[] | null;
  answerStatus: "correct" | "incorrect" | "no_life" | null;
  readyCount: number | null;
  error: string | null;
  eventID: number; // incrémenté à chaque message, utile pour déclencher des useEffect
  answerEventId: number;
  gameStatus: string;
};

export const initialQuizState: QuizState = {
  question: null,
  timer: null,
  leaderboard: { leaderboard: [], team_rank: null },
  qualify: [],
  complains: [],
  answer: null,
  answerStatus: null,
  readyCount: null,
  error: null,
  life: 4,
  eventID: 0,
  answerEventId: 0,
  gameStatus: "O",
};

export type IncomingMessage = { type: string; message: unknown };
export type QuizAction = { type: "MESSAGE"; payload: IncomingMessage };
