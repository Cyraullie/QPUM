import type { answerT } from "./answerType";

export type questionT = {
  id: number;
  question: string;
  answers: answerT[];
  type: string;
};
