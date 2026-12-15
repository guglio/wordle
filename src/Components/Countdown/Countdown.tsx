import { useEffect, useState } from 'react';
import { formatRemaining } from '../../game/daily';

/** Live hh:mm:ss countdown to `to`. */
export const Countdown = ({ to }: { to: Date }) => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <time className='countdown' dateTime={to.toISOString()}>
      {formatRemaining(to.getTime() - now)}
    </time>
  );
};
