// multipart_uploads

import { model, Schema, type Types } from "mongoose";
import mongoDbConn from "./index.js";


export enum MultiPartUploadStatus {
    Uploading = 'Uploading',
    Completed = 'Completed'
}

export default interface MultipartUploadSchema {
    _id?: Types.ObjectId,
    uploadId: string,
    url: string,
    partNumber: number,
    status: MultiPartUploadStatus
    etag?: string,
    createdAt?: Date;
    updatedAt?: Date;
}

const schema = new Schema<MultipartUploadSchema>({
    uploadId: {
        type: String,
        required: true,
        index:true
    },
    url: {
        type: String,
        required: true,
    },
    partNumber: {
        type: Number,
        required: true,
    },
    etag: {
        type: String
    },
    status: {
        type: String,
        enum: Object.values(MultiPartUploadStatus),
        required: true,
        default: MultiPartUploadStatus.Uploading
    },
}, { timestamps: true, versionKey: false })

export const MultipartUploadModel = mongoDbConn.model<MultipartUploadSchema>('multipart_uploads', schema);




