import { Router } from "express";
import { uploadVideo } from "../controllers/upload.controller.js";

const router: Router = Router();

router.post("/",uploadVideo)

export default router;