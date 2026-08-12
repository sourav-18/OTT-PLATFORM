import { model, Schema, type Types } from "mongoose";
import mongoDbConn from "./index.js";


export enum UploadingStatus {
    Ideal = 'Ideal',
    Uploading = 'Uploading',
    Pause = 'Pause',
    Completed = 'Completed',
    Failed = 'Failed'
}

export default interface VideoSchema {
    _id?: string,
    fileName: string,
    fileType: string,
    fileSize: number,
    s3FileKey: string,
    uploadingStatus: UploadingStatus,
    duration: number,
    s3TotalChunkCount: number,
    lastModified: number,
    fileHash: string,
    s3UploadId: string,
    createdAt?: Date;
    updatedAt?: Date;
}

const schema = new Schema<VideoSchema>({
    fileName: {
        type: String,
        required: true,
    },
    fileType: {
        type: String,
        required: true,
    },
    fileSize: {
        type: Number,
        required: true,
    },
    uploadingStatus: {
        type: String,
        enum: Object.values(UploadingStatus),
        required: true,
        default: UploadingStatus.Ideal
    },
    duration: {
        type: Number,
        required: true
    },
    fileHash: {
        type: String,
        required: true
    },
    lastModified: {
        type: Number,
        required: true
    },
    s3TotalChunkCount: {
        type: Number,
        required: true
    },
    s3FileKey: {
        type: String,
        required: true,
        unique: true
    },
    s3UploadId: {
        type: String,
        required: true,
        unique: true
    },
}, { timestamps: true, versionKey: false })

export const VideoModel = mongoDbConn.model<VideoSchema>('videos', schema);




