import type { pendingT } from "../type/pendingType";

export default function createFakePendingList(): pendingT[] {
  return [
    {
      id: 0,
      name: "cacahouète"
    },
    {
      id: 1,
      name: "chaussures"
    },
    {
      id: 2,
      name: "chaussettes"
    },
  ];
}