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
import { NavHashLink } from "react-router-hash-link";

export default function Planning() {
  const [selectedSessions, setSelectedSessions] = useState<sessionT[]>([]);
  const [yourAccount, setYourAccount] = useState<accountT | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sessions, setSessions] = useState<sessionT[] | null>(null);
  const [actionSuccess, setActionSuccess] = useState("");
  const [actionError, setActionError] = useState("");

  function toggleSession(session: sessionT) {
    setSelectedSessions((previous) => {
      const alreadySelected = previous.some(
        (selected) => selected.code === session.code,
      );

      if (alreadySelected) {
        return previous.filter((selected) => selected.code !== session.code);
      }

      const overlaps = previous.some((selected) => {
        return session.start < selected.end && session.end > selected.start;
      });

      if (overlaps) {
        setActionError(
          "Tu ne peux pas sélectionner deux sessions qui se chevauchent.",
        );
        return previous;
      }

      setActionError("");
      return [...previous, session];
    });
  }

  async function sendSelectedSessions() {
    if (selectedSessions.length === 0) return;

    setActionSuccess("");
    setActionError("");

    const results = await Promise.allSettled(
      selectedSessions.map((session) => registerSession(session.code)),
    );

    const successful: string[] = [];
    const errors: string[] = [];

    results.forEach((result, index) => {
      const session = selectedSessions[index];

      if (result.status === "rejected") {
        errors.push(`${session.start} : ${result.reason?.message || "Erreur"}`);
      } else if (result.value.success === false) {
        errors.push(`${session.start} : ${result.value.error}`);
      } else {
        successful.push(session.code);
      }
    });

    if (successful.length > 0) {
      setActionSuccess(
        `${successful.length} inscription(s) effectuée(s) avec succès !`,
      );
    }

    if (errors.length > 0) {
      setActionError(errors.join(" | "));
    }

    setSelectedSessions((previous) =>
      previous.filter((session) => !successful.includes(session.code)),
    );

    await loadSessions();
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
      <div className="flex gap-4 pt-2">
        <p className="flex items-center">
          Cliquez sur ce bouton pour voir la timeline
        </p>
        <NavHashLink className="btn" to="/quiz#timeline" smooth>Voir la timeline</NavHashLink>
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
                  key={session.code}
                  className={
                    session.registered
                      ? "bg-accent text-accent-content rounded-2xl"
                      : ""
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
                        type="checkbox"
                        className="checkbox checkbox-neutral"
                        checked={selectedSessions.some(
                          (selected) => selected.code === session.code,
                        )}
                        onChange={() => toggleSession(session)}
                        disabled={
                          !(
                            session.nb_teams < session.max_teams &&
                            session.status === "C"
                          )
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
          disabled={
            !yourAccount?.is_leader ||
            yourAccount?.is_superuser ||
            selectedSessions.length === 0
          }
          onClick={sendSelectedSessions}
        >
          Réserver ({selectedSessions.length})
        </button>
      </div>
      <div id="timeline" className="flex my-4 px-2 h-100 max-sm:h-60 sm:max-lg:h-100 max-lg:w-full items-center justify-center gap-4">
        <img
          className="h-100 max-sm:h-60 sm:max-lg:h-100"
          src="timeline.png"
        />
      </div>
    </div>
  );
}
