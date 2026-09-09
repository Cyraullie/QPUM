import { useEffect, useState } from "react";

export default function Timer() {
  const [timeLeft, setTimeLeft] = useState<number>(20);
  const totalTime = 30;

  // useEffect()


  return (
    <div className="radial-progress h-15 w-15 text-secondary bg-base-100" style={{ "--value": timeLeft / totalTime * 100 } as React.CSSProperties} role="progressbar" aria-valuenow={timeLeft} aria-valuemax={totalTime}>
      {timeLeft}s
    </div>
  );
}