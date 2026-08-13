import { Socket } from "socket.io";
import socketKey from "./utils/socket.util.js";

export default async function socketFun(socket: Socket) {
    console.log("socket connect: ", socket.id)

    socket.on("ping", () => {
        socket.emit("pong", "pong");
    })

    socket.on(socketKey.on.joinRoom, (roomId) => {
        socket.join(roomId);
    })

    socket.on("disconnect", () => {
        console.log("disconnect: ", socket.id)
    })


}