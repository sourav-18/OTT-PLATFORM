import mongoose from "mongoose";
import { mongoDbEnv } from "../../utils/env.util.js";

const mongoDbConn = mongoose.createConnection(mongoDbEnv.MONGODB_URL);

mongoDbConn.on('connected', () => console.log('mongodb connected'));
mongoDbConn.on('disconnected', () => console.log('mongodb disconnected'));
mongoDbConn.on('error', (err) => console.log(err));

export default mongoDbConn;