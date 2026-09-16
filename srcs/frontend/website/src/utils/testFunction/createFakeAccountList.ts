import type { accountT } from "../type/accountType";

export default function createFakeAccountList(): accountT[] {
  return [
    {
      id: 0,
      username: "cyraulliee",
      email: "cyraulliee@example.com",
      is_superuser: false,
      team: {
        name: "meh",
        members: [
          {
            id: 3,
            username: "cyraulliee",
            is_leader: true
          },
          {
            id: 6,
            username: "cyraullieeee",
            is_leader: false
          }
        ],
      },
      is_leader: true
    },
    {
      id: 1,
      username: "cyraulliee",
      email: "cyraulliee@example.com",
      is_superuser: false,
      team: {
        name: "meh",
        members: [
          {
            id: 3,
            username: "cyraulliee",
            is_leader: true
          },
          {
            id: 6,
            username: "cyraullieeee",
            is_leader: false
          }
        ],
      },
      is_leader: true
    },
    {
      id: 2,
      username: "cyraulliee",
      email: "cyraulliee@example.com",
      is_superuser: false,
      team: {
        name: "meh",
        members: [
          {
            id: 3,
            username: "cyraulliee",
            is_leader: true
          },
          {
            id: 6,
            username: "cyraullieeee",
            is_leader: false
          }
        ],
      },
      is_leader: true
    },
    {
      id: 3,
      username: "cyraulliee",
      email: "cyraulliee@example.com",
      is_superuser: false,
      team: {
        name: "meh",
        members: [
          {
            id: 3,
            username: "cyraulliee",
            is_leader: true
          },
          {
            id: 6,
            username: "cyraullieeee",
            is_leader: false
          }
        ],
      },
      is_leader: true
    },
    {
      id: 4,
      username: "cyraullie",
      email: "cyraullie@example.com",
      is_superuser: true,
      team: null,
      is_leader: false
    },
    {
      id: 5,
      username: "cyraullieee",
      email: "cyraullieee@example.com",
      is_superuser: false,
      team: {
        name: "meh",
        members: [
          {
            id: 3,
            username: "cyraulliee",
            is_leader: true
          },
          {
            id: 6,
            username: "cyraullieeee",
            is_leader: false
          }
        ],
      },
      is_leader: false
    },
    {
      id: 6,
      username: "cyraullieeee",
      email: "cyraullieeee@example.com",
      is_superuser: false,
      team: null,
      is_leader: false
    },
    {
      id: 7,
      username: "cyraullieeeee",
      email: "cyraullieeeee@example.com",
      is_superuser: true,
      team: null,
      is_leader: false
    }
  ];
}