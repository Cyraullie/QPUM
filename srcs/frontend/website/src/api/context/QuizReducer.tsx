import {
  type QuizState,
  type ComplainData,
  type IncomingMessage,
  type RevealedAnswer,
} from "./QuizType";

export type QuizAction =
  | { type: "MESSAGE"; payload: IncomingMessage }
  | {
      type: "REMOVE_COMPLAIN";
      payload: { username: string; complain: string };
    };

export function quizReducer(state: QuizState, action: QuizAction): QuizState {
  if (action.type === "REMOVE_COMPLAIN") {
    return {
      ...state,
      complains: state.complains.filter(
        (c) =>
          !(
            c.username === action.payload.username &&
            c.complain === action.payload.complain
          ),
      ),
    };
  }
  if (action.type !== "MESSAGE") return state;

  const { type, message } = action.payload;
  const base = { ...state, eventID: state.eventID + 1 };

  switch (type) {
    case "question":
      return {
        ...base,
        question: message as QuizState["question"],
        answer: null,
        answerStatus: null,
        complains: [],
      };
    case "timer":
      return { ...base, timer: message as QuizState["timer"] };
    case "leaderboard":
      return { ...base, leaderboard: message as QuizState["leaderboard"] };
    case "answer":
      return { ...base, answer: message as RevealedAnswer[] };
    case "qualify":
      return { ...base, qualify: message as QuizState["qualify"] };
    case "correct":
      return {
        ...base,
        answerStatus: "correct",
        answerEventId: state.answerEventId + 1,
      };
    case "incorrect":
      return {
        ...base,
        answerStatus: "incorrect",
        answerEventId: state.answerEventId + 1,
      };
    case "no_life":
      return {
        ...base,
        answerStatus: "no_life",
        answerEventId: state.answerEventId + 1,
      };
    case "ready":
      return { ...base, readyCount: message as number };
    case "status":
      return { ...base, gameStatus: message as QuizState["gameStatus"] };
    case "life":
      return { ...base, life: message as number };
    case "error":
      return { ...base, error: message as string };
    case "complain": {
      const complain = message as ComplainData;
      // évite les doublons si un joueur clique deux fois sur la même réclamation
      const alreadyThere = state.complains.some(
        (c) =>
          c.username === complain.username && c.complain === complain.complain,
      );
      if (alreadyThere) return base;
      return { ...base, complains: [...state.complains, complain] };
    }
    default:
      return base;
  }
}
