import { useState, useRef } from "react";
import { useLocation, NavLink } from "react-router-dom";
import QuizPage from "../components/Quiz/QuizPage";
import Planning from "../components/Quiz/Planning";
import { useGameSocket } from "../api/gameWebsocket";
import { WebSocket } from "http";

export default function Quiz() {
  const location = useLocation();
  const sessionState = location.state?.state ?? "O";
  const superuser = location.state?.superuser ?? false;
  const regie = location.state?.regie ?? false;

  // Code actif : vient soit de la navigation admin (location.state.code),
  // soit saisi manuellement par un joueur via handleSessionCode.
  const [activeCode, setActiveCode] = useState<string | null>(
    location.state?.code ?? null
  );
  const [codeInput, setCodeInput] = useState("");

  const { isConnected, /*lastMessage, sendMessage*/ } = useGameSocket(activeCode);
  const socket = useRef(null)
  function handleSessionCode() {
    if (!codeInput) return;
    setActiveCode(codeInput);
	if (!socket.current){
		socket.current = new WebSocket(`ws://localhost:8000/ws/${codeInput}/`);

		socket.current.onopen = () => {
			console.log("WebSocket connection openend: ", socket.current);
		};
		socket.current.onerror = (event) => {
			console.error("WebSocket error:", event);
		};
		socket.current.onclose = (event) => {
			console.log("WebSocket connection closed:", event);
		};
	}
  }

  //TODO hide join team and code for member
  //TODO hide join a team for leader
  //TODO hide code for moldu

  return (
    <div className="page-content">
      {isConnected ? (
        <QuizPage
          superuser={superuser}
          regie={regie}
          status={sessionState}
          code={activeCode}
          //lastMessage={lastMessage}
          //sendMessage={sendMessage}
        />
      ) : (
        <>
          <h1 className="h-20">Bienvenue au quiz !</h1>
          <div className="flex">
            <div className="w-1/2">
              <h2>As-tu déjà créé / rejoint une équipe ?</h2>
              <div className="flex justify-center pb-8">
                <NavLink to={"/team"} className="btn">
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
                  required
                />
                <button className="btn join-item" onClick={handleSessionCode}>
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