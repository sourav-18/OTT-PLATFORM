import type { Request, Response } from "express";
import { getSuccessApiResponse } from "../core/ApiResponse.util.js";
import { UploadingStatus, VideoModel } from "../db/mongo/video.db.js"
import type { PipelineStage } from "mongoose";
import { NotFoundError } from "../core/ApiError.core.js";

export const getVideos = async (req: Request, res: Response) => {
    // todo add pagination 
    const aggregation = [
        {
            $match: {
                uploadingStatus: { $ne: 'Completed' }
            }
        },
        {
            $lookup: {
                from: "multipart_uploads",
                localField: "s3UploadId",
                foreignField: "uploadId",
                as: "result",
                pipeline: [
                    { $match: { status: "Completed" } },
                    { $sort: { partNumber: -1 } },
                    { $limit: 1 }
                ]
            }
        },
        {
            $sort: {
                _id: -1
            }
        },
        {
            $project: {
                _id: 1,
                fileName: 1,
                fileType: 1,
                fileSize: 1,
                uploadingStatus: 1,
                duration: 1,
                s3TotalChunkCount: 1,
                s3FileKey: 1,
                s3UploadId: 1,
                lastUploadingPartNumber: {
                    $first: "$result.partNumber"
                },
                createdAt: 1,
                updatedAt: 1
            }
        }
    ]
    const videos = await VideoModel.aggregate(aggregation as PipelineStage[]);
    if (videos.length === 0) {
        new NotFoundError("Processing video not found");
    }

    const finalData = videos.map((video) => {
        const lastUploadingPartNumber = video.lastUploadingPartNumber || 0;
        delete video.lastUploadingPartNumber;
        return {
            ...video,
            processValue: Math.floor(lastUploadingPartNumber / video.s3TotalChunkCount * 100)
        }
    })

    return res.status(200).json(getSuccessApiResponse("Processing Video List fetch successfully", 201, finalData))
}