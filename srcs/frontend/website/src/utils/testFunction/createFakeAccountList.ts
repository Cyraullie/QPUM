import type { accountT } from "../type/accountType";

export default function createFakeAccountList(): accountT[] {
  return [
    {
      id: 0,
      username: "cyraulliee",
      email: "cyraulliee@example.com",
      is_superuser: false,
      is_regie: false,
      team: {
        name: "meh",
        members: [
          {
            id: 3,
            member_id: 0,
            username: "cyraulliee",
            is_leader: true,
            is_pending: false
          },
          {
            id: 6,
            member_id: 1,
            username: "cyraullieeee",
            is_leader: false,
            is_pending: false
          }
        ],
        is_qualified: true,
      },
      is_leader: true
    },
    {
      id: 1,
      username: "cyraulliee",
      email: "cyraulliee@example.com",
      is_superuser: false,
      is_regie: false,
      team: {
        name: "meh",
        members: [
          {
            id: 3,
            member_id: 0,
            username: "cyraulliee",
            is_leader: true,
            is_pending: false,
          },
          {
            id: 6,
            member_id: 1,
            username: "cyraullieeee",
            is_leader: false,
            is_pending: false
          }
        ],
        is_qualified: true,
      },
      is_leader: true
    },
    {
      id: 2,
      username: "cyraulliee",
      email: "cyraulliee@example.com",
      is_superuser: false,
      is_regie: false,
      team: {
        name: "meh",
        members: [
          {
            id: 3,
            member_id: 0,
            username: "cyraulliee",
            is_leader: true,
            is_pending: true,
          },
          {
            id: 6,
            member_id: 1,
            username: "cyraullieeee",
            is_leader: false,
            is_pending: false
          }
        ],
        is_qualified: false,
      },
      is_leader: true
    },
    {
      id: 3,
      username: "cyraulliee",
      email: "cyraulliee@example.com",
      is_superuser: false,
      is_regie: false,
      team: {
        name: "meh",
        members: [
          {
            id: 3,
            member_id: 0,
            username: "cyraulliee",
            is_leader: true,
            is_pending: false
          },
          {
            id: 6,
            member_id: 1,
            username: "cyraullieeee",
            is_leader: false,
            is_pending: false
          }
        ],
        is_qualified: false,
      },
      is_leader: true
    },
    {
      id: 4,
      username: "cyraullie",
      email: "cyraullie@example.com",
      is_superuser: true,
      is_regie: false,
      team: null,
      is_leader: false
    },
    {
      id: 5,
      username: "cyraullieee",
      email: "cyraullieee@example.com",
      is_superuser: false,
      is_regie: false,
      team: {
        name: "meh",
        members: [
          {
            id: 3,
            member_id: 0,
            username: "cyraulliee",
            is_leader: true,
            is_pending: true
          },
          {
            id: 6,
            member_id: 1,
            username: "cyraullieeee",
            is_leader: false,
            is_pending: false
          }
        ],
        is_qualified: true,
      },
      is_leader: false
    },
    {
      id: 6,
      username: "cyraullieeee",
      email: "cyraullieeee@example.com",
      is_superuser: false,
      is_regie: false,
      team: null,
      is_leader: false
    },
    {
      id: 7,
      username: "cyraullieeeee",
      email: "cyraullieeeee@example.com",
      is_superuser: true,
      is_regie: false,
      team: null,
      is_leader: false
    }
  ];
}