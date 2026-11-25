import { useState, useEffect } from "react";
import { useLocation, NavLink } from "react-router-dom";
import QuizPage from "../components/Quiz/QuizPage";
import Planning from "../components/Quiz/Planning";
import { useGameSocket } from "../api/gameWebsocket";
import type { accountT } from "../utils/type/accountType";
import { getCurrentUser } from "../api/auth";

export default function Quiz() {
  const location = useLocation();

  const [yourAccount, setYourAccount] = useState<accountT | null>(null);

  useEffect(() => {
    async function loadSession() {
      try {
        const data = await getCurrentUser();
        setYourAccount(data);
      } catch (err) {
        if (err instanceof Error) {
          console.error(err);
        }
      }
    }
    loadSession();
  }, []);

  const superuser = yourAccount?.is_superuser ?? false;
  const regie = yourAccount?.is_regie ?? false;

  // Code utilisé pour la connexion WebSocket
  const [activeCode, setActiveCode] = useState<string | null>(
    location.state?.code ?? null,
  );

  // Code actuellement écrit dans l'input
  const [codeInput, setCodeInput] = useState("");

  const { isConnected, state, sendJson, resolveComplain } =
    useGameSocket(activeCode);

  useEffect(() => {
    if (yourAccount?.is_superuser) return;
    //TODO Fix that when player want join and they cant the page reload infinitly
    if (state?.error != null) setActiveCode("");
  }, [activeCode, state]);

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
          code={activeCode}
          sendJson={sendJson}
          quizState={state}
          resolveComplain={resolveComplain}
        />
      ) : (
        <>
          <h1 className="h-20">Bienvenue au quiz !</h1>

          <div className="md:grid grid-cols-2">
            <div className="w-full">
              <h2>As-tu déjà créé / rejoint une équipe ?</h2>

              <div className="flex justify-center pb-8">
                <NavLink to="/team" className="btn">
                  <p>Va en rejoindre une</p>
                </NavLink>
              </div>
            </div>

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
          </div>
          <Planning />
          <div className="flex my-4 px-2 h-100 max-sm:h-60 sm:max-lg:h-100 max-lg:w-full items-center justify-center gap-4">
            <img
              className="h-100 max-sm:h-60 sm:max-lg:h-100"
              src="timeline.png"
            />
          </div>
        </>
      )}
    </div>
  );
}
