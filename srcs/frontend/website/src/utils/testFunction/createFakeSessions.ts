import type { sessionT } from "../type/sessionType";

export default function createFakeSessions(): sessionT[] {
  return [
    {
      id: 0,
      start: "13:00",
      end: "14:00",
      max_teams: 50,
      nb_teams: 50,
      status: "idk",
      room: "Le studio d'Alex",
      code: "C4C4",
      registered: false,
      pools: [1]
    },
    {
      id: 1,
      start: "13:00",
      end: "14:00",
      max_teams: 70,
      nb_teams: 67,
      status: "idk",
      room: "La chambre du frère à kiki",
      code: "B1T3",
      registered: false,
      pools: [0, 1, 2]
    },
    {
      id: 2,
      start: "14:00",
      end: "15:00",
      max_teams: 80,
      nb_teams: 69,
      status: "idk",
      room: "La chambre à Cyril",
      code: "PR0UT",
      registered: true,
      pools: [0, 1, 2]
    },
    {
      id: 3,
      start: "15:00",
      end: "16:00",
      max_teams: 50,
      nb_teams: 42,
      status: "idk",
      room: "La chambre de bourgeoise à Dana",
      code: "CR0TT3",
      registered: false,
      pools: [0, 1, 2]
    },
    {
      id: 4,
      start: "16:00",
      end: "17:00",
      max_teams: 50,
      nb_teams: 50,
      status: "idk",
      room: "Asgard",
      code: "P1P1",
      registered: false,
      pools: [2, 3, 4]
    },
    {
      id: 5,
      start: "17:00",
      end: "18:00",
      max_teams: 700,
      nb_teams: 666,
      status: "idk",
      room: "Foundation",
      code: "C0N",
      registered: false,
      pools: [4, 5, 6]
    },
  ];
}
