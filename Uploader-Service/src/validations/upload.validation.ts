import Joi from "joi";
import constantValidation from "./constant.validation.js";
import { join } from "node:path";
import { UploadingStatus } from "../db/mongo/video.db.js";

export const initiateUploadBody = Joi.object({
    fileName: Joi.string().required().trim().empty(),
    fileType: Joi.string().required().trim().empty(),
    fileSize: Joi.number().required().positive(),
    duration: Joi.number().required().positive(),
    lastModified: Joi.number().required().positive(),

})

export const generatePresignedUrlParams = Joi.object({
    uploadId: Joi.string().required().trim().empty(),
    partNumber: Joi.number().required().positive(),
})

export const addEtagParams = Joi.object({
    uploadId: Joi.string().required().trim().empty(),
    partNumber: Joi.number().required().positive(),
})

export const addEtagBody = Joi.object({
    etag: Joi.string().required().trim().empty()
})

export const completeUploadParams = Joi.object({
    uploadId: Joi.string().required().trim().empty()
})

export const uploadingStatusUpdateParams = Joi.object({
    uploadId: Joi.string().required().trim().empty(),
    status: Joi.valid(...Object.values(UploadingStatus)).required()
})

