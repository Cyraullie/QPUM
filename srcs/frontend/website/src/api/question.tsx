import { apiRequest } from "./api";

export function getQuestionList() {
  return apiRequest("/questions/", {
    method: "GET",
  });
}

export function createQuestion(
  pool_id: number,
  question: string,
  type: string,
  answers: { answer: string }[],
) {
  return apiRequest("/questions/", {
    method: "POST",
    body: JSON.stringify({
      question,
      type,
      pool_id,
      answers,
    }),
  });
}

export function delQuestion(question_id: number) {
  return apiRequest("/questions/" + question_id + "/delete/", {
    method: "DELETE",
  });
}

export function updateQuestion(
  question_id: number,
  question?: string,
  answers?: { id?: number; answer: string }[],
  type?: string,
) {
  return apiRequest("/questions/" + question_id + "/update/", {
    method: "PATCH",
    body: JSON.stringify({
      ...(question !== undefined && { question }),
      ...(answers !== undefined && { answers }),
      ...(type !== undefined && { type }),
    }),
  });
}
