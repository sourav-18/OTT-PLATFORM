import Joi from "joi";

export const initiateUploadBody = Joi.object({
    fileName: Joi.string().required().trim().empty(),
    fileType: Joi.string().required().trim().empty(),
    fileSize: Joi.number().required().positive(),
    duration:Joi.number().required().positive(),
    lastModified:Joi.number().required().positive(),

})

export const generatePresignedUrlBody = Joi.object({
    uploadId: Joi.string().required().trim().empty(),
    partNumber: Joi.number().required().positive(),
})

