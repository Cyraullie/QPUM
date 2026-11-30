import { FaXmark } from "react-icons/fa6";
import type { accountT } from "../../utils/type/accountType";
import { FaCheck } from "react-icons/fa";
import { useRef } from "react";
import { deleteUser, superuser } from "../../api/account";

export default function ShowingAccount({
  account,
  loadData,
}: {
  account: accountT;
  loadData: () => void;
}) {
  const msgIsSuperuser: string = "Ne plus être admin";
  const msgIsNotSuperuser: string = "Donner les droits admin";
  const superuserModalRef = useRef<HTMLDialogElement>(null);
  const deleteUserModalRef = useRef<HTMLDialogElement>(null);

  async function handleConfirmSuperuser() {
    await superuser(account.id);
    loadData();
  }

  async function handleConfirmDeleteUser() {
    await deleteUser(account.id);
    loadData();
  }

  return (
    <tr className="p-4 border-t-2 border-base-200">
      <td className="text-center p-2">{account.username}</td>
      <td className="text-center p-2">
        {account.is_superuser || !account.team?.name ? (
          <p className="text-error">Pas d'équipe</p>
        ) : (
          account.team.name
        )}
      </td>
      <td className="text-center p-2">
        {account.is_leader ? (
          <FaCheck className="inline bg-success rounded-2xl p-1 h-6 w-6" />
        ) : (
          <FaXmark className="inline bg-error p-1 rounded-2xl h-6 w-6" />
        )}
      </td>
      <td className="text-center p-2">
        <button
          className="btn"
          onClick={() => superuserModalRef.current?.showModal()}
        >
          {account.is_superuser ? msgIsSuperuser : msgIsNotSuperuser}
        </button>
        <dialog id="superuserModal" ref={superuserModalRef} className="modal">
          <div className="modal-box p-8 px-10">
            <h2>Veux tu vraiment donner le titre d'admin à cette personne ?</h2>
            <p className="text-left p-2">
              Elle aura les mêmes permissions, telles que pouvoir changer les
              équipes, les sessions, les pools, etc.
            </p>
            <div className="modal-action">
              <button
                className="btn"
                onClick={() => superuserModalRef.current?.close()}
              >
                {" "}
                Annuler
              </button>
              <button className="btn bg-error" onClick={handleConfirmSuperuser}>
                {" "}
                Confirmer
              </button>
            </div>
          </div>
          <form method="dialog" className="modal-backdrop">
            <button>close</button>
          </form>
        </dialog>
      </td>
      <td className="text-center p-2">
        <button
          className="btn bg-error"
          onClick={() => deleteUserModalRef.current?.showModal()}
        >
          Supprimer
        </button>
        <dialog id="superuserModal" ref={deleteUserModalRef} className="modal">
          <div className="modal-box p-8 px-10">
            <h2>Veux tu vraiment supprimer cet utilisateur ?</h2>
            <p className="text-left p-2">
              Cet utilisateur sera completement supprimé du site.
            </p>
            <div className="modal-action">
              <button
                className="btn"
                onClick={() => deleteUserModalRef.current?.close()}
              >
                {" "}
                Annuler
              </button>
              <button
                className="btn bg-error"
                onClick={handleConfirmDeleteUser}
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
      </td>
    </tr>
  );
}
