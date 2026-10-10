import { useEffect, useState } from "react";
import QuizInformations from "./QuizInformations";
import QuizElements from "./QuizElements";
import type { QuizState } from "../../api/context/QuizType";

export default function QuizPage(
	{ 
		superuser,
		regie,
		status,
		code,
		sendJson,
		quizState,
		setSessionState,
 		resolveComplain,
	}:
	{
		superuser: boolean,
		regie: boolean,
		status: string,
		code: string | null,
		sendJson:(action: string, message?: object) => void,
  		quizState: QuizState;
		setSessionState:(val:string) => void;
		resolveComplain: (
			username: string,
			complain: string,
			choice: "accepted" | "refused"
		) => void;
	}) {

	const [infoStage, setInfoStage] = useState<boolean>(true);

	useEffect(() => {
		setInfoStage(quizState.question == null)
	}, [quizState.question])
	return (
		<>
			{infoStage ? 
				<QuizInformations 
					superuser={superuser}
					regie={regie}
					code={code}
					sendJson={sendJson}
					quizState={quizState}
					setInfoStage={setInfoStage}
					setSessionState={setSessionState}
				/>
			: 
				<QuizElements
					superuser={superuser}
					regie={regie}
					sendJson={sendJson}
          			quizState={quizState}
					resolveComplain={resolveComplain}
				/>}
		</>
	);
}
