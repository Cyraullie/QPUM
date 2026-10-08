import { useState } from "react";
import LoginForm from "../components/Login/loginForm";
import RegisterForm from "../components/Login/RegisterForm";

export default function Login() {
  const [login, setLogin] = useState(true);
  return (
    <div className="page-content">
      <h1>Connexion / Inscription</h1>
      {login ? (
        <>
          <h2>Si tu as déjà un compte, connecte toi</h2>
          <LoginForm setLogin={setLogin} />
        </>
      ) : (
        <>
          <h2>Crée toi un compte pour participer en tant que joueur à QPUM</h2>
          <RegisterForm setLogin={setLogin} />
        </>
      )}
    </div>
  );
}
