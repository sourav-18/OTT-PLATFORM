import express from "express";
import http from "http";
import { Server as socketIoServer } from "socket.io";
import socketFun from "./socket.js";
import cors from "cors";
import uploadRouter from "./routes/upload.route.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({extended:true}));

app.use("/api/v1/uploads",uploadRouter);

const httpsOptions = {}
const httpServer = http.createServer(httpsOptions, app);

export const io = new socketIoServer(httpServer, {
    allowEIO3: true,
    serveClient: true,
    cors: {
        origin: "*",
        credentials: true,
    },
    pingTimeout: 20000,
    pingInterval: 1000,
    // transports: ["websocket"],
});

io.on("connection", socketFun); //todo join validation add


export default httpServer;


