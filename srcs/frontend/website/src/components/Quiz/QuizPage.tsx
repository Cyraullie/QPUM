import { useState } from "react";
import QuizInformations from "./QuizInformations";
import QuizElements from "./QuizElements";

export default function QuizPage({ superuser, regie, status, code }: { superuser: boolean, regie: boolean, status: string, code: string | null }) {
	const [infoStage, setInfoStage] = useState<boolean>(status != "S");

	console.log(regie)
	return (
		<>
			{infoStage ? <QuizInformations superuser={superuser} regie={regie} code={code} /> : <QuizElements superuser={superuser} regie={regie} />}
		</>
	);
}
