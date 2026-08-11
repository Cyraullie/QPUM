import { useState, type Dispatch, type SetStateAction } from "react";

export default function LoginForm({
  setLogin,
}: {
  setLogin: Dispatch<SetStateAction<boolean>>;
}) {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [failure, setFailure] = useState<boolean>(false);
  const [errMessage, setErrMessage] = useState<string>("");

  function checkAndSend() {
    if (email.trim() === "" || password.trim() === "") {
      setFailure(true);
      setErrMessage("Les champs ne peuvent pas être vides!");
    } else {
      setFailure(false);
      //sendToBack(email, password); // TODO: create this function to send to the back
      setEmail("");
      setPassword("");
    }
  }

  return (
    <fieldset className="fieldset bg-base-300 border-primary rounded-box w-xs border p-4 mx-auto">
      <legend className="fieldset-legend">Connexion</legend>
      <form className="flex flex-col">
        {failure ? (
          <p className="text-error text-center">{errMessage}</p>
        ) : null}
        <label className="label">Email</label>
        <input
          type="email"
          className="input mb-4"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <label className="label">Mot de passe</label>
        <input
          type="password"
          className="input mb-4"
          placeholder="Mot de passe"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          className="btn btn-neutral mt-4 mx-auto mb-4"
          onClick={(e) => {
            checkAndSend();
            e.preventDefault();
          }}
        >
          Connexion
        </button>
      </form>
      <p className="link text-center my-2" onClick={() => setLogin(false)}>
        Pas encore de compte? Créer toi en un!
      </p>
    </fieldset>
  );
}
