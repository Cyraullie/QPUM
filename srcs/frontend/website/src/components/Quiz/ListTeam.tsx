import { FaCheck } from "react-icons/fa";
import type { teamT } from "../../utils/type/teamType";
import { FaXmark } from "react-icons/fa6";
import { createFakeTeam } from "../../utils/testFunction/createFakeTeam";

export default function ListTeam({ isInfo }: { isInfo: boolean }) {
  const yourTeam: teamT = {
    id: 0,
    name: "carotte",
    score: 34,
    rank: 5,
    ready: false,
    qualified: false,
  }
  const fakeTeam = createFakeTeam();

  const sortedTeams = fakeTeam.slice().sort((a, b) => a.rank - b.rank).slice(0, 10);

  return (
    <div className="flex flex-col h-full">
      <div className="max-flex-1 bordered mb-4 bg-base-100">
        {sortedTeams.map((team, index) => {
          return (
            <div className={"flex p-4" +
              (team.name === yourTeam.name ? " bg-accent text-accent-content" : "") +
              (isInfo ? " bg-accent text-accent-content" :
                (team.qualified ?
                  (team.name === yourTeam.name ?
                    " bg-warning text-warning-content"
                    :
                    " text-warning")
                  : ""))}
              key={index}
            >
              <div className="flex w-full justify-start">{team.rank}</div>
              <div className="flex w-full justify-center">{team.name}</div>
              {isInfo ?
                <div className="flex w-full justify-end items-center">{team.ready ? <FaCheck className="inline bg-success rounded-2xl p-1 h-6 w-6" /> : <FaXmark className="inline bg-error p-1 rounded-2xl h-6 w-6" />}</div>
                :
                <div className="flex w-full justify-end">{team.score}</div>
              }
            </div>
          );
        })
        }
      </div>
      <div className={"flex bordered p-4 justify-between" +
        (isInfo ?
          " bg-accent text-accent-content"
          :
          (yourTeam.qualified ? " bg-warning text-warning-content"
            : " bg-accent text-accent-content"))
      }>
        <div className="flex w-full justify-start">{yourTeam.rank}</div>
        <div className="flex w-full justify-center">{yourTeam.name}</div>
        {isInfo ?
          <div className="flex w-full justify-end items-center">{yourTeam.ready ? <FaCheck className="inline bg-success rounded-2xl p-1 h-6 w-6" /> : <FaXmark className="inline bg-error p-1 rounded-2xl h-6 w-6" scale={1.5} />}</div>
          :
          <div className="flex w-full justify-end size-6">{yourTeam.score}</div>
        }
      </div>
    </div>
  );
}
