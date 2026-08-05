import { model, Schema, type Types } from "mongoose";
import mongoDbConn from "./index.js";

export type UploadingStatus = 'Ideal' | 'Processing' | 'Pause' | 'Failed';

export default interface VideoSchema {
    _id?: Types.ObjectId,
    fileName: string,
    fileType: string,
    fileSize: number,
    uploadingStatus: UploadingStatus,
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
        required: true,
        default: 'Ideal'
    },
    s3UploadId: {
        type: String,
        required: true,
        unique: true,
        sparse: true
    },
}, { timestamps: true, versionKey: false })

export const VideoModel = mongoDbConn.model<VideoSchema>('videos', schema);




