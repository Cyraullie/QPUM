import { useState } from "react";
import { useLocation, NavLink } from "react-router-dom";

export default function Regie() {
  const [codeInput, setCodeInput] = useState("");
  const location = useLocation();

  // Code utilisé pour la connexion WebSocket
  const [activeCode, setActiveCode] = useState<string | null>(
    location.state?.code ?? null,
  );

  function handleSessionCode() {
    if (!codeInput.trim()) return;

    setActiveCode(codeInput.trim());
  }
  return (
    <div className="w-full">
      <h2>Entre le code de la session</h2>

      <div className="join w-full flex justify-center">
        <input
          type="text"
          className="input join-item"
          placeholder="code"
          value={codeInput}
          onChange={(e) => setCodeInput(e.target.value)}
        />

        <button className="btn join-item" onClick={handleSessionCode}>
          Rejoindre
        </button>
      </div>
    </div>
  );
}