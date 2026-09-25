export type accountT = {
  id: number,
  username: string,
  email: string,
  is_superuser: boolean,
  team: {
    name: string,
    members: {
      id: number,
      username: string,
      is_leader: boolean,
      is_pending: boolean,
    }[]
  } | null,
  is_leader: boolean
}