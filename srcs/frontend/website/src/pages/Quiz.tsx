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
            <h2>As-tu déjà créé / rejoint une équipe ?</h2>
            <div className="flex justify-center">
              <NavLink to={"/team"} className="btn">
                <p>Va en rejoindre une</p>
              </NavLink>
            </div>
            <Planning />
          </>}
      </>
    </div>
  );
}
