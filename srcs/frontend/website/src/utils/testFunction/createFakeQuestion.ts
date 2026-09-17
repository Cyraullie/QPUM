import type { questionT } from "../type/questionType";

export function createFakeQuestion(): questionT[] {
	return [
		{
			id: 0,
			question: "Je sais pas ?",
			answer: "Moi non plus",
			type: "open"
		},
		{
			id: 1,
			question: "Comment tu t'appelles ?",
			answer: "Eude",
			type: "open"
		},
		{
			id: 2,
			question: "Quel est ton âge ?",
			answer: "360 ans",
			type: "open"
		},
		{
			id: 3,
			question: "De quelle couleur était le cheval blanc d'Henri IV ?",
			answer: "rouge",
			type: "open"
		},
		{
			id: 4,
			question: "Poupidoup",
			answer: "palapap",
			type: "open"
		},
		{
			id: 5,
			question: "blblblb",
			answer: "bilibili",
			type: "open"
		}
	];
}