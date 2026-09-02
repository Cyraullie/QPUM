import { FaXmark } from "react-icons/fa6";
import createFakePoolList from "../../../utils/testFunction/createFakePoolList";
import type { poolT } from "../../../utils/type/poolType";
import { useRef, useState, type KeyboardEvent } from "react";

export default function QuestionsDatabase() {
  const pools: poolT[] = createFakePoolList();
  const questionButtonRef = useRef<HTMLButtonElement>(null);
  const answerButtonRef = useRef<HTMLButtonElement>(null);

  function createPool() {
    //TODO: for the back
    console.log("new pool created");
  }

  function deleteQuestion() {
    //TODO: for the back

  }

  function handleKeyQuestion(event: KeyboardEvent) {
    if (event.key === "Enter")
      questionButtonRef.current?.click();
  }

  function handleKeyAnswer(event: KeyboardEvent) {
    if (event.key === "Enter")
      answerButtonRef.current?.click();
  }

  return (
    <div className="page-content">
      <h1 className="text-center">Base de données des questions</h1>
      {
        pools.map((pool) => {
          const [showNewQuestion, setShowNewQuestion] = useState<boolean>(false);
          return (
            <div className="border rounded-2xl collapse collapse-arrow mt-4">
              <input type="checkbox" name="profile-radio" />
              <div className="collapse-title flex items-center gap-6 justify-center">
                <h3 className="text-center">Pool de question numéro {pool.id}</h3>
              </div>
              <div className="collapse-content ">
                {pool.questions.map((question) => {
                  return (
                    <div className={(question.id === 0 ? "" : "border-t border-base-100") + " flex justify-between p-2"} >
                      <p className="flex items-center">{question.id}.</p>
                      <p className="flex items-center">{question.question}</p>
                      <button className="btn bg-error" onClick={deleteQuestion}><FaXmark /></button>
                    </div>
                  );
                })}
                <div className="flex justify-end p-2">
                  <button className="btn bg-base-100" onClick={() => setShowNewQuestion(!showNewQuestion)}>Ajouter une nouvelle question</button>
                </div>
                {showNewQuestion ?
                  (
                    <div className="p-4 w-full flex flex-col gap-2 border rounded-2xl border-accent">
                      <div className="join w-full">
                        <label className="input join-item w-full">
                          <input type="text" placeholder="La question" required />
                        </label>
                        <button className="btn btn-neutral join-item" onKeyDown={handleKeyQuestion}>Confirmer la question</button>
                      </div>
                      <div className="join w-full">
                        <label className="input join-item w-full">
                          <input type="text" placeholder="La réponse" required />
                        </label>
                        <button className="btn btn-neutral join-item" onKeyDown={handleKeyAnswer}>Confirmer la réponse</button>
                      </div>
                      <div className="flex justify-end">
                        <button className="btn">Confirmer</button>
                      </div>
                    </div>
                  ) : null}
              </div>
            </div>
          );
        })
      }
      <div className="flex justify-end p-4">
        <button className="btn bg-base-100" onClick={createPool}>Créer un nouveau pool</button>
      </div>
    </div >
  );
}
