import { useState, useEffect } from "react";
import type { sessionT } from "../../utils/type/sessionType";
import {
  getSessionList,
  registerSession,
  unregisterSession,
} from "../../api/session";
import type { accountT } from "../../utils/type/accountType";
import { getCurrentUser } from "../../api/auth";
import { FaXmark } from "react-icons/fa6";

export default function Planning() {
  const [selectedSess, setSelectedSess] = useState<sessionT>();
  const [yourAccount, setYourAccount] = useState<accountT | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sessions, setSessions] = useState<sessionT[] | null>(null);
  const [actionSuccess, setActionSuccess] = useState("");
  const [actionError, setActionError] = useState("");

  async function sendSelectedSessions() {
    if (!selectedSess) return;

    setActionSuccess("");
    setActionError("");

    try {
      const response = await registerSession(selectedSess.code);

      if (response.success === false) {
        setActionError(response.error);
        return;
      }

      setActionSuccess(response.message || "Inscription réussie !");
      setSelectedSess(undefined);
      await loadSessions();
    } catch (err: any) {
      setActionError(
        err.response?.data?.error || err.message || "Une erreur est survenue.",
      );
    }
  }

  async function handleUnregisterSession(sessionCode: string) {
    setActionSuccess("");
    setActionError("");

    try {
      const response = await unregisterSession(sessionCode);

      if (response.success === false) {
        setActionError(response.error);
        return;
      }

      setActionSuccess(response.message || "Désinscription réussie !");
      await loadSessions();
    } catch (err: any) {
      setActionError(
        err.response?.data?.error || err.message || "Une erreur est survenue.",
      );
    }
  }

  async function loadSessions() {
    try {
      setError("");
      const data = await getSessionList();
      setSessions(data);

      const dataAccount = await getCurrentUser();
      setYourAccount(dataAccount);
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
    <div>
      <h2>Choisis un slot disponible</h2>
      <p>
        Si tu es le/la chef.fe de ton équipe tu peux cliquer sur un slot encore
        libre pour rejoindre une phase de pool
      </p>
      <div className="mt-4 rounded-lg border border-warning bg-warning/10 p-3">
        <p className="text-sm">
          <strong>⚠️ Important :</strong> Vous devez vous inscrire en plusieurs
          fois si vous souhaitez participer à plusieurs sessions. Une seule
          inscription correspond à une seule participation. Pensez donc à
          remplir le formulaire à nouveau pour chaque session souhaitée !
        </p>
      </div>

      {actionSuccess && (
        <div className="alert alert-success my-4">
          <span>{actionSuccess}</span>
        </div>
      )}

      {actionError && (
        <div className="alert alert-error my-4">
          <span>{actionError}</span>
        </div>
      )}
      <div className="flex flex-col my-10 gap-4 bg-base-100 p-4 rounded-2xl">
        <table className="table">
          {/* head */}
          <thead>
            <tr>
              <th></th>
              <th>Horaires</th>
              <th>Salle</th>
              <th>Status</th>
              <th>Nb d'équipes</th>
            </tr>
          </thead>
          <tbody>
            {sessions.map((session: sessionT) => {
              return (
                <tr
                  className={
                    session.registered
                      ? "bg-accent text-accent-content"
                      : "" + " rounded-2xl"
                  }
                >
                  <td>
                    {session.registered ? (
                      <button
                        className="btn btn-ghost p-1"
                        disabled={!yourAccount?.is_leader}
                        onClick={() => handleUnregisterSession(session.code)}
                      >
                        <FaXmark />
                      </button>
                    ) : (
                      <input
                        type="radio"
                        name="choice"
                        className="radio radio-neutral"
                        onClick={() => setSelectedSess(session)}
                        disabled={
                          session.nb_teams < session.max_teams &&
                          session.status == "C"
                            ? false
                            : true
                        }
                      />
                    )}
                  </td>
                  <td>
                    {session.start}-{session.end}
                  </td>
                  <td>{session.room}</td>
                  <td>
                    {session.status == "C"
                      ? "Inscription ouverte"
                      : session.status == "O"
                        ? "Session rejoignable"
                        : session.status == "S"
                          ? "Session lancée"
                          : "Session terminée"}
                  </td>
                  <td>
                    <p
                      className={
                        session.nb_teams < session.max_teams
                          ? " text-center bg-success text-base-content rounded-2xl"
                          : "text-center bg-error text-base-content rounded-2xl"
                      }
                    >
                      {session.nb_teams}/{session.max_teams}
                    </p>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <button
          className="btn mx-auto"
          disabled={!yourAccount?.is_leader || yourAccount?.is_superuser}
          onClick={() => sendSelectedSessions()}
        >
          Réserver
        </button>
      </div>
    </div>
  );
}
