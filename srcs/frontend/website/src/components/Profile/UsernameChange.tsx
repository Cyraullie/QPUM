import { useRef, useState, type KeyboardEvent, type RefObject } from "react";

export default function UsernameChange({ accountUsername, usernameModalRef }: { accountUsername: string, usernameModalRef: RefObject<HTMLDialogElement | null> }) {
  const UsernameButtonRef = useRef<HTMLButtonElement>(null);
  const [username, setUsername] = useState<string>(accountUsername);
  const handleKeyUsername = (event: KeyboardEvent) => {
    if (event.key === "Enter") {
      UsernameButtonRef.current?.click();
    };
  }

  function handleModifyUsername() {
    // TODO: for the back
    console.log("modify username");
  }

  return (
    <dialog id="UsernameModal" className="modal" ref={usernameModalRef}>
      <div className="modal-box">
        <h2>Change ton pseudo ici</h2>
        <p className="text-center">Choisis un nouveau pseudo dans le champ ci-dessous.</p>
        <fieldset className="fieldset bg-base-100 bordered w-xs p-4 mx-auto">
          <legend className="fieldset-legend">Pseudo</legend>
          <form className="flex flex-col">
            <label className="input">
              <input
                type="text"
                placeholder="Pseudo"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                onKeyDown={handleKeyUsername}
              />
            </label>
          </form>
          <div className="modal-action flex justify-between">
            <button className="btn" onClick={() => usernameModalRef.current?.close()}> Annuler</button>
            <button className="btn" ref={UsernameButtonRef} onClick={handleModifyUsername}> Confirmer</button>
          </div>
        </fieldset>
      </div>
    </dialog>
  );
}