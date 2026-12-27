import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { API_URL } from '../config/api';

export const socket = io(new URL(API_URL).origin, {
  autoConnect: false,
  // Read on every attempt, so a new login never reuses the last member's token.
  auth: (send) => send({ token: localStorage.getItem('token') }),
});

// Runs the latest version of the handler for as long as the component is shown.
export function useSocketEvent<T>(event: string, handler: (data: T) => void) {
  const latest = useRef(handler);
  latest.current = handler;
  useEffect(() => {
    const listener = (data: T) => latest.current(data);
    socket.on(event, listener);
    return () => void socket.off(event, listener);
  }, [event]);
}
