import { FaCheck } from "react-icons/fa";
import { FaXmark } from "react-icons/fa6";
import type { LeaderboardData } from "../../api/context/QuizType";

export default function ListTeam({
  isInfo,
  superuser,
  regie,
  leaderboard,
  readyCount,
}: {
  isInfo: boolean;
  superuser: boolean;
  regie: boolean;
  leaderboard: LeaderboardData | null;
  readyCount: number | null;
}) {
  const yourTeam = leaderboard?.team_rank;
  const sortedTeams = leaderboard?.leaderboard
    ?.slice()
    .sort((a, b) => a.rank - b.rank)
    .slice(0, 10);
  const counter = readyCount;

  return (
    <div className="flex flex-col h-full">
      {(superuser || regie) && isInfo ? (
        <p className="p-2">
          Nombre d'équipes prêtes : {counter}/{leaderboard?.leaderboard?.length}
        </p>
      ) : null}
      {!isInfo ? (
        <div className="flex p-4 justify-between">
          <div className="flex w-full">rang</div>
          <div className="flex w-full">nom</div>
          <div className="flex w-full">score</div>
          <div className="flex w-full">streak</div>
        </div>
      ) : null}
      <div className="max-flex-1 bordered mb-4 bg-base-100">
        {sortedTeams?.map((team, index) => {
          return (
            <div
              className={
                "flex p-4" +
                (team.name === yourTeam?.name && !superuser && !regie
                  ? " bg-accent text-accent-content " +
                    (index == 0
                      ? "rounded-t-2xl"
                      : index == 1
                        ? "rounded-b-2xl"
                        : "")
                  : "") +
                (isInfo
                  ? " "
                  : index === 0 || index === 1
                    ? team.name === yourTeam?.name
                      ? " bg-warning text-warning-content"
                      : " text-warning"
                    : "")
              }
              key={index}
            >
              <div className="flex w-full justify-start">{team.rank}</div>
              <div className="flex w-full justify-center">{team.name}</div>
              {isInfo ? (
                <div className="flex w-full justify-end items-center">
                  {team.is_ready ? (
                    <FaCheck className="inline bg-success rounded-2xl p-1 h-6 w-6" />
                  ) : (
                    <FaXmark className="inline bg-error p-1 rounded-2xl h-6 w-6" />
                  )}
                </div>
              ) : (
                <div className="flex w-full justify-end">{team.score}</div>
              )}
              <div className="flex w-full justify-end size-6">
                {team.streak}
              </div>
            </div>
          );
        })}
      </div>
      {superuser || regie ? null : (
        <div
          className={
            "flex bordered p-4 justify-between" +
            (isInfo
              ? " bg-accent text-accent-content"
              : yourTeam?.rank == 1 || yourTeam?.rank == 2
                ? " bg-warning text-warning-content"
                : " bg-accent text-accent-content")
          }
        >
          <div className="flex w-full justify-start">{yourTeam?.rank}</div>
          <div className="flex w-full justify-center">{yourTeam?.name}</div>
          {isInfo ? (
            <div className="flex w-full justify-end items-center">
              {yourTeam?.is_ready ? (
                <FaCheck className="inline bg-success rounded-2xl p-1 h-6 w-6" />
              ) : (
                <FaXmark
                  className="inline bg-error p-1 rounded-2xl h-6 w-6"
                  scale={1.5}
                />
              )}
            </div>
          ) : (
            <div className="flex w-full justify-end size-6">
              {yourTeam?.score}
            </div>
          )}
          <div className="flex w-full justify-end size-6">
            {yourTeam?.streak}
          </div>
        </div>
      )}
    </div>
  );
}
