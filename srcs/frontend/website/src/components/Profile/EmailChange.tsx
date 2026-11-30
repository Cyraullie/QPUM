import { useRef, useState, type KeyboardEvent, type RefObject } from "react";
import { updateEmail } from "../../api/settings";

export default function EmailChange({
  accountEmail,
  emailModalRef,
}: {
  accountEmail: string;
  emailModalRef: RefObject<HTMLDialogElement | null>;
}) {
  const [email, setEmail] = useState<string>(accountEmail);
  const [error, setError] = useState("");
  const emailButtonRef = useRef<HTMLButtonElement>(null);

  async function handleModifyEmail() {
    try {
      setError("");

      await updateEmail(email);

      window.dispatchEvent(new Event("authChange"));

      emailModalRef.current?.close();
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      }
    }
  }

  const handleKeyEmail = (event: KeyboardEvent) => {
    if (event.key === "Enter") emailButtonRef.current?.click();
  };

  return (
    <dialog id="emailModal" className="modal" ref={emailModalRef}>
      <div className="modal-box">
        <h2>Change ton adresse email ici</h2>
        <p className="text-center">
          Choisis une nouvelle adresse email dans le champ ci-dessous.
        </p>

        {error && <p className="text-error text-center mt-2">{error}</p>}

        <fieldset className="fieldset bg-base-100 bordered w-xs p-4 mx-auto">
          <legend className="fieldset-legend">Adresse email</legend>
          <input
            type="email"
            className="input"
            placeholder="Adresse email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={handleKeyEmail}
          />
          <div className="modal-action flex justify-between">
            <button
              className="btn"
              onClick={() => emailModalRef.current?.close()}
            >
              {" "}
              Annuler
            </button>
            <button
              className="btn"
              ref={emailButtonRef}
              onClick={handleModifyEmail}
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
