import { useRef, useState, type KeyboardEvent, type RefObject } from "react";

export default function PasswordChange({ passwordModalRef }: { passwordModalRef: RefObject<HTMLDialogElement | null> }) {
  const passwordButtonRef = useRef<HTMLButtonElement>(null);
  const [password, setPassword] = useState<string>("");

  function handleModifyPassword() {
    // TODO: for the back
    console.log("modify password");
  }

  const handleKeyPassword = (event: KeyboardEvent) => {
    if (event.key === "Enter")
      passwordButtonRef.current?.click();
  };

  return (
    <dialog id="passwordModal" className="modal" ref={passwordModalRef}>
      <div className="modal-box">
        <h2>Change ton mot de passe ici</h2>
        <p className="text-center">Choisis un nouveau mot de passe dans le champ ci-dessous.</p>
        <fieldset className="fieldset bg-base-100 bordered w-xs p-4 mx-auto">
          <legend className="fieldset-legend">Mot de passe</legend>
          <form className="flex flex-col">
            <label className="input">
              <input
                type="password"
                placeholder="Mot de passe"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={handleKeyPassword}
              />
            </label>
          </form>
          <div className="modal-action flex justify-between">
            <button className="btn" onClick={() => passwordModalRef.current?.close()}> Annuler</button>
            <button className="btn" ref={passwordButtonRef} onClick={handleModifyPassword}> Confirmer</button>
          </div>
        </fieldset>
      </div>
    </dialog>

  );
}