import app from "./app.js";
import { serverEnv } from "./utils/env.util.js";

app.listen(serverEnv.SERVER_PORT,(error)=>{
    if(error){
        console.log(error);
        return;
    }
    console.log("server running on port: "+serverEnv.SERVER_PORT);
})