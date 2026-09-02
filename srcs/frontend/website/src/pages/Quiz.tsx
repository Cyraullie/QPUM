import { useState } from "react";
import QuizPage from "../components/Quiz/QuizPage";
import Planning from "../components/Quiz/Planning";
import Menu from "../components/Quiz/superUser/Menu";

export default function Quiz() {
  const [joined, setJoined] = useState<boolean>(false);
  const superUser: boolean = (true);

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
                <div className="grid grid-cols-2">
                  <div>
                    <h2>As-tu déjà créé / rejoint une équipe ?</h2>
                  </div>
                  <Planning />
                </div>
              </>}
          </>
        )}
    </div>
  );
}
