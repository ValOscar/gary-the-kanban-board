import { useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { WsEventType, type Card } from '@kanban/types';
import { useBoardStore } from '@/stores/boardStore';
import { useUiStore } from '@/stores/uiStore';
import { WS_URL } from '@/lib/utils';

export function useWebSocket() {
  const socketRef = useRef<Socket | null>(null);
  const {
    handleWsCardCreated,
    handleWsCardUpdated,
    handleWsCardDeleted,
    handleWsCardMoved,
  } = useBoardStore();
  const setActiveUsers = useUiStore((state) => state.setActiveUsers);
  const activeUsersRef = useRef(1);

  const connect = useCallback(() => {
    if (socketRef.current?.connected) return;

    const socket = io(WS_URL, {
      transports: ['websocket', 'polling'],
    });

    socket.on('connect', () => {
      console.log('WebSocket connected');
    });

    socket.on('disconnect', () => {
      console.log('WebSocket disconnected');
    });

    socket.on(WsEventType.CARD_CREATED, (data: { card: Card }) => {
      handleWsCardCreated(data.card);
    });

    socket.on(WsEventType.CARD_UPDATED, (data: { card: Card }) => {
      handleWsCardUpdated(data.card);
    });

    socket.on(WsEventType.CARD_DELETED, (data: { cardId: string; columnId: string }) => {
      handleWsCardDeleted(data.cardId, data.columnId);
    });

    socket.on(
      WsEventType.CARD_MOVED,
      (data: { card: Card; fromColumnId: string; toColumnId: string }) => {
        handleWsCardMoved(data.card, data.fromColumnId, data.toColumnId);
      }
    );

    socket.on(WsEventType.USER_JOINED, () => {
      activeUsersRef.current += 1;
      setActiveUsers(activeUsersRef.current);
    });

    socket.on(WsEventType.USER_LEFT, () => {
      activeUsersRef.current = Math.max(1, activeUsersRef.current - 1);
      setActiveUsers(activeUsersRef.current);
    });

    socketRef.current = socket;
  }, [handleWsCardCreated, handleWsCardUpdated, handleWsCardDeleted, handleWsCardMoved, setActiveUsers]);

  const disconnect = useCallback(() => {
    socketRef.current?.disconnect();
    socketRef.current = null;
  }, []);

  useEffect(() => {
    connect();
    return () => disconnect();
  }, [connect, disconnect]);

  return {
    socket: socketRef.current,
    isConnected: socketRef.current?.connected ?? false,
  };
}
