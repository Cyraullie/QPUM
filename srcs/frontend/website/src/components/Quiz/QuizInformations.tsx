import { useState } from "react";
import GameRules from "./GameRules";
import ListTeam from "./ListTeam";

export default function QuizInformations() {
  const [hasClicked, setHasClicked] = useState<boolean>(false);


  function handleReady() {
    //TODO: for the back -> make this function to update ready status of the team
    setHasClicked(true);
  }

  return (
    <div className="page-content grid grid-cols-3 gap-10 py-4" >
      <ListTeam isInfo={true} />
      <div className="col-span-2 flex flex-col">
        <GameRules />
        <div className="flex justify-center items-center flex-1 flex-col">
          <p className="text-center p-4">Êtes-vous prêts ? Cliquez ci-dessous !</p>
          <button className={"btn " + (hasClicked ? " btn-disabled" : "")} onClick={handleReady}>Cliquez ici !</button>
        </div>
      </div>
    </div>
  );
}