import { useRef, useState } from "react";
import type { poolT } from "../../utils/type/poolType";
import ShowingQuestion from "./ShowingQuestion";
import { createQuestion } from "../../api/question";
import { delPool } from "../../api/pool";
import { FaXmark } from "react-icons/fa6";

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
  const [createdAnswerText, setCreatedAnswerText] = useState<string[]>([""]);

  function handleNewQuestion() {
    if (!showNewQuestion) setMsgOnButton("Annuler");
    else setMsgOnButton("Ajouter une nouvelle question");
    setShowNewQuestion(!showNewQuestion);
  }

  function handleAnswerChange(index: number, value: string) {
    setCreatedAnswerText((prev) =>
      prev.map((answer, i) => (i === index ? value : answer)),
    );
  }

  function addAnswer() {
    setCreatedAnswerText((prev) => [...prev, ""]);
  }

  function removeAnswer(index: number) {
    setCreatedAnswerText((prev) => prev.filter((_, i) => i !== index));
  }

  async function createNewQuestion() {
    const answers = createdAnswerText
      .filter((answer) => answer.trim() !== "")
      .map((answer) => ({ answer }));

    await createQuestion(pool.id, createdQuestionText, answers);

    setCreatedQuestionText("");
    setCreatedAnswerText([""]);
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
        {pool.questions.map((question, index) => {
          return (
            <ShowingQuestion
              question={question}
              loadData={loadData}
              index={index}
            />
          );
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
            {createdAnswerText.map((answer, index) => (
              <div key={index} className="flex gap-2">
                <input
                  className="input w-full"
                  type="text"
                  value={answer}
                  onChange={(e) => handleAnswerChange(index, e.target.value)}
                  placeholder={`Réponse ${index + 1}`}
                />

                {createdAnswerText.length > 1 && (
                  <button
                    className="btn bg-error"
                    onClick={() => removeAnswer(index)}
                  >
                    <FaXmark />
                  </button>
                )}
              </div>
            ))}

            <button className="btn btn-outline" onClick={addAnswer}>
              + Ajouter une réponse
            </button>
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
