import { FaXmark } from "react-icons/fa6";
import { useRef, useState, type KeyboardEvent } from "react";
import { NavLink } from "react-router-dom";
import { FaArrowLeft, FaPen } from "react-icons/fa";
import { IoIosArrowDown, IoIosArrowUp } from "react-icons/io";
import createFakePoolList from "../../utils/testFunction/createFakePoolList";
import type { poolT } from "../../utils/type/poolType";

export default function QuestionsDatabase() {
  const pools: poolT[] = createFakePoolList();

  function createPool() {
    //TODO: for the back
    console.log("new pool created");
  }

  return (
    <div className="page-content">
      <div className="flex items-center">
        <NavLink to={"/admin"} className="btn absolute">
          <FaArrowLeft />
        </NavLink>
        <h1 className="w-full justify-center text-center">Base de données des questions</h1>
      </div>
      {
        pools.map((pool) => {
          const [showNewQuestion, setShowNewQuestion] = useState<boolean>(false);
          const [msgOnButton, setMsgOnButton] = useState<string>("Ajouter une nouvelle question");
          const deletePoolModalRef = useRef<HTMLDialogElement>(null);

          function handleNewQuestion() {
            if (!showNewQuestion)
              setMsgOnButton("Annuler");
            else
              setMsgOnButton("Ajouter une nouvelle question");
            setShowNewQuestion(!showNewQuestion);
          }

          function createNewQuestion() {
            //TODO: for the back
            console.log("new question")
          }

          function handlePoolDelete() {
            //TODO: for the back
          }

          return (
            <div className="bordered bg-base-100 collapse collapse-arrow mt-4">
              <input type="checkbox" name="profile-radio" />
              <div className="collapse-title flex items-center gap-6 justify-center">
                <h3 className="text-center">Pool de question numéro {pool.id}</h3>
              </div>
              <div className="collapse-content ">
                <p>Nombre de questions : {pool.questions.length}</p>
                {pool.questions.map((question) => {
                  const [showAnswer, setShowAnswer] = useState<boolean>(false);
                  const [isModifyingQuestion, setIsModifyingQuestion] = useState<boolean>(false);
                  const [isModifyingAnswer, setIsModifyingAnswer] = useState<boolean>(false);
                  const questionButtonRef = useRef<HTMLButtonElement>(null);
                  const answerButtonRef = useRef<HTMLButtonElement>(null);
                  const deleteQuestionModalRef = useRef<HTMLDialogElement>(null);

                  function handleKeyQuestion(event: KeyboardEvent) {
                    if (event.key === "Enter")
                      questionButtonRef.current?.click();
                  }

                  function modifyQuestion() {
                    //TODO: for the back
                    console.log("modify question")
                  }

                  function modifyAnswer() {
                    //TODO: for the back
                    console.log("modify answer")
                  }

                  function deleteQuestion() {
                    //TODO: for the back
                    console.log("delete question")
                  }

                  function handleKeyAnswer(event: KeyboardEvent) {
                    if (event.key === "Enter")
                      answerButtonRef.current?.click();
                  }

                  return (
                    <div className={(question.id === 0 ? "" : "border-t-2 border-base-200") + " flex justify-between p-2"} >
                      <p className="flex items-center">{question.id + 1}.</p>
                      <div className="w-full px-6">
                        <div className="flex ">
                          <div className={"w-full mb-1" + (isModifyingQuestion ? " join px-2" : "")}>
                            {isModifyingQuestion ?
                              <>
                                <label className="input join-item w-full">
                                  <input type="text" value={question.question} onKeyDown={handleKeyQuestion} required />
                                </label>
                                <button className="btn join-item" onClick={modifyQuestion} ref={questionButtonRef}>Confirmer</button>
                              </>
                              :
                              <p className="flex items-center w-full p-2 justify-center ">{question.question}</p>
                            }
                          </div>
                          <div className="flex gap-1">
                            <button className="btn " onClick={() => setShowAnswer(!showAnswer)}>{showAnswer ? <IoIosArrowUp /> : <IoIosArrowDown />}</button>
                            <button className="btn " onClick={() => setIsModifyingQuestion(!isModifyingQuestion)}><FaPen /></button>
                            <button className="btn bg-error" onClick={() => deleteQuestionModalRef.current?.showModal()}><FaXmark /></button>
                            <dialog id="deleteQuestionModal" ref={deleteQuestionModalRef} className="modal">
                              <div className="modal-box p-8 px-10">
                                <h2>Veux tu vraiment supprimer cette question?</h2>
                                <p className="text-left p-2">Tu ne pourras plus la récupérer. Assure toi de l'avoir ajoutée dans une autre pool.</p>
                                <div className="modal-action">
                                  <button className="btn" onClick={() => deleteQuestionModalRef.current?.close()}> Annuler</button>
                                  <button className="btn bg-error" onClick={deleteQuestion}> Confirmer</button>
                                </div>
                              </div>
                              <form method="dialog" className="modal-backdrop">
                                <button>close</button>
                              </form>
                            </dialog>
                          </div>
                        </div>
                        {showAnswer ?
                          <div className="w-full flex">
                            <div className={"w-full mt-1" + (isModifyingAnswer ? " join px-2" : "")}>
                              {isModifyingAnswer ?
                                <>
                                  < label className="input join-item w-full">
                                    <input type="text" value={question.answer} onKeyDown={handleKeyAnswer} required />
                                  </label>
                                  <button className="btn join-item" onClick={modifyAnswer} ref={answerButtonRef}>Confirmer</button>
                                </>
                                :
                                <p className="border-t-2 border-base-100 p-2 flex justify-center w-full bg-success">{question.answer}</p>
                              }
                            </div>
                            < div className="flex justify-center mt-2 w-40">
                              <button className="btn w-fit" onClick={() => setIsModifyingAnswer(!isModifyingAnswer)}><FaPen /></button>
                            </div>
                          </div>
                          :
                          null
                        }
                      </div>
                    </div>
                  );
                })}
                <div className="flex justify-between p-2">
                  <button className="btn bg-error" onClick={() => deletePoolModalRef.current?.showModal()}>Supprimer la pool</button>
                  <dialog id="deletePoolModal" ref={deletePoolModalRef} className="modal">
                    <div className="modal-box p-8 px-10">
                      <h2>Veux tu vraiment supprimer cette pool?</h2>
                      <p className="text-left p-2">Tu ne pourras plus récupérer les questions de cette poool, elles seront supprimées. Assure toi de les avoir ajoutées dans une autre pool.</p>
                      <div className="modal-action">
                        <button className="btn" onClick={() => deletePoolModalRef.current?.close()}> Annuler</button>
                        <button className="btn bg-error" onClick={handlePoolDelete}> Confirmer</button>
                      </div>
                    </div>
                    <form method="dialog" className="modal-backdrop">
                      <button>close</button>
                    </form>
                  </dialog>
                  <button className="btn " onClick={() => handleNewQuestion()}>{msgOnButton}</button>
                </div>
                {showNewQuestion ?
                  (
                    <div className="p-4 w-full flex flex-col gap-2 bordered">
                      <input className="input w-full" type="text" placeholder="La question" required />
                      <input className="input w-full" type="text" placeholder="La réponse" required />
                      <div className="flex justify-end">
                        <button className="btn " onClick={createNewQuestion}>Confirmer</button>
                      </div>
                    </div>
                  ) : null}
              </div>
            </div>
          );
        })
      }
      < div className="flex justify-end p-4">
        <button className="btn " onClick={createPool}>Créer un nouveau pool</button>
      </div>
    </div >
  );
}
