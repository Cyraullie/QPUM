import { useState } from "react";
import QuestionsDatabase from "./QuestionsDatabase";
import { FaArrowRight } from "react-icons/fa";
import { NavLink } from "react-router";

export default function Menu() {
  return (
    <div className="grid grid-cols-2 gap-8 py-4">
      <div className="border rounded-2xl p-4">
        <h1 className="text-center">Gestion des questions</h1>
        <div className="flex justify-center">
          <NavLink to={"/database"} className="btn bg-base-100">
            <FaArrowRight />
          </NavLink>
        </div>
      </div>
      <div className="border rounded-2xl p-4">
        <h1 className="text-center">Gestion des inscriptions et comptes</h1>
        <div className="flex justify-center">
		<NavLink to={"/account-mgmt"} className="btn bg-base-100">
            <FaArrowRight />
		</NavLink>
		</div>
      </div>
      <div className="border rounded-2xl p-4">
        <h1 className="text-center">Gestion des sessions</h1>
        <div className="flex justify-center">
		<NavLink to={"/session-mgmt"} className="btn bg-base-100">
            <FaArrowRight />
		</NavLink>
		</div>
      </div>
      <div className="border rounded-2xl p-4">
        <h1 className="text-center">Lancer une session</h1>
        <div className="flex justify-center">
		<NavLink to={"/ingame-mgmt"} className="btn bg-base-100">
            <FaArrowRight />
		</NavLink>
		</div>
      </div>
    </div>
  );
}
