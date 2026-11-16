import { useRef, useState, type KeyboardEvent, type RefObject } from "react";
import { updatePassword } from "../../api/settings";

export default function PasswordChange({
  passwordModalRef,
}: {
  passwordModalRef: RefObject<HTMLDialogElement | null>;
}) {
  const passwordButtonRef = useRef<HTMLButtonElement>(null);
  const [old_password, setOldPassword] = useState<string>("");
  const [new_password, setNewPassword] = useState<string>("");
  const [new_password2, setNewPassword2] = useState<string>("");
  const [error, setError] = useState("");

  async function handleModifyPassword() {
    try {
      setError("");

      await updatePassword(old_password, new_password, new_password2);

      window.dispatchEvent(new Event("authChange"));

      passwordModalRef.current?.close();
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      }
    }
  }

  const handleKeyPassword = (event: KeyboardEvent) => {
    if (event.key === "Enter") passwordButtonRef.current?.click();
  };

  return (
    <dialog id="passwordModal" className="modal" ref={passwordModalRef}>
      <div className="modal-box">
        <h2>Change ton mot de passe ici</h2>
        <p className="text-center">
          Choisis un nouveau mot de passe dans le champ ci-dessous.
        </p>

        {error && <p className="text-error text-center mt-2">{error}</p>}

        <fieldset className="fieldset bg-base-100 bordered w-xs p-4 mx-auto">
          <legend className="fieldset-legend">Mot de passe</legend>
          <label className="input">
            <input
              type="password"
              placeholder="Ancien mot de passe"
              value={old_password}
              onChange={(e) => setOldPassword(e.target.value)}
              onKeyDown={handleKeyPassword}
            />
          </label>
          <label className="input">
            <input
              type="password"
              placeholder="Nouveau mot de passe"
              value={new_password}
              onChange={(e) => setNewPassword(e.target.value)}
              onKeyDown={handleKeyPassword}
            />
          </label>
          <label className="input">
            <input
              type="password"
              placeholder="Confirmation du nouveau mot de passe"
              value={new_password2}
              onChange={(e) => setNewPassword2(e.target.value)}
              onKeyDown={handleKeyPassword}
            />
          </label>
          <div className="modal-action flex justify-between">
            <button
              className="btn"
              onClick={() => passwordModalRef.current?.close()}
            >
              {" "}
              Annuler
            </button>
            <button
              className="btn"
              ref={passwordButtonRef}
              onClick={handleModifyPassword}
            >
              {" "}
              Confirmer
            </button>
          </div>
        </fieldset>
      </div>
    </dialog>
  );
}
