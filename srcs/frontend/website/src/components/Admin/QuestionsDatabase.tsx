import { FaXmark } from "react-icons/fa6";
import { useRef, useState, useEffect, type KeyboardEvent } from "react";
import { NavLink } from "react-router-dom";
import { FaArrowLeft, FaPen } from "react-icons/fa";
import { IoIosArrowDown, IoIosArrowUp } from "react-icons/io";
import type { poolT } from "../../utils/type/poolType";
import type { questionT } from "../../utils/type/questionType";
import { createQuestion, delQuestion, getQuestionList, updateQuestion } from "../../api/question";
import { createPool, delPool } from "../../api/pool";

function QuestionRow({
  question,
  index,
  loadData,
}: {
  question: questionT;
  index: number;
  loadData: () => void;
}) {
  const [showAnswer, setShowAnswer] = useState(false);
  const [isModifyingQuestion, setIsModifyingQuestion] = useState(false);
  const [isModifyingAnswer, setIsModifyingAnswer] = useState(false);
  const [questionText, setQuestionText] = useState(question.question);
  const [answerText, setAnswerText] = useState(question.answer);

  const questionButtonRef = useRef<HTMLButtonElement>(null);
  const answerButtonRef = useRef<HTMLButtonElement>(null);
  const deleteQuestionModalRef = useRef<HTMLDialogElement>(null);

  function handleKeyQuestion(event: KeyboardEvent) {
    if (event.key === "Enter") questionButtonRef.current?.click();
  }

  function handleKeyAnswer(event: KeyboardEvent) {
    if (event.key === "Enter") answerButtonRef.current?.click();
  }

  async function modifyQuestion(question_id: number) {
    await updateQuestion(question_id, undefined, questionText);
    setIsModifyingQuestion(false);
    loadData();
  }

  async function modifyAnswer(question_id: number) {
    await updateQuestion(question_id, answerText, undefined);
    setIsModifyingAnswer(false);
    loadData();
  }

  async function deleteQuestion(question_id: number) {
    await delQuestion(question_id);
    deleteQuestionModalRef.current?.close();
    loadData();
  }

  return (
    <div className={(index === 0 ? "" : "border-t-2 border-base-200") + " flex justify-between p-2"}>
      <p className="flex items-center">{index + 1}.</p>
      <div className="w-full px-6">
        <div className="flex">
          <div className={"w-full mb-1" + (isModifyingQuestion ? " join px-2" : "")}>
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
                <button className="btn join-item" onClick={() => modifyQuestion(question.id)} ref={questionButtonRef}>
                  Confirmer
                </button>
              </>
            ) : (
              <p className="flex items-center w-full p-2 justify-center">{questionText}</p>
            )}
          </div>
          <div className="flex gap-1">
            <button className="btn" onClick={() => setShowAnswer(!showAnswer)}>
              {showAnswer ? <IoIosArrowUp /> : <IoIosArrowDown />}
            </button>
            <button className="btn" onClick={() => setIsModifyingQuestion(!isModifyingQuestion)}>
              <FaPen />
            </button>
            <button className="btn bg-error" onClick={() => deleteQuestionModalRef.current?.showModal()}>
              <FaXmark />
            </button>
            <dialog ref={deleteQuestionModalRef} className="modal">
              <div className="modal-box p-8 px-10">
                <h2>Veux tu vraiment supprimer cette question?</h2>
                <p className="text-left p-2">
                  Tu ne pourras plus la récupérer. Assure toi de l'avoir ajoutée dans une autre pool.
                </p>
                <div className="modal-action">
                  <button className="btn" onClick={() => deleteQuestionModalRef.current?.close()}>
                    Annuler
                  </button>
                  <button className="btn bg-error" onClick={() => deleteQuestion(question.id)}>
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
            <div className={"w-full mt-1" + (isModifyingAnswer ? " join px-2" : "")}>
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
                  <button className="btn join-item" onClick={() => modifyAnswer(question.id)} ref={answerButtonRef}>
                    Confirmer
                  </button>
                </>
              ) : (
                <p className="border-t-2 border-base-100 p-2 flex justify-center w-full bg-success">{answerText}</p>
              )}
            </div>
            <div className="flex justify-center mt-2 w-40">
              <button className="btn w-fit" onClick={() => setIsModifyingAnswer(!isModifyingAnswer)}>
                <FaPen />
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function PoolCard({ pool, loadData }: { pool: poolT; loadData: () => void }) {
  const [showNewQuestion, setShowNewQuestion] = useState(false);
  const [msgOnButton, setMsgOnButton] = useState("Ajouter une nouvelle question");
  const [createdQuestionText, setCreatedQuestionText] = useState("");
  const [createdAnswerText, setCreatedAnswerText] = useState("");
  const deletePoolModalRef = useRef<HTMLDialogElement>(null);

  function handleNewQuestion() {
    setMsgOnButton(showNewQuestion ? "Ajouter une nouvelle question" : "Annuler");
    setShowNewQuestion(!showNewQuestion);
  }

  async function createNewQuestion(pool_id: number) {
    await createQuestion(pool_id, createdQuestionText, createdAnswerText);
    setCreatedQuestionText("");
    setCreatedAnswerText("");
    setShowNewQuestion(false);
    setMsgOnButton("Ajouter une nouvelle question");
    loadData();
  }

  async function handlePoolDelete(pool_id: number) {
    await delPool(pool_id);
    deletePoolModalRef.current?.close();
    loadData();
  }

  return (
    <div className="bordered bg-base-100 collapse collapse-arrow mt-4">
      <input type="checkbox" name="profile-radio" />
      <div className="collapse-title flex items-center gap-6 justify-center">
        <h3 className="text-center">Pool de question numéro {pool.id}</h3>
      </div>
      <div className="collapse-content">
        <p>Nombre de questions : {pool.questions.length}</p>
        {pool.questions.map((question, index) => (
          <QuestionRow key={question.id} question={question} index={index} loadData={loadData} />
        ))}
        <div className="flex justify-between p-2">
          <button className="btn bg-error" onClick={() => deletePoolModalRef.current?.showModal()}>
            Supprimer la pool
          </button>
          <dialog ref={deletePoolModalRef} className="modal">
            <div className="modal-box p-8 px-10">
              <h2>Veux tu vraiment supprimer cette pool?</h2>
              <p className="text-left p-2">
                Tu ne pourras plus récupérer les questions de cette pool, elles seront supprimées. Assure toi de
                les avoir ajoutées dans une autre pool.
              </p>
              <div className="modal-action">
                <button className="btn" onClick={() => deletePoolModalRef.current?.close()}>
                  Annuler
                </button>
                <button className="btn bg-error" onClick={() => handlePoolDelete(pool.id)}>
                  Confirmer
                </button>
              </div>
            </div>
            <form method="dialog" className="modal-backdrop">
              <button>close</button>
            </form>
          </dialog>
          <button className="btn" onClick={handleNewQuestion}>
            {msgOnButton}
          </button>
        </div>
        {showNewQuestion ? (
          <div className="p-4 w-full flex flex-col gap-2 bordered">
            <input
              className="input w-full"
              type="text"
              placeholder="La question"
              required
              value={createdQuestionText}
              onChange={(e) => setCreatedQuestionText(e.target.value)}
            />
            <input
              className="input w-full"
              type="text"
              placeholder="La réponse"
              required
              value={createdAnswerText}
              onChange={(e) => setCreatedAnswerText(e.target.value)}
            />
            <div className="flex justify-end">
              <button className="btn" onClick={() => createNewQuestion(pool.id)}>
                Confirmer
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default function QuestionsDatabase() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pools, setPools] = useState<poolT[] | null>(null);

  async function loadPools() {
    try {
      setError("");
      const data = await getQuestionList();
      setPools(data);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPools();
  }, []);

  async function handleCreatePool() {
    try {
      await createPool();
      await loadPools();
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      }
    }
  }

  if (loading) {
    return (
      <div className="page-content">
        <p>Chargement...</p>
      </div>
    );
  }

  if (error || !pools) {
    return (
      <div className="page-content">
        <p>Impossible de charger la liste des questions</p>
      </div>
    );
  }

  return (
    <div className="page-content">
      <div className="flex items-center">
        <NavLink to={"/admin"} className="btn absolute">
          <FaArrowLeft />
        </NavLink>
        <h1 className="w-full justify-center text-center">Base de données des questions</h1>
      </div>
      {pools.map((pool) => (
        <PoolCard key={pool.id} pool={pool} loadData={loadPools} />
      ))}
      <div className="flex justify-end p-4">
        <button className="btn" onClick={handleCreatePool}>
          Créer un nouveau pool
        </button>
      </div>
    </div>
  );
}