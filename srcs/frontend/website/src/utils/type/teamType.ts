export type teamT = {
	id: number,
	name: string,
	score: number,
	rank: number,
	is_ready: boolean,
	is_qualified: boolean
}

export const defaultTeam: teamT = {
	id: 0,
	name: "",
	score: 0,
	rank: 0,
	is_ready: false,
	is_qualified: false
}