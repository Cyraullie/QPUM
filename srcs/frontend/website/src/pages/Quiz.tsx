import { useRef, useState, type KeyboardEvent } from "react";
import ListTeam from "../components/Quiz/ListTeam";
import Timer from "../components/Quiz/Timer";
import { FaHeart } from "react-icons/fa";

export default function Quiz() {
  const questions = [
    "Je sais pas ?",
    "Comment tu t'appelles ?",
    "Quel est ton âge ?",
    "De quelle couleur était le cheval blanc d'Henri IV ?",
    "Poupidoup",
    "blblblb"
  ];
  const [counter, setCounter] = useState<number>(0);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [answer, setAnswer] = useState<string>("");
  const [wrongAnswers, setWrongAnswers] = useState<string[]>([]);
  const answerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAnswer(e.target.value);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Enter")
      buttonRef.current?.click();
  };

  function handleAnswer() {
    if (answer.trim().length !== 0) {
      setWrongAnswers(wrongAnswers.slice().push(answer))
    }
  }

  return (
    < div className="page-content grid grid-cols-3 gap-10 py-4" >
      <ListTeam />
      <div className="col-span-2 flex flex-col">
        <div className="flex justify-end p-4">Question {counter + 1}/{questions.length} </div>
        <div className="flex border border-accent rounded-2xl w-full p-6 justify-center">
          {questions[counter]}
        </div>
        <div className="flex-1"></div>
        <div className="flex w-full justify-end py-2 gap-6">
          <div className="flex gap-1 items-center"  >
            <FaHeart className="text-secondary" />
            <FaHeart className="text-secondary" />
            <FaHeart className="text-secondary" />
            <FaHeart className="text-secondary" />
            <FaHeart className="text-secondary" />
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