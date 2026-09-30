import { useState } from "react";
import createFakeSessions from "../../utils/testFunction/createFakeSessions";
import type { sessionT } from "../../utils/type/sessionType";
import { FaXmark } from "react-icons/fa6";

export default function Planning() {
  const fakeSessions = createFakeSessions();
  const [selectedSess, setSelecredSess] = useState<sessionT>();

  function sendSelectedSessions() {
    //TODO: Envoyer au back
    console.log("Session selectionnée: " + selectedSess)
  }

  function handleQuitSession() {
    //TODO: for the back
  }

  return (
    <div>
      <h2>Choisis un slot disponible</h2>
      <p>
        Si tu es le chef de ton équipe, tu peux cliquer sur un slot encore libre
        pour rejoindre une phase de pool. Tu peux aussi la quitter en cliquant sur la croix.
      </p>
      <div className="flex flex-col my-10 gap-4 bg-base-100 p-4 rounded-2xl">
        <table className="table">
          {/* head */}
          <thead>
            <tr>
              <th></th>
              <th>Horaires</th>
              <th>Salle</th>
              <th>Nb de participants</th>
            </tr>
          </thead>
          <tbody>
            {fakeSessions.map((session: sessionT) => {
              return (
                <tr
                  className={
                    session.registered ? "bg-accent text-accent-content" : "" + " rounded-2xl"
                  }
                >
                  <td>
                    {session.registered ? (
                      <button className="btn bg-error p-1" onClick={handleQuitSession}>
                        <FaXmark />
                      </button>
                    ) : (
                      <input
                        type="radio"
                        name="choice"
                        className="radio radio-neutral"
                        onClick={() => setSelecredSess(session)}
                        disabled={
                          session.nb_teams < session.max_teams ? false : true
                        }
                      />
                    )}
                  </td>
                  <td>
                    {session.start}-{session.end}
                  </td>
                  <td>{session.room}</td>
                  <td

                  > <p className={
                    session.nb_teams < session.max_teams
                      ? " text-center bg-success text-base-content rounded-2xl"
                      : "text-center bg-error text-base-content rounded-2xl"
                  }>
                      {session.nb_teams}/{session.max_teams}
                    </p>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <button className="btn mx-auto" onClick={() => sendSelectedSessions()}>Réserver</button>
      </div>
    </div>
  );
}
