import { Router } from "express";
import validator from "../helpers/validator.helper.js";
import { getVideos } from "../controllers/video.controller.js";

const router: Router = Router();

router.get("/",getVideos)

export default router;