import { useState } from "react";
import QuestionsDatabase from "./QuestionsDatabase";
import { FaArrowRight } from "react-icons/fa";

export default function Menu() {
  const [isDatabase, setIsDatabase] = useState<boolean>(false);

  return (
    <>
      {
        isDatabase ?
          <QuestionsDatabase />
          :
          (
            <div className="grid grid-cols-2 gap-8 py-4" >
              < div className="border rounded-2xl p-4" >
                <h1 className="text-center">Gestion des questions</h1>
                <div className="flex justify-center">
                  <button className="btn bg-base-100" onClick={() => setIsDatabase(true)}><FaArrowRight /></button>
                </div>
              </div >
              <div className="border rounded-2xl p-4">
                <h1 className="text-center">Gestion des inscriptions et comptes</h1>
              </div>
            </div >
          )
      }
    </>
  );
}
