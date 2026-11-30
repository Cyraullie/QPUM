import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { FaCheck, FaCrown, FaSearch } from "react-icons/fa";
import type { accountT } from "../utils/type/accountType";
import { FaXmark } from "react-icons/fa6";
import type { pendingT } from "../utils/type/pendingType";
import {
  acceptPlayer,
  createTeam,
  getPendingTeams,
  getTeamsList,
  joinTeam,
  kickPlayer,
  leaveTeam,
} from "../api/team";
import type { teamT } from "../utils/type/teamType";
import { getCurrentUser } from "../api/auth";
import { NavLink } from "react-router-dom";

type memberT = {
  id: number;
  member_id: number;
  username: string;
  is_leader: boolean;
  is_pending: boolean;
};

export default function Team() {
  const [yourAccount, setYourAccount] = useState<accountT | null>(null);
  const [teams, setTeams] = useState<teamT[] | []>([]);
  const [teamsPending, setTeamsPending] = useState<teamT[] | []>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const confirmButtonRef = useRef<HTMLButtonElement>(null);
  const [name, setName] = useState<string>("");
  const [createName, setCreateName] = useState<string>("");
  const nameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setName(e.target.value);
  };

  const searchedTeams = teams.filter((team) => {
    if (!name) return true;
    const lower = name.toLocaleLowerCase();
    return team.name.toLocaleLowerCase().includes(lower);
  });

  const handleKeyDownCreate = (event: KeyboardEvent) => {
    if (event.key === "Enter") {
      confirmButtonRef.current?.click();
    }
    if (!(event.key >= 'A' && event.key <= 'Z' || event.key >= 'a' && event.key <= 'z' || event.key >= '0' && event.key <= '9'))
      event.preventDefault();
  };

  const handleKeyDownFind = (event: KeyboardEvent) => {
    if (event.key === "Enter") {
      confirmButtonRef.current?.click();
    }
    if (!(event.key >= 'A' && event.key <= 'Z' || event.key >= 'a' && event.key <= 'z' || event.key >= '0' && event.key <= '9'))
      event.preventDefault();
  };

  async function handleTeamCreation() {
    await createTeam(createName);
    loadTeams();
  }

  async function handleAcceptMember(member: memberT) {
    await acceptPlayer(member.member_id);
    loadTeams();
  }

  async function handleKickMember(member: memberT) {
    await kickPlayer(member.member_id);
    loadTeams();
  }

  async function handleLeaveMember() {
    await leaveTeam();
    loadTeams();
  }

  async function handleJoinTeam(team_id: number) {
    await joinTeam(team_id);
    loadTeams();
  }

  async function loadTeams() {
    try {
      setError("");
      const data = await getTeamsList();
      setTeams(data);
      const dataPending = await getPendingTeams();
      setTeamsPending(dataPending);

      const dataAccount = await getCurrentUser();
      setYourAccount(dataAccount);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTeams();
  }, []);

  if (loading) {
    return (
      <div className="page-content">
        <p>Chargement...</p>
      </div>
    );
  }

  if (error || !teams) {
    return (
      <div className="page-content">
        <p>Impossible de charger la liste des teams</p>
      </div>
    );
  }

  return (
    <div className="page-content">
      <div className="bordered bg-base-100 p-4 pb-8 mt-4">
        <h2>Ton équipe</h2>
        {yourAccount?.team ? (
          <div className="flex">
            <div className="w-1/2">
              <div className="w-full">
                <h3>Le nom de ton équipe</h3>
                <p className="text-center">{yourAccount?.team.name}</p>
              </div>
            </div>
            <div className="w-1/2">
              <h3>Les membres de ton équipe</h3>
              <div className="w-full flex-col justify-center px-24">
                {yourAccount?.team.members.map((member: memberT) => {
                  return (
                    <>
                      <div className="flex items-center justify-between py-1">
                        <div className="w-full flex justify-center">
                          {member.is_leader ? (
                            <FaCrown className="text-warning" />
                          ) : (
                            <div />
                          )}
                        </div>
                        <p className="w-full text-center">{member.username}</p>
                        {yourAccount?.is_leader ? (
                          <div className="w-full justify-center flex gap-2">
                            {member.is_leader ? (
                              <button
                                className="btn"
                                onClick={handleLeaveMember}
                              >
                                <FaXmark /> leave
                              </button>
                            ) : member.is_pending ? (
                              <>
                                <button
                                  className="btn"
                                  onClick={() => handleAcceptMember(member)}
                                >
                                  <FaCheck />
                                </button>
                                <button
                                  className="btn"
                                  onClick={() => handleKickMember(member)}
                                >
                                  <FaXmark />
                                </button>
                              </>
                            ) : (
                              <button
                                className="btn"
                                onClick={() => handleKickMember(member)}
                              >
                                <FaXmark />
                              </button>
                            )}
                          </div>
                        ) : (
                          <div className="w-full py-1 flex justify-center">
                            {yourAccount?.id === member.id ? (
                              <button
                                className="btn"
                                onClick={handleLeaveMember}
                              >
                                <FaXmark /> leave
                              </button>
                            ) : (
                              <div className="py-4" />
                            )}
                          </div>
                        )}
                      </div>
                    </>
                  );
                })}

                <div className="mt-4 rounded-lg border border-warning bg-warning/10 p-3">
                  <p className="text-sm">
                    <strong>⚠️ Attention :</strong> Une équipe doit compter au
                    minimum 3 membres acceptés pour participer aux sessions. Si
                    elle passe sous ce seuil, elle sera automatiquement
                    désinscrite de toutes les sessions auxquelles elle était
                    inscrite.
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div>
            <p className="flex justify-center">Tu n'as pas encore d'équipe.</p>
            {teamsPending.length === 0 ? (
              <p>Tu ne t'es inscrit.e à aucune équipe.</p>
            ) : (
              <div className="px-4">
                <p>
                  Voici celles auxquelles tu t'es inscrit.e. Attends que le
                  leader t'accepte.
                </p>
                <div className="px-4">
                  {teamsPending.map((pending: pendingT) => {
                    return (
                      <div key={pending.id} className="flex items-center gap-2">
                        <li>{pending.name}</li>
                        <button className="btn" onClick={handleLeaveMember}>
                          <FaXmark />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
      <div className="grid grid-cols-2 gap-8">
        <div>
          <div className="pt-3">
            <h2>Crée ton équipe!</h2>
            <p className="flex justify-center py-2">
              Choisis ton nom d'équipe et entre le dans le champ ci-dessous.
            </p>
            <div className="flex justify-center w-full py-2">
              <label className="input">
                <input
                  type="text"
                  maxLength={30}
                  placeholder="Ton nom d'équipe"
                  onKeyDown={handleKeyDownCreate}
                  onChange={(e) => setCreateName(e.target.value)}
                  value={createName}
                />
              </label>
              <button
                className="btn"
                ref={confirmButtonRef}
                onClick={handleTeamCreation}
              >
                Confirmer
              </button>
            </div>
          </div>
          <div className="pt-4">
            <h2>Inscription aux sessions</h2>
            <p className="text-center pb-4">
              Une fois que tu as ton équipe, va t'inscrire aux sessions dans le
              planning !
            </p>
            <div className="flex justify-center pb-8">
              <NavLink to="/quiz" className="btn">
                <p>S'inscrire dans l'onglet quiz</p>
              </NavLink>
            </div>
          </div>
        </div>
        <div className="pt-3">
          <h2>Trouve ton équipe!</h2>
          <div className="w-full flex justify-center">
            <div className="w-80">
              <label className="input">
                <FaSearch className="opacity-50" />
                <input
                  type="search"
                  placeholder="Chercher"
                  onKeyDown={handleKeyDownFind}
                  value={name}
                  onChange={nameChange}
                />
              </label>
            </div>
          </div>
          <div className="w-full">
            <p className="pt-4 flex justify-center">
              Quelques suggestions d'équipes
            </p>
          </div>
          <div className="p-4 flex justify-center">
            <div className="w-80 bg-base-100 bordered">
              {searchedTeams.length > 0 ? (
                searchedTeams?.slice(0, 5).map((team) => {
                  return (
                    <div className="flex justify-center">
                      <div
                        className={
                          "flex justify-between size-fit p-2 w-80" +
                          (searchedTeams.indexOf(team) === 0
                            ? ""
                            : " border-t-2 border-base-200")
                        }
                      >
                        <p className="flex items-center p-2">
                          {team.name} {team.nb_members} / 4
                        </p>
                        <button
                          className="btn"
                          disabled={team.is_member}
                          onClick={() => handleJoinTeam(team.id)}
                        >
                          Joindre
                        </button>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="p-2">Pas d'équipes.</p>
              )}
            </div>
          </div>
          <div className="w-full pb-4">
            <h3>Lien discord</h3>
            <p className="text-center">
              Vous ne vous connaissez pas au sein de l'équipe ou vous n'avez pas
              d'équipe ? Cliquez sur le bouton ci-dessous pour rejoindre le
              discord des équipes QPUM.
            </p>
            <div className="w-full flex justify-center">
              <a
                className="btn md:max-xl:max-w-30 h-auto my-4 p-2 whitespace-normal"
                href="https://discord.gg/UEG9bnDaGQ"
                target="_blank"
                rel="noopener noreferrer"
              >
                <p>Lien discord</p>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
