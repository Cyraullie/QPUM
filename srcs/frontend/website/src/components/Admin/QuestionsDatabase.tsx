import { NavLink } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import type { poolT } from "../../utils/type/poolType";
import ShowingPool from "./ShowingPool";
import { useEffect, useState } from "react";
import { getQuestionList } from "../../api/question";
import { createPool } from "../../api/pool";

export default function QuestionsDatabase() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pools, setPools] = useState<poolT[] | null>(null);

  async function loadPools() {
    try {
      setError("");
      const data = await getQuestionList();
      setPools(data);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPools();
  }, []);

  async function handleCreatePool() {
    try {
      await createPool();
      await loadPools();
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      }
    }
  }

  if (loading) {
    return (
      <div className="page-content">
        <p>Chargement...</p>
      </div>
    );
  }

  if (error || !pools) {
    return (
      <div className="page-content">
        <p>Impossible de charger la liste des questions</p>
      </div>
    );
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
        <button className="btn " onClick={handleCreatePool}>Créer un nouveau pool</button>
      </div>
      {
        pools.map((pool) => {
          return (
            <ShowingPool pool={pool} loadData={loadPools}/>
          );
        })
      }
    </div >
  );
}