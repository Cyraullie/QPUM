import { FaCheck } from "react-icons/fa";
import type { teamT } from "../../utils/type/teamType";
import { FaXmark } from "react-icons/fa6";

export default function ListTeam({ isInfo }: { isInfo: boolean }) {
  const yourTeam: teamT = {
    id: 0,
    name: "carotte",
    score: 34,
    rank: 5,
    ready: false
  }
  const teams: teamT[] = [
    {
      id: 0,
      name: "carotte",
      score: 34,
      rank: 5,
      ready: false
    },
    {
      id: 1,
      name: "courgette",
      score: 46,
      rank: 3,
      ready: false
    },
    {
      id: 2,
      name: "concombre",
      score: 19,
      rank: 7,
      ready: false
    },
    {
      id: 3,
      name: "courge",
      score: 45,
      rank: 4,
      ready: false
    },
    {
      id: 4,
      name: "cucurbitacé",
      score: 3,
      rank: 11,
      ready: false
    },
    {
      id: 5,
      name: "carotte1",
      score: 32,
      rank: 6,
      ready: false
    },
    {
      id: 6,
      name: "courgette1",
      score: 49,
      rank: 2,
      ready: false
    },
    {
      id: 7,
      name: "concombre1",
      score: 13,
      rank: 8,
      ready: true
    },
    {
      id: 8,
      name: "courge1",
      score: 75,
      rank: 1,
      ready: true
    },
    {
      id: 9,
      name: "cucurbitacé1",
      score: 5,
      rank: 10,
      ready: false
    },
    {
      id: 10,
      name: "cucurbitacé2",
      score: 6,
      rank: 9,
      ready: false
    },
  ]
  const sortedTeams = teams.slice().sort((a, b) => a.rank - b.rank).slice(0, 10);

  return (
    <div className="flex flex-col h-full">
      <div className="max-flex-1 border border-accent rounded-2xl mb-4 bg-base-100">
        {sortedTeams.map((team, index) => {
          return (
            <div className="flex p-4" key={index}>
              <div className="flex w-full justify-start">{team.rank}</div>
              <div className="flex w-full justify-center">{team.name}</div>
              {isInfo ?
                <div className="flex w-full justify-end items-center">{team.ready ? <FaCheck className="inline text-success" /> : <FaXmark className="inline text-error size-6" />}</div> //TODO: centrer ça
                :
                <div className="flex w-full justify-end">{team.score}</div>
              }
            </div>
          );
        })
        }
      </div>
      <div className="flex border border-accent rounded-2xl p-4 justify-between bg-primary">
        <div className="flex w-full justify-start">{yourTeam.rank}</div>
        <div className="flex w-full justify-center">{yourTeam.name}</div>
        {isInfo ?
          <div className="flex w-full justify-end items-center">{yourTeam.ready ? <FaCheck className="inline text-success" /> : <FaXmark className="inline text-error" scale={1.5} />}</div>
          :
          <div className="flex w-full justify-end size-6">{yourTeam.score}</div>
        }
      </div>
    </div>
  );
}