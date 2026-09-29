import { useState, useEffect } from "react";
import { FaArrowRight, FaArrowLeft } from "react-icons/fa";
import { NavLink } from "react-router";
import type { sessionT } from "../../utils/type/sessionType";
import {getSessionList} from "../../api/session";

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

  function launchSession() {
    //TODO: for the back (set session status to O if on status C)
    console.log("launch session")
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

      <NavLink to={"/admin"} className="btn absolute">
        <FaArrowLeft />
      </NavLink>
      <h1>In game managment</h1>
      {
        sessions.map((session) => {
          return (
            <div className="bordered bg-base-100 collapse mt-4">
              <div className="collapse-title flex items-center gap-6 justify-center">
                <h3 className="flex items-center">
                  {session.id + 1}.
                  {session.start} - {session.end}
                  {session.room}
                  <NavLink to={"/quiz"} state={{ joined: true, code: session.code, superuser: false, regie: true, state: session.status }} onClick={launchSession} className="btn">
                    <FaArrowRight />
                  </NavLink>
                </h3>
              </div>
            </div>
          );
        })
      }
    </div>
  );
}
