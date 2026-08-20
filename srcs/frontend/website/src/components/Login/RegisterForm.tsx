import { useState, type Dispatch, type SetStateAction } from "react";

export default function RegisterForm({
  setLogin,
}: {
  setLogin: Dispatch<SetStateAction<boolean>>;
}) {
  const [pseudo, setPseudo] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [confPassword, setConfPassword] = useState<string>("");
  const [failure, setFailure] = useState<boolean>(false);
  const [errMessage, setErrMessage] = useState<string>("");

  function checkAndSend() {
    const regexEmail = /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/g; //eslint-disable-line
    const passRegex = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[a-zA-Z]).{8,}$/gm;
    if (
      email.trim() === "" ||
      password.trim() === "" ||
      pseudo.trim() === "" ||
      confPassword.trim() === ""
    ) {
      setFailure(true);
      setErrMessage("Les champs ne peuvent pas être vides!");
    } else if (!regexEmail.test(email)) {
      setFailure(true);
      setErrMessage("Merci d'entrer un email valide!");
    } else if (!passRegex.test(password)) {
      setFailure(true);
      setErrMessage(
        "Le mot de passe doit contenir au moins 8 carateres dont au moins une majuscule, une minuscule, un chiffre et un caractere spécial!",
      );
    } else if (password !== confPassword) {
      setFailure(true);
      setErrMessage(
        "Le mot de passe et la confirmation de mot de passe doivent être identiques!",
      );
    } else {
      setFailure(false);
      //sendToBack(pseudo, email, password, confPassword); // TODO: create this function to send to the back
      setEmail("");
      setPassword("");
      setPseudo("");
      setConfPassword("");
    }
  }

  return (
    <fieldset className="fieldset bg-base-300 border-primary rounded-box w-xs border p-4 mx-auto">
      <legend className="fieldset-legend">Inscription</legend>
      <form className="flex flex-col">
        {failure ? (
          <p className="text-error text-center">{errMessage}</p>
        ) : null}
        <label className="label">Pseudo</label>
        <input
          type="text"
          className="input mb-4"
          placeholder="Pseudo"
          value={pseudo}
          onChange={(e) => setPseudo(e.target.value)}
        />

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
          placeholder="Mot de pase"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <label className="label">Confirme ton mot de passe</label>
        <input
          type="password"
          className="input mb-4"
          placeholder="Confirme ton mot de passe"
          value={confPassword}
          onChange={(e) => setConfPassword(e.target.value)}
        />

        <button
          className="btn btn-neutral mt-4 mx-auto mb-4"
          onClick={(e) => {
            checkAndSend();
            e.preventDefault();
          }}
        >
          Inscription
        </button>
      </form>
      <p className="link text-center my-2" onClick={() => setLogin(true)}>
        Déjà un compte? Connecte toi ici!
      </p>
    </fieldset>
  );
}
