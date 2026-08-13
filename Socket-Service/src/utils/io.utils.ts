import type { Socket } from "socket.io";
import { io } from "../app.js";


export const emitToUser = <T>(socketId: string, event: string, error: boolean, message: string, data: T) => {
    io.to(socketId).emit(event, {
        error: error,
        message: message,
        data: data
    })
}
