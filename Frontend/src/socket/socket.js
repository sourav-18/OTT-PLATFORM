import { io } from "socket.io-client";

let socket = null;
export function initSocket() {
  socket = io(import.meta.env.VITE_SOCKET_URL, {
    reconnectionDelayMax: 10000,
  });

  return socket;
}
