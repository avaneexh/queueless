import { io } from "socket.io-client";

import { getSocketBaseUrl } from "./api";

export const socket = io(getSocketBaseUrl(), {
  autoConnect: false,
  transports: ["websocket", "polling"],
});

