import { useState } from "react";
import QuizInformations from "./QuizInformations";
import QuizElements from "./QuizElements";

export default function QuizPage({ superuser, regie, status, code, sendJson, lastMessage, setSessionState }: { superuser: boolean, regie: boolean, status: string, code: string | null, sendJson:(action: string, message?: object) => void, lastMessage:MessageEvent | null, setSessionState:(val:string) => void }) {
	console.log(status)
	const [infoStage, setInfoStage] = useState<boolean>(status != "O");

	console.log(regie)
	return (
		<>
			{infoStage ? <QuizInformations superuser={superuser} regie={regie} code={code} sendJson={sendJson} lastMessage={lastMessage} setInfoStage={setInfoStage} setSessionState={setSessionState}/> : <QuizElements superuser={superuser} regie={regie} sendJson={sendJson} lastMessage={lastMessage}/>}
		</>
	);
}
