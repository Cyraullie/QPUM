import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import type { TimerData } from "../../api/context/QuizType";

export default function Timer({
	setShowAnswer,
	timer,
	sendJson,
	pauseTimer,
	superuser
}: {
	setShowAnswer: Dispatch<SetStateAction<boolean>>;
	timer: TimerData | null;
	sendJson: (action: string, message?: object) => void;
	pauseTimer: boolean;
	superuser:boolean;
}) {
	const totalTime = timer?.duration_seconds ?? 30;

	const [timeLeft, setTimeLeft] = useState<number>(totalTime);
	const [isTimedOut, setIsTimedOut] = useState<boolean>(false);

	function handleEnd() {
		if (superuser)
			sendJson("timer");
		console.log("end of timer");
	}

	useEffect(() => {
		if (!timer) {
			return;
		}

		setTimeLeft(timer.duration_seconds);
		setIsTimedOut(false);
		setShowAnswer(false);
	}, [timer?.started_at]);

	useEffect(() => {
		if (isTimedOut || timeLeft <= 0) {
			if (timeLeft === 0 && !isTimedOut) {
				setShowAnswer(true);
				setIsTimedOut(true);
				handleEnd();
			}
			return;
		}

		const intervalId = setInterval(() => {
			if (!pauseTimer)
				setTimeLeft((prev) => prev - 1);
		}, 1000);

		return () => clearInterval(intervalId);
	}, [timeLeft, isTimedOut, pauseTimer]);

	return (
		<div
			className="radial-progress text-accent bg-base-100"
			style={{
				"--value": (timeLeft / totalTime) * 100,
				"--size": "60px",
			} as React.CSSProperties}
			role="progressbar"
			aria-valuenow={timeLeft}
			aria-valuemax={totalTime}
		>
			{timeLeft}s
		</div>
	);
}