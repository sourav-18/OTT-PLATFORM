import { Router } from "express";
import { addEtag, completeUpload, getPresignedUrl, initiateUpload, uploadingStatusUpdate } from "../controllers/upload.controller.js";
import validator, { ValidationSource } from "../helpers/validator.helper.js";
import { addEtagBody, addEtagParams, completeUploadParams, generatePresignedUrlParams, initiateUploadBody, uploadingStatusUpdateParams } from "../validations/upload.validation.js";

const router: Router = Router();

router.post("/initiate", validator(initiateUploadBody), initiateUpload);
router.get("/:uploadId/parts/:partNumber", validator(generatePresignedUrlParams, ValidationSource.PARAM), getPresignedUrl);
router.patch("/:uploadId/parts/:partNumber", validator(addEtagParams, ValidationSource.PARAM), validator(addEtagBody), addEtag);
router.post("/:uploadId/complete", validator(completeUploadParams, ValidationSource.PARAM), completeUpload);
router.patch("/:uploadId/status/:status", validator(uploadingStatusUpdateParams, ValidationSource.PARAM), uploadingStatusUpdate);
//todo validate params

export default router;