import { useRef, useState } from "react";
import { FaArrowLeft } from "react-icons/fa";
import { NavLink } from "react-router-dom";
import NewSessionElmt from "./NewSessionElmt";
import createFakeSessions from "../../utils/testFunction/createFakeSessions";
import type { sessionT } from "../../utils/type/sessionType";
import { FaXmark } from "react-icons/fa6";

export default function SessionMgmt() {
  const [addNewSession, setAddNewSession] = useState<boolean>(false);
  const fakeSessions: sessionT[] = createFakeSessions();

  return (
    <div className="page-content">
      <div className="flex items-center">
        <NavLink to={"/admin"} className="btn absolute">
          <FaArrowLeft />
        </NavLink>
        <h1 className="w-full justify-center text-center">Gestion des sessions</h1>
      </div>
      <div className="flex justify-end flex-1">
        <button className="btn " onClick={() => setAddNewSession(!addNewSession)}>Créer une nouvelle session</button>
      </div>
      {addNewSession ?
        <NewSessionElmt />
        : null}
      <h2 className="pt-8">La liste des sessions</h2>
      {fakeSessions.map((session) => {
        const deleteModalRef = useRef<HTMLDialogElement>(null);
        function handleDeleteSession() {
          //TODO: for the back
          console.log("delete session : " + session.id);
        }
        return (
          <div className="flex">
            <div className="bordered bg-base-100 m-2 p-4 px-8 pb-8 w-full">
              <div className="flex">
                <h3 className="w-full">Session {fakeSessions.indexOf(session)}</h3>
                <div className="flex items-center justify-end w-fit">
                  <button className="btn bg-error" onClick={() => deleteModalRef.current?.showModal()}><FaXmark className="inline" scale={1.5} /></button>
                  <dialog id="deleteModalSession" ref={deleteModalRef} className="modal">
                    <div className="modal-box p-8 px-10">
                      <h2>Veux tu vraiment supprimer cette session ?</h2>
                      <p className="text-left p-2">Tu ne pourras plus la récupérer.</p>
                      <div className="modal-action">
                        <button className="btn" onClick={() => deleteModalRef.current?.close()}> Annuler</button>
                        <button className="btn bg-error" onClick={handleDeleteSession}> Confirmer</button>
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
                    return (
                      <p>{pool}</p>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
