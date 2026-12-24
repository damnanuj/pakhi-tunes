import { io } from "socket.io-client";
import { getAuthToken } from "src/features/auth/store/authStore";
import { ENV } from "src/utils/constants/env";
import type { ActiveSession, SessionQueueTrack } from "../types/session.types";

export type RoomAnswer = {
  ok: boolean;
  error?: string;
  session?: ActiveSession;
  queue?: SessionQueueTrack[];
  item?: SessionQueueTrack;
  /** clock:sync only: the server's time. */
  now?: number;
};

// Socket messages are untyped at the wire; handlers say what they expect.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Handlers = Record<string, (payload: any) => void>;

const ANSWER_TIMEOUT_MS = 8_000;
/** A server that was asleep needs up to a minute to start. */
const CONNECT_TIMEOUT_MS = 60_000;
/** A running attempt gets this long before connect() starts a new one… */
const ATTEMPT_MS = 20_000;
/** …and after a failed one it waits this long. */
const RETRY_GAP_MS = 3_000;

export const OFFLINE: RoomAnswer = {
  ok: false,
  error: "Can't reach the room server. Check your internet and try again.",
};

// → one socket for the whole app; each connection signs in with the current account
const socket = io(ENV.SOCKET_URL, {
  autoConnect: false,
  auth: (send) => send({ token: getAuthToken() }),
  transports: ["websocket", "polling"],
  reconnectionDelayMax: 5_000,
});

let triedAt = 0;
let isTrying = false;
let waiting: Promise<boolean> | null = null;

function markAttempt() {
  triedAt = Date.now();
  isTrying = true;
}

function markResult() {
  isTrying = false;
}

socket.io.on("reconnect_attempt", markAttempt);
socket.on("connect", markResult);
socket.on("connect_error", markResult);

function waitForConnection() {
  return new Promise<boolean>((resolve) => {
    const finish = () => {
      clearTimeout(timer);
      socket.off("connect", finish);
      socket.off("connect_error", onError);
      resolve(socket.connected);
    };
    // → the server refused this account; everything else is tried again
    const onError = () => {
      if (!socket.active) finish();
    };
    const timer = setTimeout(finish, CONNECT_TIMEOUT_MS);
    socket.on("connect", finish);
    socket.on("connect_error", onError);
  });
}

export const sessionSocketService = {
  isConnected: () => socket.connected,

  /**
   * Opens the connection, or tries again right now if it is down. Safe to call
   * often. The socket's own retries use timers, which stop while the screen is
   * off, so player and network events call this too (see useRoomConnection).
   */
  connect({ fresh = false } = {}) {
    if (!getAuthToken()) return;
    if (!fresh) {
      const wait = isTrying ? ATTEMPT_MS : RETRY_GAP_MS;
      if (socket.connected || Date.now() - triedAt < wait) return;
    }
    markAttempt();
    socket.disconnect().connect();
  },

  /** True once connected. Everyone who waits shares the same attempt. */
  ready(): Promise<boolean> {
    if (socket.connected) return Promise.resolve(true);
    if (!getAuthToken()) return Promise.resolve(false);
    this.connect();
    waiting ??= waitForConnection().finally(() => {
      waiting = null;
    });
    return waiting;
  },

  disconnect() {
    triedAt = 0;
    markResult();
    socket.disconnect();
  },

  /** Tells the server something. Dropped while offline: reconnecting syncs the whole room. */
  emit(event: string, payload: object = {}) {
    if (socket.connected) socket.emit(event, payload);
  },

  /** Asks the server something. Never throws: no answer is an answer with ok: false. */
  async request(
    event: string,
    payload: object = {},
    timeoutMs = ANSWER_TIMEOUT_MS
  ): Promise<RoomAnswer> {
    if (!socket.connected) return OFFLINE;
    try {
      return (await socket.timeout(timeoutMs).emitWithAck(event, payload)) ?? OFFLINE;
    } catch {
      return OFFLINE;
    }
  },

  /** Listens to several events at once; call the result to stop. */
  listen(handlers: Handlers) {
    const entries = Object.entries(handlers);
    for (const [event, handler] of entries) socket.on(event, handler);
    return () => {
      for (const [event, handler] of entries) socket.off(event, handler);
    };
  },
};
