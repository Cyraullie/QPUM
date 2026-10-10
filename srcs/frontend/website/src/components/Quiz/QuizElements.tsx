import { useRef, useState, type KeyboardEvent } from "react";
import ListTeam from "./ListTeam";
import { FaCheck, FaHandPaper, FaHeart, FaHeartBroken } from "react-icons/fa";
import { FaXmark } from "react-icons/fa6";
import Timer from "./Timer";
import { createFakeQuestion } from "../../utils/testFunction/createFakeQuestion";
import type { complainT } from "../../utils/type/complainType";
import createFakeComplaint from "../../utils/testFunction/createFakeComplaint";

export default function QuizElements({ superuser, regie }: { superuser: boolean, regie: boolean }) {
  const questions = createFakeQuestion();
  const [counterQuestions, setCounterQuestions] = useState<number>(0);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [answer, setAnswer] = useState<string>("");
  const [wrongAnswers, setWrongAnswers] = useState<string[]>([]);
  const [counterWrongAnswers, setCounterWrongAnswers] = useState<number>(0);
  const [hearts, setHearts] = useState<boolean[]>([true, true, true, true]);
  const answerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAnswer(e.target.value);
  };
  const [rightAnswer, setRightAnswer] = useState<string>("");
  const maxAnswers: number = 4;
  const [showAnswer, setShowAnswer] = useState<boolean>(false);
  const [teamSignalement, setTeamSignalement] = useState<complainT[]>(createFakeComplaint());

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Enter") {
      if (wrongAnswers.length === maxAnswers || rightAnswer.trim().length !== 0 || showAnswer) {
        setAnswer("");
        return;
      }
      buttonRef.current?.click();

    }
  };

  function handleAnswer() {
    if (answer.trim().length !== 0) {
      // TODO: la vraie fonction qui enverra au back plutôt que de faire la vérif au front
      if (answer === questions[counterQuestions].answer) {
        setRightAnswer(answer);
        setAnswer("");
      }
      else {
        if (wrongAnswers.length < maxAnswers) {
          setWrongAnswers((oldAnswers) => [...oldAnswers, answer]);
          setHearts(hearts.map((heart, index) => {
            if (index <= counterWrongAnswers)
              return (false);
            else
              return (heart);
          }));
          setCounterWrongAnswers(counterWrongAnswers + 1);
          setAnswer("");
        }
      }
    }
  }

  function handleReclamation() {
    //TODO: this function
    console.log("réclamation!");
  }

  function handleComplain() {
    //TODO: for the back
  }

  function handleNextQuestion() {
    //TODO: for the back
    if (counterQuestions < questions.length - 1)
      setCounterQuestions(counterQuestions + 1);
  }

  //TODO: do the timer and when time is done and after answer is shown, incremente the setCounterQuestions

  return (
    < div className="grid grid-cols-3 gap-10 py-4" >
      <ListTeam isInfo={false} superuser={superuser} regie={regie} />
      <div className="col-span-2 flex flex-col">
        <div className="flex justify-end p-4">Question {counterQuestions + 1}/{questions.length} </div>
        <div className="flex bordered w-full p-6 bg-base-100 ">
          <p className="text-center font-black w-full">
            {questions[counterQuestions].question}
          </p>
        </div>
        {showAnswer ?
          <div className="bordered bg-success text-center font-black p-4">
            <p>{questions[counterQuestions].answer}</p>
          </div>
          : null}
        {superuser || regie ? null : (
          <div className="w-full flex justify-end">
            <div className="dropdown dropdown-center">
              <div tabIndex={0} role="button" className="btn m-1" title="Signaler"><FaHandPaper /></div>
              <ul className="dropdown-content menu bg-base-100 rounded-box z-1 p-2 shadow-sm">
                <li className="whitespace-nowrap" onClick={handleReclamation}><a><FaXmark className="inline text-error" scale={1.5} />La question semble fausse.</a></li>
                <li className="whitespace-nowrap" onClick={handleReclamation}><a><FaCheck className="inline text-success" />Ma réponse semble correcte.</a></li>
              </ul>
            </div>
          </div>
        )}
        {superuser || regie ? null : (<div className="flex-1"></div>)}
        <div className="flex w-full justify-end py-2 gap-6 items-end">

          {superuser || regie ? null : (
            <div className="flex flex-col gap-1 bordered bg-base-100 p-4 px-8">
              <div className="flex items-center gap-1">
                Essais restants :
                {hearts.map((heart) => {
                  return (
                    (heart ? <FaHeart className="text-primary" />
                      : <FaHeartBroken className="text-base-300" />
                    )
                  );
                })}
              </div>
              {wrongAnswers.length > 0 ?
                <>
                  <a><FaXmark className="inline text-error" scale={1.5} /> Tes essais :</a>
                  {wrongAnswers.map((wrongAnswer) => {
                    return (
                      <div className="flex justify-center" key={wrongAnswers.indexOf(wrongAnswer)}>
                        {wrongAnswer}
                      </div>
                    );
                  })}
                </>
                : null
              }
              {rightAnswer.trim().length !== 0 ?
                <>
                  <a><FaCheck className="inline text-success" /> Ta bonne réponse : </a>
                  <div className="flex justify-center">{rightAnswer}</div>
                </> : null}
            </div>
          )}
          <Timer setShowAnswer={setShowAnswer} />
        </div>
        {superuser || regie ?
          <>
            {teamSignalement.length === 0 ? null
              :
              <div className="bordered bg-base-100 p-4 overflow-scroll scrollbar-track-accent h-60">
                {teamSignalement.map((team) => {
                  return (
                    <div className="flex justify-between py-1 items-center">
                      <p>{team.team.name}</p>
                      {team.type === "questionFalse" ? <p><FaXmark className="inline text-error" scale={1.5} /> question fausse</p> : <p><FaCheck className="inline text-success" /> réponse correcte</p>}
                      <button className="btn" onClick={handleComplain}>Problème réglée</button>
                    </div>
                  );
                })}
              </div>
            }
            < button
              onClick={handleNextQuestion}
              className={"btn my-6" + (!showAnswer ? " btn-disabled" : "")}
              disabled={!showAnswer}
            >
              Question suivante
            </button>
          </>
          : (
            <div className="flex justify-center join w-full py-2">
              <label className="input join-item w-full">
                <input
                  type="text"
                  placeholder="Votre réponse"
                  value={answer}
                  onChange={answerChange}
                  onKeyDown={handleKeyDown}
                  required />
              </label>
              <button ref={buttonRef} className={"btn join-item" + (wrongAnswers.length === maxAnswers || rightAnswer.trim().length !== 0 || showAnswer ? " btn-disabled" : "")} onClick={handleAnswer}>Entrer</button>
            </div>
          )}
      </div>
    </div >
  );
}