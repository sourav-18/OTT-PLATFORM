import { Router } from "express";
import { emitToUser } from "../utils/io.utils.js";
import socketKey from "../utils/socket.util.js";
const router: Router = Router();

router.get("/precessing", (req, res) => {
    const uploadId = req.query.uploadId as string;
    const processValue = Number(req.query.processValue);
    if(!uploadId||!processValue)return res.send("invalid data");
    console.log({
        uploadId: uploadId,
        processValue: processValue,
    })
    emitToUser(uploadId, socketKey.emit.uploadingProcessingValue, false, "precessing Data", {
        uploadId: uploadId,
        processValue: processValue,
    })
    return res.send("ok")
})

export default router;