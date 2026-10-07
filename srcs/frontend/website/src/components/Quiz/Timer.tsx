import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import type { TimerData } from "../../api/context/QuizType";

export default function Timer({ setShowAnswer, timer, sendJson }: { setShowAnswer: Dispatch<SetStateAction<boolean>>, timer:TimerData | null, sendJson:(action: string, message?: object) => void, }) {
	console.log(timer)
	const totalTime = timer?.duration_seconds ?? 30;
	const [timeLeft, setTimeLeft] = useState<number>(totalTime);
	const [isTimedOut, setIsTimedOut] = useState<boolean>(false);

	function handleEnd() {
		
		sendJson("timer")
		console.log("end of timer");
	}

	useEffect(() => {

		function settingTimedOut() {
			if (timeLeft === 0) {
				setShowAnswer(true);
				setIsTimedOut(true);
				handleEnd();
				return;
			}
		}
		settingTimedOut();
		if (!isTimedOut && timeLeft > 0) {
			const intervalId = setInterval(() => {
				setTimeLeft(timeLeft - 1);
			}, 1000);
			return () => clearInterval(intervalId);
		}

	}, [timeLeft]);

	return (
		<div className="radial-progress text-accent bg-base-100" style={{ "--value": timeLeft / totalTime * 100, "--size": "60px" } as React.CSSProperties} role="progressbar" aria-valuenow={timeLeft} aria-valuemax={totalTime}>
			{timeLeft}s
		</div>
	);
}
