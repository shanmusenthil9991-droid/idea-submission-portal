import React, { useEffect, useState } from 'react';

export function formatSeconds(totalSec) {
  const safe = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function CountdownTimer({ initialSeconds, onExpire, big = false, label }) {
  const [seconds, setSeconds] = useState(Math.max(0, initialSeconds || 0));

  useEffect(() => {
    setSeconds(Math.max(0, initialSeconds || 0));
  }, [initialSeconds]);

  useEffect(() => {
    if (seconds <= 0) {
      if (onExpire) onExpire();
      return undefined;
    }

    const id = setInterval(() => {
      setSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          if (onExpire) onExpire();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(id);
  }, [seconds, onExpire]);

  if (big) {
    return <div className="big-countdown">{formatSeconds(seconds)}</div>;
  }

  const isUrgent = seconds > 0 && seconds <= 60;
  return (
    <div className={`timer-pill ${isUrgent ? 'urgent' : ''}`}>
      {label && <span>{label}:</span>}
      <span>{formatSeconds(seconds)}</span>
    </div>
  );
}
