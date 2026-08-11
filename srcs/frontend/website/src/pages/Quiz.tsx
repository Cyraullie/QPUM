import { useRef, useState, type KeyboardEvent } from "react";
import ListTeam from "../components/Quiz/ListTeam";
import Timer from "../components/Quiz/Timer";
import { FaFlag, FaHeart, FaHeartBroken } from "react-icons/fa";
import { MdWrongLocation } from "react-icons/md";
import type { IconType } from "react-icons";

export default function Quiz() {
  const questions: string[] = [
    "Je sais pas ?",
    "Comment tu t'appelles ?",
    "Quel est ton âge ?",
    "De quelle couleur était le cheval blanc d'Henri IV ?",
    "Poupidoup",
    "blblblb"
  ];
  const [counterQuestions, setCounterQuestions] = useState<number>(0);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [answer, setAnswer] = useState<string>("");
  const [wrongAnswers, setWrongAnswers] = useState<string[]>([]);
  const [counterWrongAnswers, setCounterWrongAnswers] = useState<number>(0);
  const [hearts, setHearts] = useState<boolean[]>([true, true, true, true, true]);
  const answerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAnswer(e.target.value);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Enter")
      buttonRef.current?.click();
  };

  function handleAnswer() {
    if (answer.trim().length !== 0 && wrongAnswers.length < 5) {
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

  return (
    < div className="page-content grid grid-cols-3 gap-10 py-4" >
      <ListTeam />
      <div className="col-span-2 flex flex-col">
        <div className="flex justify-end p-4">Question {counterQuestions + 1}/{questions.length} </div>
        <div className="flex border border-accent rounded-2xl w-full p-6 justify-center">
          {questions[counterQuestions]}
        </div>
        <div className="w-full flex justify-end">
          <button className="btn bg-base-300"><FaFlag /></button>
        </div>
        <div className="flex-1"></div>
        <div className="flex w-full justify-end py-2 gap-6 items-center">
          <div className="flex flex-col gap-1 border border-accent rounded-2xl p-2">
            <div className="flex items-center gap-1">
              Remaining life :
              {hearts.map((heart) => {
                return (
                  (heart ? <FaHeart className="text-secondary" />
                    : <FaHeartBroken className="text-secondary" />
                  )
                );
              })}
            </div>
            You tried :
            {wrongAnswers.map((wrongAnswer) => {
              return (
                <div className="flex justify-center">
                  {wrongAnswer}
                </div>
              );
            })}
          </div>
          <Timer />
        </div>
        <div className="flex justify-center join w-full py-2">
          <label className="input join-item">
            <input
              type="text"
              placeholder="Votre réponse"
              value={answer}
              onChange={answerChange}
              onKeyDown={handleKeyDown}
              required />
          </label>
          <button ref={buttonRef} className={"btn join-item" + (wrongAnswers.length === 5 ? " btn-disabled" : "")} onClick={handleAnswer}>Entrer</button>
        </div>
      </div>
    </div >
  );
}