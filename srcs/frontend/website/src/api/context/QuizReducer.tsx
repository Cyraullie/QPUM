import { type QuizState, type QuizAction } from "./QuizType";

export function quizReducer(state: QuizState, action: QuizAction): QuizState {
  if (action.type !== "MESSAGE") return state;

  const { type, message } = action.payload;
  const base = { ...state, eventID: state.eventID + 1 };

  switch (type) {
    case "question":
      // nouvelle question : on efface la réponse révélée précédente
      return { ...base, question: message as QuizState["question"], answer: null, answerStatus: null };
    case "timer":
      return { ...base, timer: message as QuizState["timer"] };
    case "leaderboard":
      return { ...base, leaderboard: message as QuizState["leaderboard"] };
    case "answer":
      return { ...base, answer: message as string };
    case "qualify":
      return { ...base, qualify: message as QuizState["qualify"] };
    case "correct":
      return { ...base, answerStatus: "correct" };
    case "incorrect":
      return { ...base, answerStatus: "incorrect" };
    case "no_life":
      return { ...base, answerStatus: "no_life" };
    case "ready":
      return { ...base, readyCount: message as number };
    case "error":
      return { ...base, error: message as string };
    default:
      return base;
  }
}