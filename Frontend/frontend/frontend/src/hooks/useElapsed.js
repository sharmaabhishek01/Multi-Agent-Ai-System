import { useEffect, useState } from "react";

/** Whole seconds since `running` became true; 0 whenever it is false. */
export function useElapsed(running) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!running) return undefined;
    const startedAt = Date.now();
    const timer = setInterval(
      () => setSeconds(Math.floor((Date.now() - startedAt) / 1000)),
      1000
    );
    return () => {
      clearInterval(timer);
      setSeconds(0); // cleanup, not render: resets for the next run
    };
  }, [running]);

  return running ? seconds : 0;
}
