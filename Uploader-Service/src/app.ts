import express from "express";
import type { Express } from "express";
import cors from "cors";
import uploadRoute from "./routes/upload.route.js"

const app: Express = express();

app.use(express.json({ limit: "1mb" }));
app.use(cors());
app.use(express.urlencoded({extended:true}))

app.use("/api/v1/uploads",uploadRoute);

export default app;


