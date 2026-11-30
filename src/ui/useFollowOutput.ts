import { type UIEvent, useLayoutEffect, useRef } from 'react';

export function useFollowOutput<T extends HTMLElement>(source: unknown, latestEntry: unknown) {
  const ref = useRef<T>(null);
  const state = useRef({ source, following: true });

  useLayoutEffect(() => {
    if (state.current.source !== source || latestEntry === undefined) {
      state.current = { source, following: true };
    }
    const output = ref.current;
    if (output && state.current.following) output.scrollTop = output.scrollHeight;
  }, [source, latestEntry]);

  return {
    ref,
    onScroll: ({ currentTarget }: UIEvent<T>) => {
      state.current.following = currentTarget.scrollHeight - currentTarget.clientHeight - currentTarget.scrollTop <= 1;
    },
  };
}
