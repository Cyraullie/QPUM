import { useRef } from "react";
import { FaCheck, FaCrown } from "react-icons/fa";
import { FaXmark } from "react-icons/fa6";

type Props = {
  member: {
    id: number,
    member_id: number,
    username: string,
    is_leader: boolean,
    is_pending: boolean,
  }
}

export default function ShowingMember({ member }: Props) {
  const deleteMemberModalRef = useRef<HTMLDialogElement>(null);

  function handleAddMember() {
    //TODO: for the back
  }

  function handleDeleteMember() {
    //TODO: for the back
  }

  return (
    <div className="flex justify-between px-10 py-1">
      <p className="w-full items-center">{member.member_id}</p>
      <div className="w-full flex gap-2 items-center justify-center">
        <p>{member.username}</p>
        {member.is_leader ? <p><FaCrown className="text-warning" /></p> : null}
      </div>
      <div className="w-full justify-end flex gap-2">
        {member.is_pending ? <button className="btn" onClick={handleAddMember}><FaCheck /></button> : null}
        <button className="btn" onClick={() => deleteMemberModalRef.current?.showModal()}><FaXmark /></button>
        <dialog id="deleteMemberModalRef" ref={deleteMemberModalRef} className="modal">
          <div className="modal-box p-8 px-10">
            <h2>Veux tu vraiment supprimer ce membre d'équipe ?</h2>
            <div className="modal-action">
              <button className="btn" onClick={() => deleteMemberModalRef.current?.close()}> Annuler</button>
              <button className="btn bg-error" onClick={handleDeleteMember}> Confirmer</button>
            </div>
          </div>
          <form method="dialog" className="modal-backdrop">
            <button>close</button>
          </form>
        </dialog>
      </div>
    </div >
  );
}