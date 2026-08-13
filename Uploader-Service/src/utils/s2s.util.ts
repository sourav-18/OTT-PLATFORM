import { s2sEnv } from "./env.util.js";

export const socketServerApi = {
    get: {
        sendUploadProcessingValue:s2sEnv.SOCKET_SERVER_URL+'/uploads/precessing',
    }
}