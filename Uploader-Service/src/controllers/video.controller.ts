import type { Request, Response } from "express";
import { getSuccessApiResponse } from "../core/ApiResponse.util.js";
import { UploadingStatus, VideoModel } from "../db/mongo/video.db.js"

export const getVideos = async (req: Request, res: Response) => {
    const videos = await VideoModel.find({ uploadingStatus: UploadingStatus.Uploading });
    return res.status(201).json(getSuccessApiResponse("Video List fetch successfully", 201, videos))
}