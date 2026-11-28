import { useEffect, useRef, useState } from "react";
import ListTeam from "./ListTeam";
import { FaCheck, FaHandPaper, FaHeart, FaHeartBroken } from "react-icons/fa";
import { FaXmark } from "react-icons/fa6";
import Timer from "./Timer";
import type { QuizState } from "../../api/context/QuizType";
//TODO add life on quizState to have accurate life point from ws
export default function QuizElements({
  superuser,
  regie,
  sendJson,
  resolveComplain,
  quizState,
}: {
  superuser: boolean;
  regie: boolean;
  sendJson: (action: string, message?: object) => void;
  resolveComplain: (
    username: string,
    complain: string,
    choice: "accepted" | "refused",
  ) => void;
  quizState: QuizState;
}) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const endModalRef = useRef<HTMLDialogElement>(null);
  const [answer, setAnswer] = useState("");
  const [wrongAnswers, setWrongAnswers] = useState<string[]>([]);
  // const [hearts, setHearts] = useState<boolean[]>([true, true, true, true]);
  // const [gameOver, setGameOver] = useState<boolean>(false);
  const [pauseTimer, setPauseTimer] = useState<boolean>(false);
  const question = quizState.question;
  const revealedAnswer = quizState.answer;
  const inputRef = useRef<HTMLInputElement>(null);

  const [userStay, setUserStay] = useState<boolean>(true);
  const [showAnswer, setShowAnswer] = useState<boolean>(
    revealedAnswer !== null,
  );

  const remainingLives = Math.max(0, Math.min(4, quizState.life ?? 4));
  const hearts = Array.from(
    { length: 4 },
    (_, index) => index >= 4 - remainingLives,
  );

  const gameOver = remainingLives === 0 || quizState.answerStatus === "no_life";

  const inputsDisabled =
    gameOver ||
    showAnswer ||
    !userStay ||
    quizState.timer?.status === "paused" ||
    quizState.answerStatus === "correct";

  //const showAnswer = revealedAnswer !== null;
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setUserStay(false);
      }
    };

    const handleWindowBlur = () => {
      setUserStay(false);
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleWindowBlur);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleWindowBlur);
    };
  }, []);

  // useEffect(() => {
  // const remainingLives = Math.max(0, Math.min(4, quizState.life ?? 4));

  // setHearts(
  //   Array.from({ length: 4 }, (_, index) => index >= 4 - remainingLives),
  // );

  // setGameOver(remainingLives === 0);
  // }, [quizState.life]);

  // Nouvelle question → reset de l'état local
  useEffect(() => {
    setWrongAnswers([]);
    // setHearts([true, true, true, true]);
    // setGameOver(false);
    setAnswer("");
    setUserStay(true);
  }, [question?.question]);

  // Focus lorsque l'input devient disponible
  useEffect(() => {
    if (!inputsDisabled) {
      inputRef.current?.focus();
    }
  }, [question?.question, inputsDisabled]);

  // Réagit au verdict envoyé par le serveur après un handleAnswer
  useEffect(() => {
    if (quizState.answerStatus === "incorrect") {
      setWrongAnswers((old) => [...old, answer]);
      // setHearts((old) => {
      //   const firstAlive = old.findIndex((h) => h);
      //   if (firstAlive === -1) return old;
      //   const next = [...old];
      //   next[firstAlive] = false;
      //   return next;
      // });
      setAnswer("");
    }
    // if (quizState.answerStatus === "no_life") {
    //   setGameOver(true);
    // }
    if (quizState.answerStatus === "correct") {
      setAnswer("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quizState.answerEventId]);

  const answerChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setAnswer(e.target.value);

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Enter") {
      if (inputsDisabled) {
        setAnswer("");
        return;
      }
      buttonRef.current?.click();
    }
    // if (!(event.key >= ' ' && event.key <= 'ÿ'))
    //   event.preventDefault();
  };

  function handleNextQuestion() {
    if (!showAnswer || !question) return;

    sendJson("next");
    setShowAnswer(false);
  }

  useEffect(() => {
    if (quizState.gameStatus === "E") {
      endModalRef.current?.showModal();
    }
  }, [quizState.gameStatus]);

  function handleAnswer() {
    if (answer.trim().length === 0 || inputsDisabled) return;
    sendJson("answer", { answer });
    setWrongAnswers((old) => [...old, answer]);
    setAnswer("");
  }

  function handleReclamation(type: string) {
    if (type === "answer_right") {
      sendJson("complain", {
        complain: type,
        wrong_answers: wrongAnswers,
      });
      return;
    }

    sendJson("complain", { complain: type });
  }

  function handlePauseResume() {
    setPauseTimer(!pauseTimer);
    sendJson("pause");
  }

  function handleSkip() {
    sendJson("skip");
  }

  if (!question) {
    return (
      <div className="p-6 text-center">
        En attente de la prochaine question...
      </div>
    );
  }

  return (
    <>
      <div className="max-lg:hidden">
        <div className="grid grid-cols-3 gap-10 py-4">
          <ListTeam
            isInfo={false}
            superuser={superuser}
            regie={regie}
            leaderboard={quizState.leaderboard}
            readyCount={quizState.readyCount}
          />
          <div className="col-span-2 flex flex-col">
            <div className="text-right p-4">
              {question.counter_question}/{question.total_questions}
            </div>
            <div className="flex bordered w-full p-6 bg-base-100">
              <p className="text-center font-black w-full">
                {question.question}
              </p>
            </div>
            {showAnswer && revealedAnswer && (
              <div className="bordered bg-success text-center font-black p-4">
                {revealedAnswer.map((revealed, index) => (
                  <span key={revealed.id}>
                    {revealed.answer}
                    {index < revealedAnswer.length - 1 ? " / " : ""}
                  </span>
                ))}
              </div>
            )}
            {superuser || regie || quizState.answerStatus === "correct" ? null : (
              <div className="w-full flex justify-end">
                <div className="dropdown dropdown-center">
                  <div
                    tabIndex={0}
                    role="button"
                    className="btn m-1"
                    title="Signaler"
                  >
                    <FaHandPaper />
                  </div>
                  <ul className="dropdown-content menu bg-base-100 rounded-box z-1 p-2 shadow-sm">
                    <li className="whitespace-nowrap">
                      <a
                        onMouseDown={() => handleReclamation("question_false")}
                      >
                        <FaXmark className="inline text-error" scale={1.5} />
                        La question semble fausse.
                      </a>
                    </li>
                    <li className="whitespace-nowrap">
                      <a onMouseDown={() => handleReclamation("answer_right")}>
                        <FaCheck className="inline text-success" />
                        Ma réponse semble correcte.
                      </a>
                    </li>
                  </ul>
                </div>
              </div>
            )}
            {
              //TODO change message like front
              superuser || regie ? (
                ""
              ) : userStay ? (
                ""
              ) : (
                <p>Tu as quitté la page tu es bloqué pour cette question</p>
              )
            }

            <dialog ref={endModalRef} className="modal">
              <div className="modal-box max-w-2xl p-8">
                <h2 className="text-2xl font-black text-center mb-6">
                  Fin de la partie !
                </h2>

                <h3 className="text-lg font-bold mb-4">Classement final</h3>

                <div className="overflow-x-auto">
                  <table className="table table-zebra w-full">
                    <thead className="table w-full table-fixed">
                      <tr>
                        <th className="w-20">Rang</th>
                        <th>Équipe</th>
                        <th className="w-28 text-right">Score</th>
                      </tr>
                    </thead>

                    <tbody className="block max-h-80 overflow-y-auto">
                      {quizState.leaderboard.leaderboard.map((team) => (
                        <tr
                          className="table w-full table-fixed"
                          key={team.name}
                        >
                          <td className="w-20 font-bold">
                            {team.rank === 1
                              ? "🥇"
                              : team.rank === 2
                                ? "🥈"
                                : team.rank === 3
                                  ? "🥉"
                                  : team.rank}
                          </td>
                          <td className="font-semibold">{team.name}</td>
                          <td className="w-28 text-right">
                            {Number(team.score).toFixed(0)} pts
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="modal-action justify-center mt-8">
                  <button
                    className="btn btn-primary"
                    onClick={() => {
                      window.location.assign("/");
                    }}
                  >
                    Retour à l'accueil
                  </button>
                </div>
              </div>
            </dialog>

            {superuser || regie ? null : <div className="flex-1"></div>}
            <div className="flex w-full justify-end py-2 gap-6 items-end">
              {superuser || regie ? null : (
                <div className="flex flex-col gap-1 bordered bg-base-100 p-4 px-8">
                  <div className="flex items-center gap-1">
                    Essais restants :
                    {hearts.map((heart, index) =>
                      heart ? (
                        <FaHeart key={index} className="text-primary" />
                      ) : (
                        <FaHeartBroken key={index} className="text-base-300" />
                      ),
                    )}
                  </div>
                  {wrongAnswers.length > 0 ? (
                    <div className="max-w-xl w-full">
                      <a>
                        <FaXmark className="inline text-error" scale={1.5} />{" "}
                        Tes essais :
                      </a>

                      {wrongAnswers.map((wrongAnswer, index) => (
                        <div
                          className="max-h-24 overflow-y-auto break-words text-center"
                          key={index}
                        >
                          {wrongAnswer}
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              )}
              <Timer
                setShowAnswer={setShowAnswer}
                timer={quizState.timer}
                sendJson={sendJson}
                superuser={superuser}
              />
            </div>
            {superuser || regie ? (
              superuser ? (
                <>
                  {quizState.complains.length === 0 ? null : (
                    <div className="bordered bg-base-100 p-4 overflow-scroll scrollbar-track-accent h-60">
                      {quizState.complains.map((c) => (
                        <div
                          className="flex justify-between py-1 items-center gap-4"
                          key={`${c.username}-${c.complain}`}
                        >
                          <p>
                            {c.game_team.team_name} ({c.username})
                          </p>
                          {c.complain === "answer_right" &&
                            c.wrong_answers?.length ? (
                            <div className="flex flex-col gap-1">
                              <p className="font-bold">Réponses proposées :</p>
                              {c.wrong_answers.map((answer, index) => (
                                <p key={index} className="text-error">
                                  {answer}
                                </p>
                              ))}
                            </div>
                          ) : null}
                          {c.complain === "question_false" ? (
                            <p>
                              <FaXmark
                                className="inline text-error"
                                scale={1.5}
                              />{" "}
                              question fausse
                            </p>
                          ) : (
                            <p>
                              <FaCheck className="inline text-success" />{" "}
                              réponse correcte
                            </p>
                          )}
                          <div className="flex gap-1">
                            <button
                              className="btn"
                              onClick={() =>
                                resolveComplain(
                                  c.username,
                                  c.complain,
                                  "accepted",
                                )
                              }
                            >
                              Accepter
                            </button>
                            <button
                              className="btn"
                              onClick={() =>
                                resolveComplain(
                                  c.username,
                                  c.complain,
                                  "refused",
                                )
                              }
                            >
                              Refuser
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <button
                    onClick={handleNextQuestion}
                    className={
                      "btn my-6" + (!showAnswer ? " btn-disabled" : "")
                    }
                    disabled={!showAnswer}
                  >
                    Question suivante
                  </button>

                  <button onClick={handleSkip} className={"btn my-6"}>
                    Annuler la question
                  </button>

                  <button onClick={handlePauseResume} className={"btn"}>
                    {pauseTimer ? "Resume" : "Pause"}
                  </button>
                </>
              ) : (
                "."
              )
            ) : (
              <>
                {quizState.answerStatus === "correct" ? (
                  <div
                    role="alert"
                    className="alert alert-success alert-soft justify-center font-bold mb-2"
                  >
                    <FaCheck />
                    <span>Bonne réponse !</span>
                  </div>
                ) : null}
                <div className="flex justify-center join w-full py-2">
                  <label className="input join-item w-full">
                    <input
                      ref={inputRef}
                      type="text"
                      placeholder="Votre réponse"
                      maxLength={50}
                      value={answer}
                      onChange={answerChange}
                      onKeyDown={handleKeyDown}
                      disabled={inputsDisabled}
                      required
                    />
                  </label>
                  <button
                    ref={buttonRef}
                    className={
                      "btn join-item" + (inputsDisabled ? " btn-disabled" : "")
                    }
                    onClick={handleAnswer}
                  >
                    Entrer
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      <div className=" text-center lg:hidden flex mt-20 justify-center flex-col gap-6 mx-10">
        <p className="text-error font-bold">Cet écran est trop petit !</p>
      </div>
    </>
  );
}
