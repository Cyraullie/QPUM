import { useEffect, useState } from "react";

export default function Timer() {

  const totalTime = 30;
  const [timeLeft, setTimeLeft] = useState<number>(totalTime);
  const [isTimedOut, setIsTimedOut] = useState<boolean>(false);

  function handleEnd() {
    //TODO: for the back
    console.log("end of timer");
  }

  useEffect(() => {

    function settingTimedOut() {
      if (timeLeft === 1) {
        setIsTimedOut(true);
        handleEnd();
        return;
      }
    }
    settingTimedOut();
    if (!isTimedOut) {
      const intervalId = setInterval(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
      return () => clearInterval(intervalId);
    }

  }, [timeLeft]);

  return (
    <div className="radial-progress h-15 w-15 text-accent bg-base-100" style={{ "--value": timeLeft / totalTime * 100 } as React.CSSProperties} role="progressbar" aria-valuenow={timeLeft} aria-valuemax={totalTime}>
      {timeLeft}s
    </div>
  );
}
