export type teamT = {
  id: number,
  name: string,
  score: number,
  rank: number,
  ready: boolean
}

export const defaultTeam: teamT = {
  id: 0,
  name: "",
  score: 0,
  rank: 0,
  ready: false
}