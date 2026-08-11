import express from "express";
import type { ErrorRequestHandler, Express, NextFunction, Request, Response } from "express";
import cors from "cors";
import uploadRoute from "./routes/upload.route.js"
import videoRouter from "./routes/video.route.js"
import "./db/mongo/index.js";
import { ApiError, InValidRouteError } from "./core/ApiError.core.js";

const app: Express = express();

app.use(express.json({ limit: "10mb" }));
app.use(cors());
app.use(express.urlencoded({ extended: true }))

app.use((req, res, next) => {
    if (!req.body) req.body = {};
    next()
})

app.use("/api/v1/uploads", uploadRoute);
app.use("/api/v1/videos", videoRouter);

app.use((req, res, next) => {
    console.log(req.originalUrl)
    next(new InValidRouteError())
})


app.use((err: ErrorRequestHandler, req: Request, res: Response, next: NextFunction) => {
    const apiErrorResponse = ApiError.getResponse(err);
    return res.status(apiErrorResponse.statusCode).json(apiErrorResponse);

})
export default app;


