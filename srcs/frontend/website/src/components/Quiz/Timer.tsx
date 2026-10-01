import { useEffect, useState } from "react";

export default function Timer() {
	
	const totalTime = 30;
	const [timeLeft, setTimeLeft] = useState<number>(totalTime);

	useEffect(() => {

	const intervalId = setInterval(() => {
		setTimeLeft(timeLeft - 1);
	}, 1000);

 	 return () => clearInterval(intervalId);
	}, );

	return (
		<div className="radial-progress h-15 w-15 text-accent bg-base-100" style={{ "--value": timeLeft / totalTime * 100 } as React.CSSProperties} role="progressbar" aria-valuenow={timeLeft} aria-valuemax={totalTime}>
			{timeLeft}s
		</div>
	);
}
