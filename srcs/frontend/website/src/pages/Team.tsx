import { useRef, useState, type KeyboardEvent } from "react";
import { FaCheck, FaCrown, FaSearch } from "react-icons/fa";
import { createFakeTeam } from "../utils/testFunction/createFakeTeam";
import type { accountT } from "../utils/type/accountType";
import { FaXmark } from "react-icons/fa6";
import createFakePendingList from "../utils/testFunction/createFakePendingList";
import type { pendingT } from "../utils/type/pendingType";

export default function Team() {
  const confirmButtonRef = useRef<HTMLButtonElement>(null);
  const fakeTeam = createFakeTeam();
  const [name, setName] = useState<string>("");
  const nameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setName(e.target.value);
  };
  const fakePending: pendingT[] = createFakePendingList();
  const yourUser: accountT = {
    id: 0,
    username: "hey",
    email: "hi@hi.com",
    is_superuser: false,
    is_regie: false,
    team: null,
    // team: {
    //   name: "carotte",
    //   members: [
    //     {
    //       id: 1,
    //       member_id: 0,
    //       username: "cyraulliee",
    //       is_leader: true,
    //       is_pending: true
    //     },
    //     {
    //       id: 0,
    //       member_id: 1,
    //       username: "cyraullieeee",
    //       is_leader: false,
    //       is_pending: true
    //     },
    //     {
    //       id: 2,
    //       member_id: 2,
    //       username: "cyraullieeee",
    //       is_leader: false,
    //       is_pending: false
    //     },
    //     {
    //       id: 3,
    //       member_id: 3,
    //       username: "cyraullieeee",
    //       is_leader: false,
    //       is_pending: false
    //     },
    //     {
    //       id: 5,
    //       member_id: 4,
    //       username: "cyraullieeee",
    //       is_leader: false,
    //       is_pending: true
    //     },
    //   ]
    // },
    is_leader: true,
  }

  const searchedTeams = fakeTeam.filter((team) => {
    if (!name) return true;
    const lower = name.toLocaleLowerCase();
    return team.name.toLocaleLowerCase().includes(lower);
  });

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Enter") {
      confirmButtonRef.current?.click();
    }
  };

  function handleTeamCreation() {
    //TODO: for the back
    console.log("create team");
  }

  return (
    <div className="page-content">
      <div className="bordered bg-base-100 p-4 pb-8 mt-4">
        <h2>Ton équipe</h2>
        {yourUser.team ? (
          <div className="flex">
            <div className="w-1/2">
              <h3>Le nom de ton équipe</h3>
              <p className="text-center">{yourUser.team.name}</p>
            </div>
            <div className="w-1/2">
              <h3>Les membres de ton équipe</h3>
              <div className="w-full flex-col justify-center px-24">
                {yourUser.team.members.map((member: { id: number, username: string, is_leader: boolean }) => {
                  return (
                    <div className="flex items-center justify-between py-1">
                      <div className="w-full flex justify-center">{member.is_leader ? <FaCrown className="text-warning" /> : <div />}</div>
                      <p className="w-full text-center">{member.username}</p>
                      {yourUser.is_leader ?
                        <div className="w-full justify-center flex gap-2">
                          {member.is_leader ? null : (member.is_pending ? <button className="btn"><FaCheck /></button> : null)}
                          <button className="btn"><FaXmark /></button>
                        </div>
                        :
                        <div className="w-full py-1 flex justify-center">{yourUser.id === member.id ? <button className="btn"><FaXmark /></button> : <div className="py-4" />}</div>}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )
          :
          <div>
            <p className="flex justify-center">Tu n'as pas encore d'équipe.</p>
            {fakePending.length === 0 ?
              <p>Tu ne t'es inscrit.e à aucune équipe.</p>
              :
              <div className="px-4">
                <p>Voici celles auxquelles tu t'es inscrit.e.</p>
                <div className="px-4">
                  {
                    fakePending.map((pending) => {
                      return (
                        <li>{pending.name}</li>
                      );
                    })
                  }
                </div>
              </div>
            }
          </div>
        }
      </div>
      <div className="grid grid-cols-2">
        <div>
          <h2>Crée ton équipe!</h2>
          <p className="flex justify-center p-4">Choisis ton nom d'équipe et entre le dans le champ ci-dessous.</p>
          <div className="flex justify-center w-full py-2">
            <label className="input">
              <input
                type="text"
                placeholder="Ton nom d'équipe"
                onKeyDown={handleKeyDown}
              />
            </label>
            <button className="btn" ref={confirmButtonRef} onClick={handleTeamCreation}>Confirmer</button>
          </div>
        </div>
        <div>
          <h2>Trouve ton équipe!</h2>
          <div className="w-full flex justify-center">
            <div className="w-80">
              <label className="input">
                <FaSearch className="opacity-50" />
                <input
                  type="search"
                  placeholder="Chercher"
                  value={name}
                  onChange={nameChange}
                />
              </label>
            </div>
          </div>
          <div className="p-4 flex justify-center">
            <div className="w-80 bg-base-100 bordered">
              {searchedTeams.length > 0 ?
                (searchedTeams.slice(0, 5).map((team) => {
                  return (
                    <div className="flex justify-center">
                      <div className={"flex justify-between size-fit p-2 w-80" + (searchedTeams.indexOf(team) === 0 ? "" : " border-t-2 border-base-200")}>
                        <p className="flex items-center p-2">{team.name}</p>
                        <button className="btn">Joindre</button>
                      </div>
                    </div>
                  );
                }))
                :
                (<p className="p-2">Pas d'équipes.</p>)
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}