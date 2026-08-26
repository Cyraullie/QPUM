import { useRef, type KeyboardEvent } from "react";
import { FaSearch } from "react-icons/fa";
import { createFakeTeam } from "../utils/testFunction/createFakeTeam";

export default function Team() {

  const showModalRef = useRef<HTMLDialogElement>(null);
  const confirmButtonRef = useRef<HTMLButtonElement>(null);
  const fakeTeam = createFakeTeam();
  const sortedTeam = fakeTeam.slice().sort((a, b) => a.rank - b.rank).slice(0, 5);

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
        <p className="flex justify-center">Tu n'as pas encore d'équipe.</p>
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
                <input type="search" required placeholder="Search" />
              </label>
            </div>
          </div>
          <div className="p-4 flex justify-center">
            <div className="w-80 bg-base-100 rounded-2xl">
              {sortedTeam.map((team) => {
                return (
                  <div className="flex justify-center">
                    <div className={"flex justify-between size-fit p-2 w-80" + (sortedTeam.indexOf(team) === 0 ? "" : " border-t-2 border-accent")}>
                      <p className="flex items-center p-2">{team.name}</p>
                      <button className="btn">Joindre</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}