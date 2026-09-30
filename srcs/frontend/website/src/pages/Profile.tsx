import { useRef, useState, type KeyboardEvent } from "react";
import type { accountT } from "../utils/type/accountType";
import UsernameChange from "../components/Profile/UsernameChange";
import EmailChange from "../components/Profile/EmailChange";
import PasswordChange from "../components/Profile/PasswordChange";

export default function Profile() {
  const yourAccount: accountT = {
    id: 0,
    username: "meh",
    email: "meh@meh.com",
    is_superuser: false,
    team: {
      name: "hi",
      members: [
        {
          id: 0,
          member_id: 0,
          username: "meh",
          is_leader: true,
          is_pending: true,
        },
        {
          id: 1,
          member_id: 1,
          username: "meh1",
          is_leader: false,
          is_pending: false
        },
        {
          id: 2,
          member_id: 2,
          username: "meh2",
          is_leader: false,
          is_pending: false
        },
        {
          id: 3,
          member_id: 3,
          username: "meh3",
          is_leader: false,
          is_pending: false
        },
        {
          id: 4,
          member_id: 4,
          username: "meh4",
          is_leader: false,
          is_pending: false
        },
      ]
    },
    is_leader: true
  }
  const deleteModalRef = useRef<HTMLDialogElement>(null);
  const usernameModalRef = useRef<HTMLDialogElement>(null);
  const emailModalRef = useRef<HTMLDialogElement>(null);
  const passwordModalRef = useRef<HTMLDialogElement>(null);

  function handleAccountDelete() {
    // TODO: for the back
    console.log("delete account");
  }

  return (
    <div className="page-content">
      <h1>Ton profile</h1>
      <div className="bordered bg-base-100 p-8 px-14 grid grid-cols-3 gap-2">
        <p className="font-black flex items-center">Ton pseudo</p>
        <p className="flex items-center">{yourAccount.username}</p>
        <button className="btn" onClick={() => usernameModalRef.current?.showModal()}>Modifier</button>
        <UsernameChange usernameModalRef={usernameModalRef} />

        <p className="font-black flex items-center">Ton adresse email</p>
        <p className="flex items-center">{yourAccount.email}</p>
        <button className="btn" onClick={() => emailModalRef.current?.showModal()}>Modifier</button>
        <EmailChange accountEmail={yourAccount.email} emailModalRef={emailModalRef} />

        <p className="font-black flex items-center">Ton mot de passe</p>
        <p className="flex items-center">******</p>
        <button className="btn" onClick={() => passwordModalRef.current?.showModal()}>Modifier</button>
        <PasswordChange passwordModalRef={passwordModalRef} />

        <div className="p-4 col-span-2 col-start-2">
          <button className="btn w-full bg-error" onClick={() => deleteModalRef.current?.showModal()}>Supprimer ton compte</button>
          <dialog id="deleteModal" ref={deleteModalRef} className="modal">
            <div className="modal-box p-8 px-10">
              <h2>Veux tu vraiment supprimer ton compte ?</h2>
              <p className="text-left p-2">Tu ne feras plus parties d'aucune équipe et tu ne pourras donc pas participer à l'événement.</p>
              <div className="modal-action">
                <button className="btn" onClick={() => deleteModalRef.current?.close()}> Annuler</button>
                <button className="btn bg-error" onClick={handleAccountDelete}> Confirmer</button>
              </div>
            </div>
            <form method="dialog" className="modal-backdrop">
              <button>close</button>
            </form>
          </dialog>
        </div>
      </div>
    </div>
  );
}
