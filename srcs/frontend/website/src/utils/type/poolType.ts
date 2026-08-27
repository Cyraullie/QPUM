import { defaultQuestion, type questionT } from "./questionType"

export type poolT = {
	id: number,
	questions: questionT[]
}

// export const defaultPool: poolT = {
//   id: 0,
//   questions: [defaultQuestion]
// }