import { useState } from "react";
import GameRules from "./GameRules";
import ListTeam from "./ListTeam";

export default function QuizInformations() {
  const [hasClicked, setHasClicked] = useState<boolean>(false);
  const [buttonMessage, setButtonMessage] = useState<string>("Prêts ?");


  function handleReady() {
    //TODO: for the back -> make this function to update ready status of the team
    setButtonMessage("Nous sommes prêts !");
    setHasClicked(true);
  }

  return (
    <div className="page-content grid grid-cols-3 gap-10 py-4" >
      <ListTeam isInfo={true} />
      <div className="col-span-2 flex flex-col">
        <GameRules />
        <div className="flex justify-center items-center flex-1">
          <button className={"btn bg-success text-success-content" + (hasClicked ? " btn-disabled" : "")} onClick={handleReady}>{buttonMessage}</button>
        </div>
      </div>
    </div>
  );
}