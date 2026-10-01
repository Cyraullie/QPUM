
import { FaArrowRight, FaArrowLeft } from "react-icons/fa";
import { NavLink } from "react-router";
import type { sessionT } from "../../utils/type/sessionType";
import createFakeSessions from "../../utils/testFunction/createFakeSessions";


export default function InGameMgmt() {
  const sessions: sessionT[] = createFakeSessions();

  function launchSession() {
    //TODO: for the back (set session status to O if on status C)
    console.log("launch session")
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
