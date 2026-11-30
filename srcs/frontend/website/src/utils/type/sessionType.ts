export type sessionT = {
  id: number;
  start: string;
  end: string;
  max_teams: number;
  nb_teams: number;
  status: string;
  room: string;
  code: string;
  registered: boolean;
  pools: number[];
};
