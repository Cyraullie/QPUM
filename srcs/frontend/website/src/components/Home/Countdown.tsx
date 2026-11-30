import { useEffect, useState } from "react";

export default function Countdown() {
  const eventDate: string = "2026-11-28T11:00:00";
  const [timeRemaining, setTimeRemaining] = useState<number>(0);
  const [day, setDay] = useState<number>(0);
  const [hour, setHour] = useState<number>(0);
  const [minute, setMinute] = useState<number>(0);
  const [second, setSecond] = useState<number>(0);

  useEffect(() => {
    const countdownInterval = setInterval(() => {
      const currentTime = new Date().getTime();
      const eventTime = new Date(eventDate).getTime();
      let remainingTime = eventTime - currentTime;

      if (remainingTime <= 0) {
        remainingTime = 0;
        clearInterval(countdownInterval);
      }

      setTimeRemaining((remainingTime / 1000));
      setDay(Math.floor(timeRemaining / 86400));
      setHour(Math.floor((timeRemaining % 86400) / 3600));
      setMinute(Math.floor((timeRemaining % 3600) / 60))
      setSecond(Math.floor(timeRemaining % 60));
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
                "--value": 0,
                "--digits": 2,
              } as React.CSSProperties
            }
          >
            {0}
          </span>
        </span>
        <p className="max-md:text-xs">mois</p>
      </div>
      <div className="flex flex-col p-2 bg-accent rounded-box text-accent-content">
        <span className="countdown font-mono text-5xl max-md:text-2xl justify-center flex">
          <span
            style={
              {
                "--value": day,
                "--digits": 2,
              } as React.CSSProperties
            }
          >
            {day}
          </span>
        </span>
        <p className="max-md:text-xs">jours</p>
      </div>
      <div className="flex flex-col p-2 bg-accent rounded-box text-accent-content">
        <span className="countdown font-mono text-5xl max-md:text-2xl justify-center flex">
          <span
            style={
              {
                "--value": hour,
                "--digits": 2,
              } as React.CSSProperties
            }
          >
            {hour}
          </span>
        </span>
        <p className="max-md:text-xs">heures</p>
      </div>
      <div className="flex flex-col p-2 bg-accent rounded-box text-accent-content">
        <span className="countdown font-mono text-5xl max-md:text-2xl justify-center flex">
          <span
            style={
              {
                "--value": minute,
                "--digits": 2,
              } as React.CSSProperties
            }
          >
            {minute}
          </span>
        </span>
        <p className="max-md:text-xs">min</p>
      </div>
      <div className="flex flex-col p-2 bg-accent rounded-box text-accent-content">
        <span className="countdown font-mono text-5xl max-md:text-2xl justify-center flex">
          <span
            style={
              {
                "--value": second,
                "--digits": 2,
              } as React.CSSProperties
            }
          >
            {second}
          </span>
        </span>
        <p className="max-md:text-xs">sec</p>
      </div>
    </div>
  );
}
