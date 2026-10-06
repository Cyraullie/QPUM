import { useState } from "react";
import QuizInformations from "./QuizInformations";
import QuizElements from "./QuizElements";

export default function QuizPage({ superuser, regie, status, code, sendJson, lastMessage }: { superuser: boolean, regie: boolean, status: string, code: string | null, sendJson:(action: string, message?: object) => void, lastMessage:string }) {
	const [infoStage, setInfoStage] = useState<boolean>(status != "S");

	console.log(regie)
	return (
		<>
			{infoStage ? <QuizInformations superuser={superuser} regie={regie} code={code} sendJson={sendJson} lastMessage={lastMessage} setInfoStage={setInfoStage}/> : <QuizElements superuser={superuser} regie={regie} />}
		</>
	);
}
