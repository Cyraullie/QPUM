import { useEffect, useState } from "react";

export default function Countdown() {
  const eventDate: string = "2026-11-27T10:00:00";
  const [timeRemaining, setTimeRemaining] = useState<number>(0);
  const [date, setDate] = useState<Date>();

  useEffect(() => {
    const countdownInterval = setInterval(() => {
      const currentTime = new Date().getTime();
      const eventTime = new Date(eventDate).getTime();
      let remainingTime = eventTime - currentTime;

      if (remainingTime <= 0) {
        remainingTime = 0;
        clearInterval(countdownInterval);
      }

      setTimeRemaining(remainingTime);
      setDate(new Date(remainingTime));
    }, 1000);

    return () => clearInterval(countdownInterval);
  }, [eventDate, timeRemaining]);

  return (
    <div className="grid grid-flow-col gap-5 max-md:gap-3 text-center auto-cols-max justify-center pt-10">
      <div className="flex flex-col p-2 bg-accent rounded-box text-accent-content">
        <span className="countdown font-mono text-5xl max-md:text-2xl justify-center flex">
          <span
            style={
              {
                "--value": date?.getMonth(),
                "--digits": 2,
              } as React.CSSProperties
            }
          >
            {date?.getMonth()}
          </span>
        </span>
        <p className="max-md:text-xs">mois</p>
      </div>
      <div className="flex flex-col p-2 bg-accent rounded-box text-accent-content">
        <span className="countdown font-mono text-5xl max-md:text-2xl justify-center flex">
          <span
            style={
              {
                "--value": date?.getDate(),
                "--digits": 2,
              } as React.CSSProperties
            }
          >
            {date?.getDate()}
          </span>
        </span>
        <p className="max-md:text-xs">jours</p>
      </div>
      <div className="flex flex-col p-2 bg-accent rounded-box text-accent-content">
        <span className="countdown font-mono text-5xl max-md:text-2xl justify-center flex">
          <span
            style={
              {
                "--value": date?.getHours(),
                "--digits": 2,
              } as React.CSSProperties
            }
          >
            {date?.getHours()}
          </span>
        </span>
        <p className="max-md:text-xs">heures</p>
      </div>
      <div className="flex flex-col p-2 bg-accent rounded-box text-accent-content">
        <span className="countdown font-mono text-5xl max-md:text-2xl justify-center flex">
          <span
            style={
              {
                "--value": date?.getMinutes(),
                "--digits": 2,
              } as React.CSSProperties
            }
          >
            {date?.getMinutes()}
          </span>
        </span>
        <p className="max-md:text-xs">min</p>
      </div>
      <div className="flex flex-col p-2 bg-accent rounded-box text-accent-content">
        <span className="countdown font-mono text-5xl max-md:text-2xl justify-center flex">
          <span
            style={
              {
                "--value": date?.getSeconds(),
                "--digits": 2,
              } as React.CSSProperties
            }
          >
            {date?.getSeconds()}
          </span>
        </span>
        <p className="max-md:text-xs">sec</p>
      </div>
    </div>
  );
}
