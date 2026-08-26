import { useRef, useState, type KeyboardEvent } from "react";
import QuizPage from "../components/Quiz/QuizPage";
import Planning from "../components/Quiz/Planning";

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
          <div className="grid grid-cols-2">
            <div>
              <p>As-tu déjà créé / rejoint une équipe ?</p>

            </div>
			<Planning />

          </div>
        </>}
    </div>
  );
}
