import type { Request, Response } from "express";
import { getSuccessApiResponse, type ApiResponse } from "../core/ApiResponse.util.js";
import fs from "fs";
import path from "path";
import os from "os"

import busboy from "busboy";
import { randomFillSync } from "crypto";

import { S3Client, ListBucketsCommand, S3, PutObjectCommand, CreateMultipartUploadCommand, GetObjectCommand, UploadPartCommand } from "@aws-sdk/client-s3";
import { Upload } from "@aws-sdk/lib-storage";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import Stream from "stream";
import { s3Env } from "../utils/env.util.js";
import { UploadingStatus, VideoModel } from "../db/mongo/video.db.js";
import { BadRequestError, InternalError } from "../core/ApiError.core.js";

const s3 = new S3Client({
    region: s3Env.S3_REGION,
    endpoint: s3Env.S3_ENDPOINT,
    credentials: {
        accessKeyId: s3Env.S3_ACCESS_KEY_ID,
        secretAccessKey: s3Env.S3_SECRET_ACCESS_KEY,
    }
})

const bucket = s3Env.S3_BUCKET;


// const random = (() => {
//     const buf = Buffer.alloc(16);
//     return () => randomFillSync(buf).toString('hex');
// })();

// export const uploadVideo = async (req: Request, res: Response) => {
//     const bb = busboy({ headers: req.headers });

//     const uploads: Promise<any>[] = [];

//     bb.on("file", (name, file, info) => {
//         const upload = new Upload({
//             client: s3,
//             params: {
//                 Bucket: "ott-platform",
//                 Key: info.filename,
//                 Body: file,
//             },
//         });

//         upload.on("httpUploadProgress", (progress) => {
//             const loaded = progress.loaded ?? 0;
//             const mb = loaded / (1024 * 1024);
//             console.log(mb.toFixed(2), "MB");
//         });

//         uploads.push(upload.done());
//     });

//     bb.on("close", async () => {
//         try {
//             await Promise.all(uploads);
//             res.status(200).send("Upload completed");
//         } catch (err) {
//             res.status(500).send("Upload failed");
//         }
//     });

//     req.pipe(bb);
// };

// export const uploadStart = async (req: Request, res: Response) => {
//     try {
//         const fileInfo = req.body;
//         //what if same key(in s3)
//         const s3Res = await s3.send(new CreateMultipartUploadCommand({ Bucket: bucket, Key: "one-" + fileInfo.name }));
//         console.log(s3Res)
//         res.json({ uploadId: s3Res.UploadId, key: s3Res.Key })
//     } catch (error) {
//         console.log(error)
//     }
// }

// export const getPresignedUrl = async (req: Request, res: Response) => {
//     try {
//         const data = req.body;
//         const url = await getSignedUrl(s3, new UploadPartCommand({
//             Bucket: bucket,
//             Key: data.key,
//             UploadId: data.uploadId,
//             PartNumber: data.partNumber
//         }));
//         res.json({ url });
//     } catch (error) {
//         console.log(error)
//         res.status(500).send("Failed to generate presigned URL");
//     }
// }

export const initiateUpload = async (req: Request, res: Response) => {
    const s3FileKey = req.body.fileName; //todo what if same key(in s3)
    const s3Res = await s3.send(new CreateMultipartUploadCommand({ Bucket: bucket, Key: s3FileKey }));
    if (!s3Res.UploadId) {
        throw new InternalError("Something wrong can't crate uploadId please try letter");
    }

    const dbRes = await VideoModel.create({
        fileName: req.body.fileName,
        fileType: req.body.fileType,
        fileSize: req.body.fileSize,
        s3FileKey: s3FileKey,
        s3UploadId: s3Res.UploadId,
        uploadingStatus: UploadingStatus.Ideal
    });

    res.status(201).json(getSuccessApiResponse("Initiated Upload successfully", 201, dbRes));

}

export const generatePresignedUrl = async (req: Request, res: Response) => {
    const uploadId = req.body.uploadId;

    const videoUploaderDetails = await VideoModel
        .findOne({ s3UploadId: uploadId, uploadingStatus: { $ne: UploadingStatus.Failed } })
        .select({ s3FileKey: 1 });
    if (videoUploaderDetails === null) {
        throw new BadRequestError("Invalid UploadId")
    }
    const url = await getSignedUrl(s3, new UploadPartCommand({
        Bucket: bucket,
        Key: videoUploaderDetails?.s3FileKey,
        UploadId: uploadId,
        PartNumber: req.body.partNumber
    }));

    return res.status(201).json(getSuccessApiResponse("Presigned url fetch successfully", 201, {
        url: url,
        partNumber: req.body.partNumber
    }))
}
