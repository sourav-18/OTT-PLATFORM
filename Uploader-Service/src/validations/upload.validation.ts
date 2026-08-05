import Joi from "joi";

export const initiateUploadBody = Joi.object({
    fileName: Joi.string().required().trim().empty(),
    fileType: Joi.string().required().trim().empty(),
    fileSize: Joi.number().required().positive(),
})