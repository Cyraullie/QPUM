import type { poolT } from "../../utils/type/poolType";
import createFakePoolList from "../../utils/testFunction/createFakePoolList";
import { useEffect, useState } from "react";
import { FaXmark } from "react-icons/fa6";
import { getQuestionList } from "../../api/question";

export default function NewSessionElmt() {
  //const pools: poolT[] = createFakePoolList();
  const [pools, setPools] = useState<poolT[] | null>(null)
  const [whichPool, setWhichPool] = useState<number>(1);
  const [valLimiter, setValLimiter] = useState<number>(1);
  const [selectedPools, setSelectedPools] = useState<poolT[]>([]);
  const [addingMsg, setAddingMsg] = useState<string>("");
  const [start, setStart] = useState<string>("");
  const [end, setEnd] = useState<string>("");
  const [room, setRoom] = useState<string>("");

  function handleChangeLimiter(e: number) {
    setValLimiter(e);
  }

  function handleAdding() {
    if (selectedPools.length < valLimiter) {
      console.log(whichPool);
      setSelectedPools([...selectedPools, pools[whichPool]]);
      setAddingMsg("");
    }
    else
      setAddingMsg("Il n'y a plus de places disponibles.");
  }

  useEffect(() => {
	async function loadPools() {
		
		const data = await getQuestionList();
		setPools(data);
		
	}
	loadPools()
  }, [])

  useEffect(() => {
    function settingPools() {
      if (valLimiter < selectedPools.length) {
        const temp = selectedPools.slice(0, valLimiter);
        setSelectedPools(temp);
      }
    }
    settingPools();
  }, [valLimiter])

  function handleCreateSession() {
    //TODO: for the back with start, end, room, selectedPools
  }

  return (
    <div className="bordered bg-base-100 mt-2 p-10">
      <div className="flex gap-10">
        <div className="w-full">
          <p className="pb-2">Choisis une heure de début :</p>
          <select className="select w-full" onChange={(e) => setStart(e.target.value)}>
            <option value={"13:00"}>13:00</option>
            <option value={"14:00"}>14:00</option>
            <option value={"15:00"}>15:00</option>
          </select>
        </div>
        <div className="w-full">
          <p className="pb-2">Choisis une heure de fin :</p>
          <select className="select w-full" onChange={(e) => setEnd(e.target.value)}>
            <option value={"14:00"}>14:00</option>
            <option value={"15:00"}>15:00</option>
            <option value={"16:00"}>16:00</option>
          </select>
        </div>
        <div className="w-full">
          <p className="pb-2">Choisis une salle:</p>
          <select className="select w-full" onChange={(e) => setRoom(e.target.value)}>
            <option value={"sallePoly"}>Salle polyvalente</option>
            <option value={"ce106"}>CE1 06</option>
          </select>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 pt-12">
        <div>
          <p>La liste des pools sélectionnée</p>
          {selectedPools.length === 0 ?
            <p>Vous n'en avez pas encore sélectionnées.</p>
            :
            <ul className="pt-2">
              {selectedPools.map((selPool) => {
                return (
                  <div className="flex gap-4 justify-center">
                    <p className="flex items-center">Pool {selPool.id}</p>
                    <button className="btn"><FaXmark className="inline text-error" scale={1.5} /></button>
                  </div>
                );
              })}
            </ul>
          }
        </div>
        <div>
          <p>Combien de pools :</p>
          <div className="flex justify-center pt-2">
            <div className="w-full max-w-xs">
              <input type="range" min={1} max={pools?.length} value={valLimiter} className="range w-full" onChange={(e) => handleChangeLimiter(Number(e.target.value))} step="1" />
              <div className="flex justify-between px-2.5 mt-2 text-xs w-full">
                {pools?.map((pool) => {
                  return (
                    <div className="flex flex-col text-center">
                      <span>|</span>
                      <span>{pool.id + 1}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
        <div>
          <p>Sélectionne et ajoute les pools voulues</p>
          <div className="w-full flex gap-4 pt-2">
            <select onChange={(e) => setWhichPool(Number(e.target.value))} className="select w-full">
              {pools?.map((pool) => {
                return (
                  <option value={pool.id}>{pool.id}</option>
                );
              })}
            </select>
            <button className="btn" onClick={handleAdding}>Ajouter</button>
          </div>
          <p>{addingMsg}</p>
        </div>
      </div>
      <div className="flex justify-end pt-4">
        <button className="btn" onClick={handleCreateSession}>Créer la session</button>
      </div>
    </div>
  );
}