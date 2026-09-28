import { useState } from "react";
import { FaArrowLeft } from "react-icons/fa";
import { NavLink } from "react-router-dom";
import NewSessionElmt from "./NewSessionElmt";
import type { poolT } from "../../utils/type/poolType";

export default function SessionMgmt() {
  const [addNewSession, setAddNewSession] = useState<boolean>(false);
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
        <NewSessionElmt />
        : null}

    </div>
  );
}
