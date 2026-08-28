import type { poolT } from "../type/poolType";
import { createFakeQuestion } from "./createFakeQuestion";

export default function createFakePoolList(): poolT[] {
	return [
		{
			id: 0,
			questions: createFakeQuestion()
		},
		{
			id: 1,
			questions: createFakeQuestion()
		},
		{
			id: 2,
			questions: createFakeQuestion()
		},
		{
			id: 3,
			questions: createFakeQuestion()
		},
		{
			id: 4,
			questions: createFakeQuestion()
		},
		{
			id: 5,
			questions: createFakeQuestion()
		},
		{
			id: 6,
			questions: createFakeQuestion()
		},
	]
}