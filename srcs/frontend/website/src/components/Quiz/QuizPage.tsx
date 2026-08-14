import { useRef, useState, type KeyboardEvent } from "react";
import { FaCheck, FaHandPaper, FaHeart, FaHeartBroken } from "react-icons/fa";
import { FaXmark } from "react-icons/fa6";
import type { questionT } from "../../utils/type/questionType";
import ListTeam from "./ListTeam";
import Timer from "./Timer";

export default function QuizPage() {
    const questions: questionT[] = [
        {
            id: 0,
            question: "Je sais pas ?",
            answer: "Moi non plus"
        },
        {
            id: 1,
            question: "Comment tu t'appelles ?",
            answer: "Eude"
        },
        {
            id: 2,
            question: "Quel est ton âge ?",
            answer: "360 ans"
        },
        {
            id: 3,
            question: "De quelle couleur était le cheval blanc d'Henri IV ?",
            answer: "rouge"
        },
        {
            id: 4,
            question: "Poupidoup",
            answer: "palapap"
        },
        {
            id: 5,
            question: "blblblb",
            answer: "bilibili"
        }
    ];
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

    const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Enter") {
            if (wrongAnswers.length === maxAnswers || rightAnswer.trim().length !== 0) {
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

    //TODO: do the timer and when time is done and after answer is shown, incremente the setCounterQuestions

    return (
        < div className="page-content grid grid-cols-3 gap-10 py-4" >
            <ListTeam />
            <div className="col-span-2 flex flex-col">
                <div className="flex justify-end p-4">Question {counterQuestions + 1}/{questions.length} </div>
                <div className="flex border border-accent rounded-2xl w-full p-6 justify-center">
                    {questions[counterQuestions].question}
                </div>
                <div className="w-full flex justify-end">
                    <div className="dropdown dropdown-center">
                        <div tabIndex={0} role="button" className="btn m-1 bg-base-300"><FaHandPaper /></div>
                        <ul className="dropdown-content menu bg-base-100 rounded-box z-1 p-2 shadow-sm">
                            <li className="whitespace-nowrap" onClick={handleReclamation}><a>La question semble fausse.</a></li>
                            <li className="whitespace-nowrap" onClick={handleReclamation}><a>Ma réponse semble correcte.</a></li>
                        </ul>
                    </div>
                </div>
                <div className="flex-1"></div>
                <div className="flex w-full justify-end py-2 gap-6 items-end">
                    <div className="flex flex-col gap-1 border border-accent rounded-2xl p-2">
                        <div className="flex items-center gap-1">
                            Essais restants :
                            {hearts.map((heart) => {
                                return (
                                    (heart ? <FaHeart className="text-secondary" />
                                        : <FaHeartBroken className="text-secondary" />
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
                    <button ref={buttonRef} className={"btn join-item" + (wrongAnswers.length === maxAnswers || rightAnswer.trim().length !== 0 ? " btn-disabled" : "")} onClick={handleAnswer}>Entrer</button>
                </div>
            </div>
        </div >
    );
}