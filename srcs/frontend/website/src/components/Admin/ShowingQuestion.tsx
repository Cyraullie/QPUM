import { useRef, useState, type KeyboardEvent } from "react";
import type { questionT } from "../../utils/type/questionType";
import { FaXmark } from "react-icons/fa6";
import { IoIosArrowDown, IoIosArrowUp } from "react-icons/io";
import { FaPen } from "react-icons/fa";
import { delQuestion, updateQuestion } from "../../api/question";

export default function ShowingQuestion({
  question,
  loadData,
}: {
  question: questionT;
  loadData: () => void;
}) {
  const [showAnswer, setShowAnswer] = useState<boolean>(false);
  const [isModifyingQuestion, setIsModifyingQuestion] =
    useState<boolean>(false);
  const [isModifyingAnswer, setIsModifyingAnswer] = useState<boolean>(false);
  const questionButtonRef = useRef<HTMLButtonElement>(null);
  const answerButtonRef = useRef<HTMLButtonElement>(null);
  const deleteQuestionModalRef = useRef<HTMLDialogElement>(null);
  const [questionText, setQuestionText] = useState(question.question);
  const [answerText, setAnswerText] = useState(question.answer);

  function handleKeyQuestion(event: KeyboardEvent) {
    if (event.key === "Enter") questionButtonRef.current?.click();
  }

  async function modifyQuestion() {
    await updateQuestion(question.id, undefined, questionText);
    setIsModifyingQuestion(false);
    loadData();
  }

  async function modifyAnswer() {
    await updateQuestion(question.id, answerText, undefined);
    setIsModifyingAnswer(false);
    loadData();
  }

  async function deleteQuestion() {
    await delQuestion(question.id);
    deleteQuestionModalRef.current?.close();
    loadData();
  }

  function handleKeyAnswer(event: KeyboardEvent) {
    if (event.key === "Enter") answerButtonRef.current?.click();
  }
  return (
    <div
      className={
        (question.id === 0 ? "" : "border-t-2 border-base-200") +
        " flex justify-between p-2"
      }
    >
      <p className="flex items-center">{question.id + 1}.</p>
      <div className="w-full px-6">
        <div className="flex ">
          <div
            className={
              "w-full mb-1" + (isModifyingQuestion ? " join px-2" : "")
            }
          >
            {isModifyingQuestion ? (
              <>
                <label className="input join-item w-full">
                  <input
                    type="text"
                    value={questionText}
                    onChange={(e) => setQuestionText(e.target.value)}
                    onKeyDown={handleKeyQuestion}
                    required
                  />
                </label>
                <button
                  className="btn join-item"
                  onClick={modifyQuestion}
                  ref={questionButtonRef}
                >
                  Confirmer
                </button>
              </>
            ) : (
              <p className="flex items-center w-full p-2 justify-center ">
                {question.question}
              </p>
            )}
          </div>
          <div className="flex gap-1">
            <button className="btn " onClick={() => setShowAnswer(!showAnswer)}>
              {showAnswer ? <IoIosArrowUp /> : <IoIosArrowDown />}
            </button>
            <button
              className="btn "
              onClick={() => setIsModifyingQuestion(!isModifyingQuestion)}
            >
              <FaPen />
            </button>
            <button
              className="btn bg-error"
              onClick={() => deleteQuestionModalRef.current?.showModal()}
            >
              <FaXmark />
            </button>
            <dialog
              id="deleteQuestionModal"
              ref={deleteQuestionModalRef}
              className="modal"
            >
              <div className="modal-box p-8 px-10">
                <h2>Veux tu vraiment supprimer cette question?</h2>
                <p className="text-left p-2">
                  Tu ne pourras plus la récupérer. Assure toi de l'avoir ajoutée
                  dans une autre pool.
                </p>
                <div className="modal-action">
                  <button
                    className="btn"
                    onClick={() => deleteQuestionModalRef.current?.close()}
                  >
                    {" "}
                    Annuler
                  </button>
                  <button className="btn bg-error" onClick={deleteQuestion}>
                    {" "}
                    Confirmer
                  </button>
                </div>
              </div>
              <form method="dialog" className="modal-backdrop">
                <button>close</button>
              </form>
            </dialog>
          </div>
        </div>
        {showAnswer ? (
          <div className="w-full flex">
            <div
              className={
                "w-full mt-1" + (isModifyingAnswer ? " join px-2" : "")
              }
            >
              {isModifyingAnswer ? (
                <>
                  <label className="input join-item w-full">
                    <input
                      type="text"
                      value={answerText}
                      onChange={(e) => setAnswerText(e.target.value)}
                      onKeyDown={handleKeyAnswer}
                      required
                    />
                  </label>
                  <button
                    className="btn join-item"
                    onClick={modifyAnswer}
                    ref={answerButtonRef}
                  >
                    Confirmer
                  </button>
                </>
              ) : (
                <p className="border-t-2 border-base-100 p-2 flex justify-center w-full bg-success">
                  {question.answer}
                </p>
              )}
            </div>
            <div className="flex justify-center mt-2 w-40">
              <button
                className="btn w-fit"
                onClick={() => setIsModifyingAnswer(!isModifyingAnswer)}
              >
                <FaPen />
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
