import { useRef, type KeyboardEvent } from "react";
import { FaSearch } from "react-icons/fa";

export default function Team() {

  const showModalRef = useRef<HTMLDialogElement>(null);
  const confirmButtonRef = useRef<HTMLButtonElement>(null);

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Enter") {
      confirmButtonRef.current?.click();
    }
  };

  return (
    <div className="page-content">
      <div className="w-full">
        <h1>Ton équipe</h1>
        <p className="flex justify-center">Tu n'as pas encore d'équipe.</p>
      </div>
      <div className="grid grid-cols-2">
        <div>
          <h2>Créer ton équipe!</h2>
          <div className="flex justify-center">
            <button className="btn bg-base-300" onClick={() => showModalRef.current?.showModal()}>Créer</button>
            <dialog id="createTeamModal" className="modal" ref={showModalRef}>
              <div className="modal-box">
                <h3 className="font-bold text-lg">Choisis le nom de ton équipe!</h3>
                <p className="py-4 flex justify-center">Appuie sur ESC ou le bouton ci-dessous pour fermer</p>
                <div className="modal-action flex justify-center">
                  <form method="dialog">
                    <input type="text" placeholder="Écrivez ici" className="input" onKeyDown={handleKeyDown} />
                  </form>
                </div>
                <div className="flex justify-between pt-4">
                  <button className="btn" onClick={() => showModalRef.current?.close()}>Annuler</button>
                  <button className="btn" ref={confirmButtonRef}>Confirmer</button>
                </div>
              </div>
            </dialog>
          </div>
        </div>
        <div>
          <h2>Trouve ton équipe!</h2>
          <div className="w-full flex justify-center">
            <label className="input">
              <FaSearch className="opacity-50" />
              <input type="search" required placeholder="Search" />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}