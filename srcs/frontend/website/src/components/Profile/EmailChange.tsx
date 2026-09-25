import { useRef, useState, type KeyboardEvent, type RefObject } from "react";

export default function EmailChange({ accountEmail, emailModalRef }: { accountEmail: string, emailModalRef: RefObject<HTMLDialogElement | null> }) {
  const [email, setEmail] = useState<string>(accountEmail);
  const emailButtonRef = useRef<HTMLButtonElement>(null);

  function handleModifyEmail() {
    // TODO: for the back
    console.log("modify email");
  }

  const handleKeyEmail = (event: KeyboardEvent) => {
    if (event.key === "Enter")
      emailButtonRef.current?.click();
  };

  return (
    <dialog id="emailModal" className="modal" ref={emailModalRef}>
      <div className="modal-box">
        <h2>Change ton adresse email ici</h2>
        <p className="text-center">Choisis une nouvelle adresse email dans le champ ci-dessous.</p>
        <fieldset className="fieldset bg-base-100 bordered w-xs p-4 mx-auto">
          <legend className="fieldset-legend">Adresse email</legend>
          <form className="flex flex-col">
            <input
              type="email"
              className="input"
              placeholder="Adresse email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={handleKeyEmail}
            />
          </form>
          <div className="modal-action flex justify-between">
            <button className="btn" onClick={() => emailModalRef.current?.close()}> Annuler</button>
            <button className="btn" ref={emailButtonRef} onClick={handleModifyEmail}> Confirmer</button>
          </div>
        </fieldset>
      </div>
    </dialog>

  );
}