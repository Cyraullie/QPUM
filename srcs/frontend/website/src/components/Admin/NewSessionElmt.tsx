import type { poolT } from "../../utils/type/poolType";
import createFakePoolList from "../../utils/testFunction/createFakePoolList";
import { useState } from "react";

export default function NewSessionElmt() {
  const pools: poolT[] = createFakePoolList();
  const [valLimiter, setValLimiter] = useState<number>(1);

  function handleChangeLimiter(e: number) {
    setValLimiter(e);
  }

  function handleAdding() {

  }

  return (
    <div>
      <div className="bordered bg-base-100 p-10">
        <div className="flex gap-10">
          <div className="w-full">
            <p className="pb-2">Choisis une heure de début :</p>
            <select className="select w-full">
              <option>13:00</option>
              <option>14:00</option>
              <option>15:00</option>
            </select>
          </div>
          <div className="w-full">
            <p className="pb-2">Choisis une heure de fin :</p>
            <select className="select w-full">
              <option>14:00</option>
              <option>15:00</option>
              <option>16:00</option>
            </select>
          </div>
          <div className="w-full">
            <p className="pb-2">Choisis une salle:</p>
            <select className="select w-full">
              <option>Salle polyvalente</option>
              <option>CE1 06</option>
            </select>
          </div>
        </div>
        <div className="pt-4 w-full">
          <p className="pb-2">Les pools de questions:</p>
          <div className="flex">
            <div className="w-1/3">
              <p>Combien de pools :</p>
              <div className="w-full max-w-xs">
                <input type="range" min={1} max={pools.length} value={valLimiter} className="range" onChange={(e) => handleChangeLimiter(Number(e.target.value))} step="1" />
                <div className="flex justify-between px-2.5 mt-2 text-xs">
                  {pools.map((pool) => {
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
            <div className="w-full">
              <p>Sélectionne et ajoute les pools voulues</p>
              <div className="w-full flex gap-4">
                <select className="select w-full">
                  {pools.map((pool) => {
                    return (
                      <option>{pool.id}</option>
                    );
                  })}
                </select>
                <button className="btn" onClick={handleAdding()}>Ajouter</button>
              </div>
            </div>
          </div>
          <p>La liste des pools pour cette</p>
          <ul>
          </ul>
        </div>
      </div>
    </div >
  );
}