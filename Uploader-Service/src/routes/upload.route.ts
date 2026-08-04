import { Router } from "express";
import { uploadVideo } from "../controllers/upload.controller.js";
import { upload } from "../middlewares/upload.middleware.js";

const router: Router = Router();

// router.post("/",upload.single('file'),uploadVideo)
router.post("/",uploadVideo)

export default router;