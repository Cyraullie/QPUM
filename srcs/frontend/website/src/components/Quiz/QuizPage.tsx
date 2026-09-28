import { useState } from "react";
import { useLocation, NavLink } from "react-router-dom";
import QuizInformations from "./QuizInformations";
import QuizElements from "./QuizElements";

export default function QuizPage({superuser, status} : {superuser:boolean, status:string}) {
	const [infoStage, setInfoStage] = useState<boolean>(status != "S");


	return (
		<>
			{infoStage ? <QuizInformations superuser={superuser}/> : <QuizElements superuser={superuser}/>}
		</>
	);
}
