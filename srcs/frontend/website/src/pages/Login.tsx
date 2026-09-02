import { useState } from "react";
import LoginForm from "../components/Login/loginForm";
import RegisterForm from "../components/Login/RegisterForm";

export default function Login() {
  const [login, setLogin] = useState(false);
  return (
    <div className="page-content">
      <h1>Connexion / Inscription</h1>
      {login ? (
        <LoginForm setLogin={setLogin} />
      ) : (
        <RegisterForm setLogin={setLogin} />
      )}
    </div>
  );
}
