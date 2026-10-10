import type { complainT } from "../type/complainType";

export default function createFakeComplaint(): complainT[] {
  return [
    {
      username: "meh",
      team: {
        id: 0,
        name: "mehTeam",
        is_valid: true
      },
      type: "questionFalse"
    },
    {
      username: "meh1",
      team: {
        id: 1,
        name: "mehTeam1",
        is_valid: true
      },
      type: "answerRight"
    },
    {
      username: "meh2",
      team: {
        id: 2,
        name: "mehTeam2",
        is_valid: true
      },
      type: "questionFalse"
    },
    {
      username: "meh3",
      team: {
        id: 3,
        name: "mehTeam3",
        is_valid: true
      },
      type: "questionFalse"
    },
    {
      username: "meh4",
      team: {
        id: 4,
        name: "mehTeam4",
        is_valid: true
      },
      type: "answerRight"
    },
    {
      username: "meh5",
      team: {
        id: 5,
        name: "mehTeam5",
        is_valid: true
      },
      type: "questionFalse"
    },
    {
      username: "meh2",
      team: {
        id: 2,
        name: "mehTeam2",
        is_valid: true
      },
      type: "questionFalse"
    },
    {
      username: "meh3",
      team: {
        id: 3,
        name: "mehTeam3",
        is_valid: true
      },
      type: "questionFalse"
    },
    {
      username: "meh4",
      team: {
        id: 4,
        name: "mehTeam4",
        is_valid: true
      },
      type: "answerRight"
    },
    {
      username: "meh5",
      team: {
        id: 5,
        name: "mehTeam5",
        is_valid: true
      },
      type: "questionFalse"
    }
  ];
}