import { useRef, useState, type KeyboardEvent } from "react";
import QuizPage from "../components/Quiz/QuizPage";

export default function Quiz() {
  const [code, setCode] = useState<string>("");
  const codeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCode(e.target.value);
  };
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [joined, setJoined] = useState<boolean>(false);

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Enter")
      buttonRef.current?.click();
  };

  function handleCode() {
    // TODO: this function
    console.log("code quiz room");
  }

  return (
    <div className="h-[calc(100vh-6rem)] page-content">
      <label className="toggle" >
        <input type="checkbox" onClick={() => setJoined(!joined)} />
      </label >
      {joined ?
        <QuizPage />
        :
        <>
          <h1 className="h-20">Bienvenue au quiz !</h1>
          <h2>Entrez le code de la room dans le champ ci-dessous</h2>
          <div className="flex justify-center join w-full py-2">
            <label className="input join-item">
              <input
                type="text"
                placeholder="code"
                value={code}
                onChange={codeChange}
                onKeyDown={handleKeyDown}
                required />
            </label>
            <button ref={buttonRef} className="btn join-item" onClick={handleCode}>Entrer</button>
          </div>
        </>}
    </div>
  );
}