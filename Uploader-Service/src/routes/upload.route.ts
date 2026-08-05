import { Router } from "express";
import { getPresignedUrl, initiateUpload, uploadStart, uploadVideo } from "../controllers/upload.controller.js";
import { upload } from "../middlewares/upload.middleware.js";
import validator from "../helpers/validator.helper.js";
import { initiateUploadBody } from "../validations/upload.validation.js";

const router: Router = Router();

// router.post("/",upload.single('file'),uploadVideo)
router.post("/", uploadVideo)
router.post("/start", uploadStart)
router.post("/initiate", validator(initiateUploadBody), initiateUpload)
router.post("/presigned-url", getPresignedUrl)

export default router;