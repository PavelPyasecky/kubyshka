import { useEffect, useState } from 'react';

const LAP_MS = 1000;
const START = 3;

export const CountdownRing = ({ onDone }: { onDone: () => void }) => {
  const [left, setLeft] = useState(START);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (left === 1) onDone();
      else setLeft(left - 1);
    }, LAP_MS);
    return () => clearTimeout(timer);
  }, [left, onDone]);

  return (
    <span className="ring" key={left} aria-hidden="true">
      <svg viewBox="0 0 28 28">
        <circle className="ring-track" cx="14" cy="14" r="11" />
        <circle className="ring-arc" cx="14" cy="14" r="11" />
      </svg>
      <b>{left}</b>
    </span>
  );
};
