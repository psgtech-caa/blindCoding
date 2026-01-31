/**
 * Socket.IO Client for Real-Time Updates
 * 
 * Used for:
 * - Live leaderboard updates
 * - Contest timer sync
 * - Admin start/end signals
 * - Participant activity monitoring
 */

import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

// Event types
export type SocketEvent =
  | 'contest:start'
  | 'contest:end'
  | 'contest:update'
  | 'leaderboard:update'
  | 'participant:join'
  | 'submission:new'
  | 'timer:sync';

interface ContestStartPayload {
  contestId: string;
  startTime: string;
}

interface ContestEndPayload {
  contestId: string;
  endTime: string;
}

interface LeaderboardUpdatePayload {
  contestId: string;
  entries: Array<{
    rank: number;
    rollNumber: string;
    score: number;
    testsPassed: number;
  }>;
}

interface TimerSyncPayload {
  contestId: string;
  serverTime: string;
  remainingSeconds: number;
}

type EventPayload = {
  'contest:start': ContestStartPayload;
  'contest:end': ContestEndPayload;
  'contest:update': { contestId: string };
  'leaderboard:update': LeaderboardUpdatePayload;
  'participant:join': { contestId: string; rollNumber: string };
  'submission:new': { contestId: string; participantId: string };
  'timer:sync': TimerSyncPayload;
};

/**
 * Initialize socket connection
 */
export function initSocket(serverUrl?: string): Socket {
  if (socket?.connected) {
    return socket;
  }

  socket = io(serverUrl || process.env.NEXT_PUBLIC_SOCKET_URL || '', {
    transports: ['websocket', 'polling'],
    autoConnect: true,
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
  });

  socket.on('connect', () => {
    console.log('Socket connected:', socket?.id);
  });

  socket.on('disconnect', (reason: string) => {
    console.log('Socket disconnected:', reason);
  });

  socket.on('connect_error', (error: Error) => {
    console.error('Socket connection error:', error);
  });

  return socket;
}

/**
 * Get existing socket instance
 */
export function getSocket(): Socket | null {
  return socket;
}

/**
 * Disconnect socket
 */
export function disconnectSocket(): void {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

/**
 * Join a contest room (for real-time updates)
 */
export function joinContestRoom(contestId: string): void {
  if (socket) {
    socket.emit('join:contest', { contestId });
  }
}

/**
 * Leave a contest room
 */
export function leaveContestRoom(contestId: string): void {
  if (socket) {
    socket.emit('leave:contest', { contestId });
  }
}

/**
 * Subscribe to an event
 */
export function subscribeToEvent<E extends SocketEvent>(
  event: E,
  callback: (payload: EventPayload[E]) => void
): () => void {
  if (!socket) {
    console.warn('Socket not initialized');
    return () => {};
  }

  socket.on(event, callback);

  // Return unsubscribe function
  return () => {
    socket?.off(event, callback);
  };
}

/**
 * Emit an event (for admin actions)
 */
export function emitEvent<E extends SocketEvent>(
  event: E,
  payload: EventPayload[E]
): void {
  if (socket) {
    socket.emit(event, payload);
  }
}

/**
 * Request timer sync from server
 */
export function requestTimerSync(contestId: string): void {
  if (socket) {
    socket.emit('timer:request', { contestId });
  }
}

/**
 * Notify server of participant activity
 */
export function notifyActivity(contestId: string, rollNumber: string): void {
  if (socket) {
    socket.emit('participant:activity', { contestId, rollNumber });
  }
}

/**
 * Create socket hooks for React components
 */
export function createSocketHooks() {
  return {
    useContestStart: (callback: (payload: ContestStartPayload) => void) => {
      return subscribeToEvent('contest:start', callback);
    },
    useContestEnd: (callback: (payload: ContestEndPayload) => void) => {
      return subscribeToEvent('contest:end', callback);
    },
    useLeaderboardUpdate: (callback: (payload: LeaderboardUpdatePayload) => void) => {
      return subscribeToEvent('leaderboard:update', callback);
    },
    useTimerSync: (callback: (payload: TimerSyncPayload) => void) => {
      return subscribeToEvent('timer:sync', callback);
    },
  };
}
