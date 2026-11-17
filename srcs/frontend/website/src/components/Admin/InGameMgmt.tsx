import { useState, useEffect } from "react";
import { FaArrowLeft } from "react-icons/fa";
import { NavLink } from "react-router";
import type { sessionT } from "../../utils/type/sessionType";
import { changeStatusSession, getSessionList } from "../../api/session";

export default function InGameMgmt() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sessions, setSessions] = useState<sessionT[] | null>(null);

  useEffect(() => {
    async function loadSession() {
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
    loadSession();
  }, []);

  async function launchSession(session: sessionT) {
    if (session.status == "C") await changeStatusSession(session.id, "O");
  }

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
        <p>{"Impossible de charger la liste des sessions"}</p>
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
          Lancer une session
        </h1>
      </div>
      {
        sessions.map((session) => {
          return (
            <div className="bordered bg-base-100 p-4 px-8 pb-8 m-2">
              <h3>Session {session.id}</h3>
              <div className="flex items-center justify-between">
                <p>Horaire : {session.start} - {session.end}</p>
                <p>Salle : {session.room}</p>
              <p>
                Nb teams: {session.nb_teams} / {session.max_teams}
              </p>
              <NavLink
                to={"/quiz"}
                state={{
                  joined: true,
                  code: session.code,
                  state: session.status,
                }}
                onClick={() => launchSession(session)}
                className="btn"
              >
                Lancer la session
              </NavLink>
            </div>
          </div>
        );
      })}
    </div>
  );
}
