import { useState } from "react";
import QuizInformations from "./QuizInformations";
import QuizElements from "./QuizElements";

export default function QuizPage() {
  const [infoStage, setInfoStage] = useState<boolean>(false);


  return (
    <>
      {infoStage ? <QuizInformations /> : <QuizElements />}
    </>
  );
}
