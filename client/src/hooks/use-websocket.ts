import { useEffect, useCallback } from 'react';
import { wsManager } from '../lib/websocket';
import { WebSocketEvents } from '../types';

export function useWebSocket(token?: string) {
  useEffect(() => {
    if (token) {
      wsManager.connect(token);
    }

    return () => {
      if (!token) {
        wsManager.disconnect();
      }
    };
  }, [token]);

  const emit = useCallback((event: string, data?: any) => {
    wsManager.emit(event, data);
  }, []);

  const on = useCallback(<K extends keyof WebSocketEvents>(
    event: K, 
    callback: WebSocketEvents[K]
  ) => {
    wsManager.on(event, callback);
    
    return () => {
      wsManager.off(event, callback);
    };
  }, []);

  const isConnected = wsManager.isConnected();

  return {
    emit,
    on,
    isConnected
  };
}
