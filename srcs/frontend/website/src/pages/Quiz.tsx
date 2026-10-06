import { useState } from "react";
import { useLocation, NavLink } from "react-router-dom";
import QuizPage from "../components/Quiz/QuizPage";
import Planning from "../components/Quiz/Planning";
import { useGameSocket } from "../api/gameWebsocket";

export default function Quiz() {
  const location = useLocation();

  const sessionState = location.state?.state ?? "O";
  const superuser = location.state?.superuser ?? false;
  const regie = location.state?.regie ?? false;

  // Code utilisé pour la connexion WebSocket
  const [activeCode, setActiveCode] = useState<string | null>(
    location.state?.code ?? null
  );

  // Code actuellement écrit dans l'input
  const [codeInput, setCodeInput] = useState("");

  const {
    isConnected,
    lastMessage,
    sendJson,
  } = useGameSocket(activeCode);

  function handleSessionCode() {
    if (!codeInput.trim()) return;

    setActiveCode(codeInput.trim());
  }

  return (
    <div className="page-content">
      {isConnected ? (
        <QuizPage
          superuser={superuser}
          regie={regie}
          status={sessionState}
          code={activeCode}
		  sendJson={sendJson}
		  lastMessage={lastMessage}
        />
      ) : (
        <>
          <h1 className="h-20">Bienvenue au quiz !</h1>

          <div className="flex">
            <div className="w-1/2">
              <h2>As-tu déjà créé / rejoint une équipe ?</h2>

              <div className="flex justify-center pb-8">
                <NavLink to="/team" className="btn">
                  <p>Va en rejoindre une</p>
                </NavLink>
              </div>
            </div>

            <div className="w-1/2">
              <h2>Entre le code de la session</h2>

              <div className="join w-full flex justify-center">
                <input
                  type="text"
                  className="input join-item"
                  placeholder="code"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                />

                <button
                  className="btn join-item"
                  onClick={handleSessionCode}
                >
                  Rejoindre
                </button>
              </div>
            </div>
          </div>

          <Planning />
        </>
      )}
    </div>
  );
}