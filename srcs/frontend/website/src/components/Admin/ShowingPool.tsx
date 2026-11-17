import { useRef, useState } from "react";
import type { poolT } from "../../utils/type/poolType";
import ShowingQuestion from "./ShowingQuestion";
import { createQuestion } from "../../api/question";
import { delPool } from "../../api/pool";

export default function ShowingPool({
  pool,
  loadData,
}: {
  pool: poolT;
  loadData: () => void;
}) {
  const [showNewQuestion, setShowNewQuestion] = useState<boolean>(false);
  const [msgOnButton, setMsgOnButton] = useState<string>(
    "Ajouter une nouvelle question",
  );
  const deletePoolModalRef = useRef<HTMLDialogElement>(null);
  const [createdQuestionText, setCreatedQuestionText] = useState("");
  const [createdAnswerText, setCreatedAnswerText] = useState("");

  function handleNewQuestion() {
    if (!showNewQuestion) setMsgOnButton("Annuler");
    else setMsgOnButton("Ajouter une nouvelle question");
    setShowNewQuestion(!showNewQuestion);
  }

  async function createNewQuestion() {
    await createQuestion(pool.id, createdQuestionText, createdAnswerText);
    setCreatedQuestionText("");
    setCreatedAnswerText("");
    setShowNewQuestion(false);
    setMsgOnButton("Ajouter une nouvelle question");
    loadData();
  }

  async function handlePoolDelete() {
    await delPool(pool.id);
    deletePoolModalRef.current?.close();
    loadData();
  }

  return (
    <div className="bordered bg-base-100 collapse collapse-arrow my-4">
      <input type="checkbox" name="profile-radio" />
      <div className="collapse-title flex items-center gap-6 justify-center">
        <h3 className="text-center">Pool de question numéro {pool.id}</h3>
      </div>
      <div className="collapse-content ">
        <p>Nombre de questions : {pool.questions.length}</p>
        {pool.questions.map((question) => {
          return <ShowingQuestion question={question} loadData={loadData} />;
        })}
        <div className="flex justify-between p-2">
          <button
            className="btn bg-error"
            onClick={() => deletePoolModalRef.current?.showModal()}
          >
            Supprimer la pool
          </button>
          <dialog
            id="deletePoolModal"
            ref={deletePoolModalRef}
            className="modal"
          >
            <div className="modal-box p-8 px-10">
              <h2>Veux tu vraiment supprimer cette pool?</h2>
              <p className="text-left p-2">
                Tu ne pourras plus récupérer les questions de cette poool, elles
                seront supprimées. Assure toi de les avoir ajoutées dans une
                autre pool.
              </p>
              <div className="modal-action">
                <button
                  className="btn"
                  onClick={() => deletePoolModalRef.current?.close()}
                >
                  {" "}
                  Annuler
                </button>
                <button className="btn bg-error" onClick={handlePoolDelete}>
                  {" "}
                  Confirmer
                </button>
              </div>
            </div>
            <form method="dialog" className="modal-backdrop">
              <button>close</button>
            </form>
          </dialog>
          <button className="btn " onClick={() => handleNewQuestion()}>
            {msgOnButton}
          </button>
        </div>
        {showNewQuestion ? (
          <div className="p-4 w-full flex flex-col gap-2 bordered">
            <input
              className="input w-full"
              type="text"
              onChange={(e) => setCreatedQuestionText(e.target.value)}
              value={createdQuestionText}
              placeholder="La question"
              required
            />
            <input
              className="input w-full"
              type="text"
              onChange={(e) => setCreatedAnswerText(e.target.value)}
              value={createdAnswerText}
              placeholder="La réponse"
              required
            />
            <div className="flex justify-end">
              <button className="btn " onClick={createNewQuestion}>
                Confirmer
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
