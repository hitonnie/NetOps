import { type ReactNode, useEffect, useState } from 'react';
import { gameIconUrl } from './icons';

const POINTER_QUERIES = ['(any-pointer: coarse)', '(any-pointer: fine)'] as const;
const touchOnly = () => !!window.matchMedia?.(POINTER_QUERIES[0]).matches && !window.matchMedia?.(POINTER_QUERIES[1]).matches;

/** Packet Patrol uses a mouse and keyboard. */
export function PcGate({ children }: { children: ReactNode }) {
  const [touch, setTouch] = useState(touchOnly);
  useEffect(() => {
    const queries = POINTER_QUERIES.map((query) => window.matchMedia?.(query));
    const onPointer = () => setTouch(touchOnly());
    for (const query of queries) query?.addEventListener?.('change', onPointer);
    return () => {
      for (const query of queries) query?.removeEventListener?.('change', onPointer);
    };
  }, []);

  if (touch) {
    return (
      <div className="pc-gate" role="alert">
        <div className="modal">
          <img src={gameIconUrl()} alt="" width={64} height={64} style={{ imageRendering: 'pixelated' }} />
          <h2>Packet Patrol is a PC game</h2>
          <p>It's built for a desktop or laptop with a mouse and keyboard — touch screens aren't supported. Open this page on your computer to play.</p>
        </div>
      </div>
    );
  }
  return children;
}
