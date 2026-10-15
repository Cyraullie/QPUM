import { useState, type Dispatch, type SetStateAction } from "react";
import { register, sendVerificationCode } from "../../api/auth";
import { useLocation, useNavigate } from "react-router-dom";

export default function RegisterForm({
  setLogin,
}: {
  setLogin: Dispatch<SetStateAction<boolean>>;
}) {
  const [username, setUsername] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [confPassword, setConfPassword] = useState<string>("");
  const [failure, setFailure] = useState<boolean>(false);
  const [errMessage, setErrMessage] = useState<string>("");
  const [success,setSuccess] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  async function register_call() {
    try {
      await register(
        username,
        email,
        password,
        confPassword
      );
      
      setFailure(false);
      
      window.dispatchEvent(
        new Event("authChange")
      );
      try {
        await sendVerificationCode();
      }
      catch(error){}
      setSuccess(true);

      return true;

    } catch (error) {
      setFailure(true);
      setErrMessage("Registration failed");

      return false;
    }
	
  }


  async function checkAndSend() {
    const regexEmail = /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/g; //eslint-disable-line
    const passRegex = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[a-zA-Z]).{8,}$/gm;
    if (
      email.trim() === "" ||
      password.trim() === "" ||
      username.trim() === "" ||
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

      const success = await register_call();

      if (success) {
        setEmail("");
        setPassword("");
        setUsername("");
        setConfPassword("");
        if (location.state) {
          navigate(location.state, { state: location.pathname });
          return;
        }
        navigate("/profile", { state: location.pathname });
      }
    }
  }

  return (
    <fieldset className="fieldset bg-base-100 bordered w-xs p-4 mx-auto my-2">
      <legend className="fieldset-legend">Inscription</legend>
      {success && (
        <p className="text-success text-center">
          Registration successful. Check your email to verify your account.
        </p>
      )}
      <form className="flex flex-col"
          onSubmit={async (e) => {
            e.preventDefault();
            await checkAndSend();
          }}>
        {failure ? (
          <p className="text-error text-center">{errMessage}</p>
        ) : null}
        <label className="label">Pseudo</label>
        <input
          type="text"
          className="input mb-4"
          placeholder="Pseudo"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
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
          type="submit"
          className="btn mt-4 mx-auto mb-4"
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
