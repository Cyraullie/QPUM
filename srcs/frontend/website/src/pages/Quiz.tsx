import { useState } from "react";
import QuizPage from "../components/Quiz/QuizPage";
import Planning from "../components/Quiz/Planning";
import Menu from "../components/Quiz/superUser/Menu";
import { NavLink } from "react-router-dom";

export default function Quiz() {
  const [joined, setJoined] = useState<boolean>(false);
  const superUser: boolean = (false);

  return (
    <div className=" page-content">
      {superUser ?
        <Menu />
        :
        (
          <>
            <label className="toggle" >
              <input type="checkbox" onClick={() => setJoined(!joined)} />
            </label >
            {joined ?
              <QuizPage />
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
        )}
    </div>
  );
}
