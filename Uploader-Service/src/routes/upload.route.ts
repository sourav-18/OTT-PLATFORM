import { Router } from "express";
import { addEtag, generatePresignedUrl, getPresignedUrlByPartNumberAndUploadId, initiateUpload } from "../controllers/upload.controller.js";
import { upload } from "../middlewares/upload.middleware.js";
import validator from "../helpers/validator.helper.js";
import { generatePresignedUrlBody, initiateUploadBody } from "../validations/upload.validation.js";

const router: Router = Router();

router.post("/initiate", validator(initiateUploadBody), initiateUpload);
router.post("/presigned-url", validator(generatePresignedUrlBody), generatePresignedUrl);
router.patch("/multi-uploads/:id/:etag", addEtag);
router.get("/presigned-url/:uploadId/:partNumber", getPresignedUrlByPartNumberAndUploadId); //todo validate params

export default router;