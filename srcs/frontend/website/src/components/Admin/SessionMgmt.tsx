import { useState, useEffect } from "react";
import { FaArrowLeft } from "react-icons/fa";
import { NavLink } from "react-router-dom";
import NewSessionElmt from "./NewSessionElmt";
import type { sessionT } from "../../utils/type/sessionType";
import { getSessionList } from "../../api/session";
import { SessionRow } from "./SessionRow";

export default function SessionMgmt() {
  const [addNewSession, setAddNewSession] = useState<boolean>(false);
  const [sessions, setSessions] = useState<sessionT[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadSessions() {
    try {
      setError("");
      const data = await getSessionList();
      setSessions(data);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSessions();
  }, []);

  if (loading) {
    return (
      <div className="page-content">
        <p>Chargement...</p>
      </div>
    );
  }

  if (error || !sessions) {
    return (
      <div className="page-content">
        <p>Impossible de charger la liste des comptes</p>
      </div>
    );
  }
  return (
    <div className="page-content">
      <div className="flex items-center">
        <NavLink to={"/admin"} className="btn absolute">
          <FaArrowLeft />
        </NavLink>
        <h1 className="w-full justify-center text-center">
          Gestion des sessions
        </h1>
      </div>
      <div className="flex justify-end flex-1">
        <button
          className="btn "
          onClick={() => setAddNewSession(!addNewSession)}
        >
          Créer une nouvelle session
        </button>
      </div>
      {addNewSession ? <NewSessionElmt loadData={loadSessions} /> : null}
      <h2 className="pt-8">La liste des sessions</h2>
      {sessions?.map((session, index) => (
        <SessionRow
          key={session.id}
          session={session}
          index={index}
          loadData={loadSessions}
        />
      ))}
    </div>
  );
}
