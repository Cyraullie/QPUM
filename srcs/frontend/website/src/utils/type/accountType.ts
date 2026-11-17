export type accountT = {
  id: number;
  username: string;
  email: string;
  is_superuser: boolean;
  is_regie: boolean;
  team: {
    id: number;
    name: string;
    members: {
      id: number;
      member_id: number;
      username: string;
      is_leader: boolean;
      is_pending: boolean;
    }[];
    is_qualified: boolean;
  } | null;
  is_leader: boolean;
};
