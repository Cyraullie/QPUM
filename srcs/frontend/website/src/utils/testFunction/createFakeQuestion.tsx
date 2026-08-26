import type { questionT } from "../type/questionType";

export function createFakeQuestion(): questionT[] {
  return [
    {
      id: 0,
      question: "Je sais pas ?",
      answer: "Moi non plus"
    },
    {
      id: 1,
      question: "Comment tu t'appelles ?",
      answer: "Eude"
    },
    {
      id: 2,
      question: "Quel est ton âge ?",
      answer: "360 ans"
    },
    {
      id: 3,
      question: "De quelle couleur était le cheval blanc d'Henri IV ?",
      answer: "rouge"
    },
    {
      id: 4,
      question: "Poupidoup",
      answer: "palapap"
    },
    {
      id: 5,
      question: "blblblb",
      answer: "bilibili"
    }
  ];
}