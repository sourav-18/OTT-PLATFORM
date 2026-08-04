import type { Request, Response } from "express";
import type { ApiResponse } from "../utils/respose.util.js";
import fs from "fs";

export const uploadVideo = (req: Request, res: Response) => {

    const file = fs.createWriteStream("./uploads/movie.mp4");
    let full=0,notFull=0;

    req.on("data", chunk => {
        const ok = file.write(chunk);
        if (!ok) {
            full++;
          
            req.pause();

        }else{
            notFull++;
        }

    });

    file.on("drain", () => {

        req.resume();

    });

    req.on("end", () => {

        file.end();

    });

    file.on("finish", () => {

        res.send("Upload Completed");
        console.log({notFull,full})
    });

    req.on("error", console.error);

    file.on("error", console.error);

    // const apiResponse: ApiResponse<null> = {
    //     status: "success",
    //     statusCode: 200,
    //     message: 'successfully upload image',
    //     data: null
    // }

    // res.status(200).json(apiResponse)

}