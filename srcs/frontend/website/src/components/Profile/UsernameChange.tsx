import { useRef, useState, type KeyboardEvent, type RefObject } from "react";
import { updateUsername } from "../../api/settings";

export default function UsernameChange({
  usernameModalRef,
}: {
  usernameModalRef: RefObject<HTMLDialogElement | null>;
}) {
  const usernameButtonRef = useRef<HTMLButtonElement>(null);
  const [error, setError] = useState("");
  const [username, setUsername] = useState<string>("");

  const handleKeyUsername = (event: KeyboardEvent) => {
    if (event.key === "Enter") {
      usernameButtonRef.current?.click();
    }
  };

  async function handleModifyUsername() {
    try {
      setError("");

      await updateUsername(username);

      window.dispatchEvent(new Event("authChange"));

      usernameModalRef.current?.close();
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      }
    }
  }

  return (
    <dialog id="UsernameModal" className="modal" ref={usernameModalRef}>
      <div className="modal-box">
        <h2>Change ton pseudo ici</h2>
        <p className="text-center">
          Choisis un nouveau pseudo dans le champ ci-dessous.
        </p>

        {error && <p className="text-error text-center mt-2">{error}</p>}

        <fieldset className="fieldset bg-base-100 bordered w-xs p-4 mx-auto">
          <legend className="fieldset-legend">Pseudo</legend>
          <input
            type="text"
            className="input"
            placeholder="Pseudo"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            onKeyDown={handleKeyUsername}
          />
          <div className="modal-action flex justify-between">
            <button
              className="btn"
              onClick={() => usernameModalRef.current?.close()}
            >
              {" "}
              Annuler
            </button>
            <button
              className="btn"
              ref={usernameButtonRef}
              onClick={handleModifyUsername}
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
