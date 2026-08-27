import { useRef, type KeyboardEvent } from "react";
import createFakePool from "../../../utils/testFunction/createFakePool";
import type { poolT } from "../../../utils/type/poolType";

export default function AddQuestion() {
  const pools: poolT[] = createFakePool();
  const questionButtonRef = useRef<HTMLButtonElement>(null);
  const answerButtonRef = useRef<HTMLButtonElement>(null);

  function handleKeyQuestion(event: KeyboardEvent) {
    if (event.key === "Enter")
      questionButtonRef.current?.click();
  }

  function handleKeyAnswer(event: KeyboardEvent) {
    if (event.key === "Enter")
      answerButtonRef.current?.click();
  }
  return (
    <div className="border rounded-2xl collapse collapse-arrow mt-4">
      <input type="checkbox" name="profile-radio" />
      <div className="collapse-title flex items-center gap-6 justify-center">
        <h2 className="text-center">Ajouter une question</h2>
      </div>
      <div className="collapse-content ">
        <div className="flex">
          <div className="flex flex-col justify-center">
            <p className="p-2 whitespace-nowrap">Choisis la pool de questions</p>
            <select defaultValue="Choose the pool" className="select">
              <option disabled={true}>Choisis la pool de questions</option>
              {pools.map((pool) => {
                return (
                  <option>Pool numéro {pool.id}</option>
                );
              })}
            </select>
          </div>
          <div className="w-full px-8">
            <p className="p-2" >Écris la question</p>
            <div className="join w-full flex items-center justify-end ">
              <label className="w-full input validator join-item">
                <input type="text" placeholder="Écris la question" required onKeyDown={handleKeyQuestion} />
              </label>
              <button ref={questionButtonRef} className="btn btn-neutral join-item">Confirmer</button>
            </div>
            <p className="p-2" >Écris la réponse associée</p>
            <div className="join w-full flex items-center justify-end ">
              <label className="w-full input validator join-item">
                <input type="text" placeholder="Écris la réponse associée" required onKeyDown={handleKeyAnswer} />
              </label>
              <button ref={answerButtonRef} className="btn btn-neutral join-item">Confirmer</button>
            </div>
          </div>
        </div>
        <div className="flex justify-end py-4 px-8">
          <button className="btn">Ajouter</button>
        </div>
      </div>
    </div>
  );
}