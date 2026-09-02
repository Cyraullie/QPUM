import { FaXmark } from "react-icons/fa6";
import createFakePoolList from "../../../utils/testFunction/createFakePoolList";
import type { poolT } from "../../../utils/type/poolType";
import { useRef, useState, type KeyboardEvent } from "react";
import { NavLink } from "react-router-dom";
import { FaArrowLeft, FaPen } from "react-icons/fa";
import { IoIosArrowDown, IoIosArrowUp } from "react-icons/io";

export default function QuestionsDatabase() {
  const pools: poolT[] = createFakePoolList();

  function createPool() {
    //TODO: for the back
    console.log("new pool created");
  }

  function deleteQuestion() {
    //TODO: for the back
    console.log("delete question")
  }

  function createNewQuestion() {
    //TODO: for the back
    console.log("new question")
  }

  function modifyQuestion() {
    //TODO: for the back
    console.log("modify question")
  }

  function modifyAnswer() {
    //TODO: for the back
    console.log("modify answer")
  }

  return (
    <div className="page-content">
      <div className="flex items-center">
        <NavLink to={"/quiz"} className="btn bg-base-100 absolute">
          <FaArrowLeft />
        </NavLink>
        <h1 className="w-full justify-center text-center">Base de données des questions</h1>
      </div>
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
                <p>Nombre de questions : {pool.questions.length}</p>
                {pool.questions.map((question) => {
                  const [showAnswer, setShowAnswer] = useState<boolean>(false);
                  const [isModifyingQuestion, setIsModifyingQuestion] = useState<boolean>(false);
                  const [isModifyingAnswer, setIsModifyingAnswer] = useState<boolean>(false);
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
                    <div className={(question.id === 0 ? "" : "border-t border-base-100") + " flex justify-between p-2"} >
                      <p className="flex items-center">{question.id + 1}.</p>
                      <div className="w-full px-6">
                        {isModifyingQuestion ?
                          <>
                            <div className="join w-full">
                              <label className="input join-item w-full">
                                <input type="text" value={question.question} required />
                              </label>
                              <button className="btn bg-base-100 join-item" onClick={modifyQuestion} ref={questionButtonRef}>Confirmer</button>
                            </div>
                            {isModifyingAnswer ?
                              <div className="join w-full">
                                <label className="input join-item w-full">
                                  <input type="text" value={question.answer} required />
                                </label>
                                <button className="btn bg-base-100 join-item" onClick={modifyAnswer} ref={answerButtonRef}>Confirmer</button>
                              </div>
                              :
                              <p className="border-t border-base-100 p-2 flex justify-center w-full bg-success">{question.answer}</p>
                            }
                          </>
                          :
                          <>
                            <p className="flex items-center w-full p-2 justify-center ">{question.question}</p>
                            {showAnswer ?
                              <>
                                {isModifyingAnswer ?
                                  <div className="join w-full">
                                    <label className="input join-item w-full">
                                      <input type="text" value={question.answer} required />
                                    </label>
                                    <button className="btn bg-base-100 join-item" onClick={modifyAnswer} ref={answerButtonRef}>Confirmer</button>
                                  </div>
                                  :
                                  <p className="border-t border-base-100 p-2 flex justify-center w-full bg-success">{question.answer}</p>
                                }
                              </>
                              : null}
                          </>
                        }
                      </div>
                      <div>
                        <div className="flex">
                          <button className="btn bg-base-100 " onClick={() => setShowAnswer(!showAnswer)}>{showAnswer ? <IoIosArrowUp /> : <IoIosArrowDown />}</button>
                          <button className="btn bg-base-100 " onClick={() => setIsModifyingQuestion(!isModifyingQuestion)}><FaPen /></button>
                          <div className="dropdown dropdown-bottom dropdown-end">
                            <div tabIndex={0} role="button" className="btn bg-error"><FaXmark /></div>
                            <ul tabIndex={-1} className="dropdown-content menu bg-base-100 rounded-box z-1 w-52 p-2 shadow-sm">
                              <button className="btn bg-error" onClick={deleteQuestion}>Confirmer</button>
                            </ul>
                          </div>
                        </div>
                        {showAnswer ?
                          <div className="flex justify-center">
                            <button className="btn bg-base-100 w-fit" onClick={() => setIsModifyingAnswer(!isModifyingAnswer)}><FaPen /></button>
                          </div>
                          : null}
                      </div>
                    </div>
                  );
                })}
                <div className="flex justify-end p-2">
                  <button className="btn bg-base-100" onClick={() => setShowNewQuestion(!showNewQuestion)}>Ajouter une nouvelle question</button>
                </div>
                {showNewQuestion ?
                  (
                    <div className="p-4 w-full flex flex-col gap-2 border rounded-2xl border-accent">
                      <input className="input w-full" type="text" placeholder="La question" required />
                      <input className="input w-full" type="text" placeholder="La réponse" required />
                      <div className="flex justify-end">
                        <button className="btn bg-base-100 " onClick={createNewQuestion}>Confirmer</button>
                      </div>
                    </div>
                  ) : null}
              </div>
            </div >
          );
        })
      }
      <div className="flex justify-end p-4">
        <button className="btn bg-base-100" onClick={createPool}>Créer un nouveau pool</button>
      </div>
    </div >
  );
}
