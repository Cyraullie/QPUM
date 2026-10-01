import { NavLink } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import createFakePoolList from "../../utils/testFunction/createFakePoolList";
import type { poolT } from "../../utils/type/poolType";
import ShowingPool from "./ShowingPool";

export default function QuestionsDatabase() {
  const pools: poolT[] = createFakePoolList();

  function createPool() {
    //TODO: for the back
    console.log("new pool created");
  }

  return (
    <div className="page-content">
      <div className="flex items-center">
        <NavLink to={"/admin"} className="btn absolute">
          <FaArrowLeft />
        </NavLink>
        <h1 className="w-full justify-center text-center">Base de données des questions</h1>
      </div>
      < div className="flex justify-end p-4">
        <button className="btn " onClick={createPool}>Créer un nouveau pool</button>
      </div>
      {
        pools.map((pool) => {
          return (
            <ShowingPool pool={pool} />
          );
        })
      }
    </div >
  );
}
