import { useEffect, useMemo, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';

export interface RoomParticipant {
  id: string;
  username: string;
  isSpeaking: boolean;
  isMuted: boolean;
}

interface UseRoomSocketOptions {
  apiBaseUrl?: string; // e.g., http://localhost:3000
  roomId: string;
  userInfo: { walletAddress: string; username: string };
}

export function useRoomSocket({ apiBaseUrl, roomId, userInfo }: UseRoomSocketOptions) {
  const baseUrl = useMemo(
    () => apiBaseUrl || (import.meta as any)?.env?.VITE_API_BASE_URL || 'http://localhost:3000',
    [apiBaseUrl]
  );

  const socketRef = useRef<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [participants, setParticipants] = useState<RoomParticipant[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const socket = io(baseUrl, { transports: ['websocket'] });
    socketRef.current = socket;

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));

    socket.on('error', (payload: { message: string }) => {
      setError(payload?.message || 'Socket error');
    });

    socket.on('user_joined', (payload: { user: RoomParticipant; participants: RoomParticipant[] }) => {
      setParticipants(payload.participants);
    });

    socket.on('joined_room', (payload: { participants: RoomParticipant[] }) => {
      setParticipants(payload.participants);
    });

    socket.on('user_left', (payload: { userId: string }) => {
      setParticipants(prev => prev.filter(p => p.id !== payload.userId));
    });

    socket.on('user_mute_changed', (payload: { userId: string; isMuted: boolean }) => {
      setParticipants(prev => prev.map(p => (p.id === payload.userId ? { ...p, isMuted: payload.isMuted } : p)));
    });

    socket.on('speaking_status_changed', (payload: { userId: string; isSpeaking: boolean }) => {
      setParticipants(prev => prev.map(p => (p.id === payload.userId ? { ...p, isSpeaking: payload.isSpeaking } : p)));
    });

    // Join on mount
    socket.emit('join_room', { roomId, userInfo });

    return () => {
      // Leave then disconnect
      socket.emit('leave_room', { roomId });
      socket.disconnect();
      socketRef.current = null;
    };
  }, [baseUrl, roomId, userInfo.walletAddress, userInfo.username]);

  const setMuted = (isMuted: boolean) => {
    socketRef.current?.emit('toggle_mute', { isMuted });
  };

  const setSpeaking = (isSpeaking: boolean) => {
    socketRef.current?.emit('speaking_status', { isSpeaking });
  };

  return {
    connected,
    participants,
    error,
    setMuted,
    setSpeaking,
  };
}
