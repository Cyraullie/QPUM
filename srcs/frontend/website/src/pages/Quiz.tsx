import { useState } from "react";
import { useLocation, NavLink } from "react-router-dom";
import QuizPage from "../components/Quiz/QuizPage";
import Planning from "../components/Quiz/Planning";

export default function Quiz() {
  const location = useLocation();
  const initialJoined = location.state?.joined ?? false;
  const sessionCode = location.state?.code ?? null;
  const sessionState = location.state?.state ?? "O";
  const superuser = location.state?.superuser ?? false;
  const regie = location.state?.regie ?? false;
  
  const [joined, setJoined] = useState<boolean>(initialJoined);
  
  function handleSessionCode() {
    //TODO: for the back
  }

  //TODO hide join team and code for member
  //TODO hide join a team for leader
  //TODO hide code for moldu

  console.log(regie)
  return (
    <div className=" page-content">
      <>
        <label className="toggle" >
          <input type="checkbox" onClick={() => setJoined(!joined)} />
        </label >
        {joined ?
          <QuizPage superuser={superuser} regie={regie} status={sessionState} code={sessionCode}/>
          :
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
                  <input type="text" className="input join-item" placeholder="code" required />
                  <button className="btn join-item" onClick={handleSessionCode}>Rejoindre</button>
                </div>
              </div>
            </div>
            <Planning />
          </>}
      </>
    </div>
  );
}
