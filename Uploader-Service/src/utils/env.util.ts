import 'dotenv/config'

export const serverEnv = {
    SERVER_PORT: process.env.SERVER_PORT
}

export const s2sEnv={
    SOCKET_SERVER_URL: process.env.SOCKET_SERVER_URL
}

export const s3Env = {
    S3_ENDPOINT: process.env.S3_ENDPOINT!,
    S3_REGION: process.env.S3_REGION!,
    S3_ACCESS_KEY_ID: process.env.S3_ACCESS_KEY_ID!,
    S3_SECRET_ACCESS_KEY: process.env.S3_SECRET_ACCESS_KEY!,
    S3_BUCKET: process.env.S3_BUCKET!,
}

export const mongoDbEnv={
    MONGODB_URL:process.env.MONGODB_URL!
}

