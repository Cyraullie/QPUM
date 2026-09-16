import { useRef, useState, type KeyboardEvent } from "react";
import { FaSearch } from "react-icons/fa";
import { createFakeTeam } from "../utils/testFunction/createFakeTeam";
import type { teamT } from "../utils/type/teamType";

export default function Team() {
  const confirmButtonRef = useRef<HTMLButtonElement>(null);
  const fakeTeam = createFakeTeam();
  const [name, setName] = useState<string>("");
  const nameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setName(e.target.value);
  };
  const yourTeam: teamT = {
    id: 0,
    name: "carotte",
    score: 34,
    rank: 5,
    ready: false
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
  }

  return (
    <div className="page-content">
      <div className="w-full">
        <h1>Ton équipe</h1>
        {/* <p className="flex justify-center">Tu n'as pas encore d'équipe.</p> */}
        <div className="bordered bg-base-100 grid grid-cols-2">
          <div className="text-center">
            <h2>Nom de ton équipe</h2>
            <p>{yourTeam.name}</p>
          </div>
          <div className="text-center">
            <h2>Membres de ton équipe</h2>
            <p>IDK</p>
          </div>
        </div>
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
            <button className="btn" onClick={handleTeamCreation}>Confirmer</button>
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