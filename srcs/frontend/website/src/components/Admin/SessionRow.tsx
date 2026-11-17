import { useRef } from "react";
import type { sessionT } from "../../utils/type/sessionType";
import { FaXmark } from "react-icons/fa6";
import { delSession } from "../../api/session";

export function SessionRow({
  session,
  index,
  loadData,
}: {
  session: sessionT;
  index: number;
  loadData: () => void;
}) {
  const deleteModalRef = useRef<HTMLDialogElement>(null);
  async function handleDeleteSession(session_id: number) {
    await delSession(session_id);
    loadData();
  }

  return (
    <div className="flex">
      <div className="bordered bg-base-100 m-2 p-4 px-8 pb-8 w-full">
        <div className="flex">
          <h3 className="w-full">Session {index}</h3>
          <div className="flex items-center justify-end w-fit">
            <button
              className="btn bg-error"
              onClick={() => deleteModalRef.current?.showModal()}
            >
              <FaXmark className="inline" scale={1.5} />
            </button>
            <dialog
              id="deleteModalSession"
              ref={deleteModalRef}
              className="modal"
            >
              <div className="modal-box p-8 px-10">
                <h2>Veux tu vraiment supprimer cette session ?</h2>
                <p className="text-left p-2">
                  Tu ne pourras plus la récupérer.
                </p>
                <div className="modal-action">
                  <button
                    className="btn"
                    onClick={() => deleteModalRef.current?.close()}
                  >
                    {" "}
                    Annuler
                  </button>
                  <button
                    className="btn bg-error"
                    onClick={() => handleDeleteSession(session.id)}
                  >
                    {" "}
                    Confirmer
                  </button>
                </div>
              </div>
              <form method="dialog" className="modal-backdrop">
                <button>close</button>
              </form>
            </dialog>
          </div>
        </div>
        <div className="flex justify-between">
          <p>Début : {session.start}</p>
          <p>Fin : {session.end}</p>
          <p>Salle : {session.room}</p>
          <div className="flex gap-1">
            <p>Liste des pools : </p>
            {session.pools.map((pool) => {
              return <p>{pool}</p>;
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
