import { useState } from "react";
import { FaArrowLeft } from "react-icons/fa";
import { NavLink } from "react-router-dom";
import createFakePoolList from "../../../utils/testFunction/createFakePoolList";
import type { poolT } from "../../../utils/type/poolType";

export default function SessionMgmt() {
  const [addNewSession, setAddNewSession] = useState<boolean>(false);
  const pools: poolT[] = createFakePoolList();
  const [selectedPools, setSelectedPools] = useState<poolT[] | null>(null);

  return (
    <div className="page-content">
      <NavLink to={"/admin"} className="btn absolute">
        <FaArrowLeft />
      </NavLink>
      <h1>Gestion des sessions</h1>
      <div className="flex justify-end">
        <button className="btn " onClick={() => setAddNewSession(!addNewSession)}>Créer une nouvelle session</button>
      </div>
      {addNewSession ?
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
            <p>La liste des pools pour cette</p>
            <ul>
            </ul>
            <select className="select w-full">
              {pools.map((pool) => {
                return (
                  <option>{pool.id}</option>
                );
              })}
            </select>
          </div>
        </div>
        : null}

    </div>
  );
}
