import dotenv from "dotenv"
dotenv.config();

export const serverConfig = {
    PORT: process.env.SERVER_PORT,
    ENV: process.env.SERVER_ENV
}
