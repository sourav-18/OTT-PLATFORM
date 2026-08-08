import { model, Schema, type Types } from "mongoose";
import mongoDbConn from "./index.js";


export enum UploadingStatus {
    Ideal = 'Ideal',
    Processing = 'Processing',
    Pause = 'Pause',
    Failed = 'Failed'
}

export default interface VideoSchema {
    _id?: Types.ObjectId,
    fileName: string,
    fileType: string,
    fileSize: number,
    s3FileKey: string,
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
        enum: Object.values(UploadingStatus),
        required: true,
        default: UploadingStatus.Ideal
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




