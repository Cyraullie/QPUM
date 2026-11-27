import { useState, type Dispatch, type SetStateAction } from "react";
import { login } from "../../api/auth";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuthUser } from "../../api/context/AuthContext";

export default function LoginForm({
  setLogin,
}: {
  setLogin: Dispatch<SetStateAction<boolean>>;
}) {
  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [failure, setFailure] = useState<boolean>(false);
  const [errMessage, setErrMessage] = useState<string>("");

  const navigate = useNavigate();
  const location = useLocation();

  const { reload } = useAuthUser();
  async function checkAndSend() {
    if (username.trim() === "" || password.trim() === "") {
      setFailure(true);
      setErrMessage("Les champs ne peuvent pas être vides!");
      return;
    }

    try {
      await login(username, password);
      await reload();
      setFailure(false);

      window.dispatchEvent(new Event("authChange"));

      setLogin(true);

      if (location.state) {
        navigate(location.state, { state: location.pathname });
        return;
      }
      navigate("/profile", { state: location.pathname });

      setUsername("");
      setPassword("");
    } catch (_err) {
      console.error(_err);
      setFailure(true);
      setErrMessage("Identifiants incorrects");
    }
  }

  return (
    <fieldset className="fieldset bg-base-100 bordered w-xs p-4 mx-auto">
      <legend className="fieldset-legend">Connexion</legend>
      <form
        className="flex flex-col"
        onSubmit={(e) => {
          e.preventDefault();
          checkAndSend();
        }}
      >
        {failure ? (
          <p className="text-error text-center">{errMessage}</p>
        ) : null}
        <label className="label">Pseudo/Email</label>
        <input
          type="text"
          className="input mb-4"
          placeholder="Pseudo/Email"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />

        <label className="label">Mot de passe</label>
        <input
          type="password"
          className="input mb-4"
          placeholder="Mot de passe"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button type="submit" className="btn mt-4 mx-auto mb-4">
          Connexion
        </button>
      </form>
      <p className="link text-center my-2" onClick={() => setLogin(false)}>
        Pas encore de compte? Crée t'en un!
      </p>
      <p className="link text-center my-2">
        <a href="/forgot_password">Mot de passe oublié ?</a>
      </p>
    </fieldset>
  );
}
