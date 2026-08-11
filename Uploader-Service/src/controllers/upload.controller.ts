import type { Request, Response } from "express";
import { getSuccessApiResponse, type ApiResponse } from "../core/ApiResponse.util.js";
import fs from "fs";
import path from "path";
import os from "os"

import busboy from "busboy";
import crypto, { getHashes } from "crypto";

import { S3Client, ListBucketsCommand, S3, PutObjectCommand, CreateMultipartUploadCommand, GetObjectCommand, UploadPartCommand, CompleteMultipartUpload$, CompleteMultipartUploadCommand, ListPartsCommand } from "@aws-sdk/client-s3";
import { Upload } from "@aws-sdk/lib-storage";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import Stream from "stream";
import { s3Env } from "../utils/env.util.js";
import { UploadingStatus, VideoModel } from "../db/mongo/video.db.js";
import { BadRequestError, InternalError, NotFoundError } from "../core/ApiError.core.js";
import { MultipartUploadModel, MultiPartUploadStatus } from "../db/mongo/multipartUploads.js";
import type MultipartUploadSchema from "../db/mongo/multipartUploads.js";
import type { ObjectId } from "mongoose";

const s3 = new S3Client({
    region: s3Env.S3_REGION,
    endpoint: s3Env.S3_ENDPOINT,
    credentials: {
        accessKeyId: s3Env.S3_ACCESS_KEY_ID,
        secretAccessKey: s3Env.S3_SECRET_ACCESS_KEY,
    }
})

const bucket = s3Env.S3_BUCKET;
const S3_CHUNK_SIZE = 5 * 1024 * 1024;

function getRandomKey(fileName: string): string {
    return fileName.replace(/\s+/g, '_') + '_' + Date.now();
}

function getFileHash(
    fileName: string,
    fileSize: number,
    lastModified: number
) {
    return crypto
        .createHash("sha256")
        .update(`${fileName}:${fileSize}:${lastModified}`)
        .digest("hex");
}


export const initiateUpload = async (req: Request, res: Response) => {
    const { fileName, fileType, fileSize, duration, lastModified } = req.body;
    const s3FileKey = getRandomKey(fileName);
    const s3Res = await s3.send(new CreateMultipartUploadCommand({ Bucket: bucket, Key: s3FileKey }));
    if (!s3Res.UploadId) {
        throw new InternalError("Something wrong can't crate uploadId please try letter");
    }
    const totalChunk = Math.ceil(fileSize / S3_CHUNK_SIZE);
    const dbRes = await VideoModel.create({
        fileName: fileName,
        fileType: fileType,
        fileSize: fileSize,
        s3FileKey: s3FileKey,
        s3UploadId: s3Res.UploadId,
        s3TotalChunkCount: totalChunk,
        duration: duration,
        lastModified: lastModified,
        fileHash: getFileHash(fileName, fileSize, lastModified),
        uploadingStatus: UploadingStatus.Uploading //todo make ideal
    });

    res.status(201).json(getSuccessApiResponse("Initiated Upload successfully", 201, dbRes));

}

export const generatePresignedUrl = async (req: Request, res: Response) => {
    const uploadId = req.body.uploadId;
    const partNumber = req.body.partNumber;
    console.log({ uploadId, partNumber })

    const videoUploaderDetails = await VideoModel
        .findOne({ s3UploadId: uploadId, uploadingStatus: { $ne: UploadingStatus.Failed } })
        .select({ s3FileKey: 1, s3TotalChunkCount: 1 });
    if (videoUploaderDetails === null) {
        throw new BadRequestError("Invalid UploadId");
    }
    if (partNumber > videoUploaderDetails.s3TotalChunkCount) {
        throw new BadRequestError("Invalid PartNumber");
    }
    const isPartNumberAlreadyExist = await MultipartUploadModel.findOne({ uploadId: uploadId, partNumber: partNumber }).select({ _id: 1 });
    if (isPartNumberAlreadyExist) {
        throw new BadRequestError("PartNumber Already Exist");
    }

    const url = await getSignedUrl(s3, new UploadPartCommand({
        Bucket: bucket,
        Key: videoUploaderDetails.s3FileKey,
        UploadId: uploadId,
        PartNumber: partNumber
    }));

    const dbRes = await MultipartUploadModel.create({
        uploadId: uploadId,
        url: url,
        partNumber: partNumber
    })

    return res.status(201).json(getSuccessApiResponse("Presigned url fetch successfully", 201, {
        _id: dbRes._id,
        url: url,
        partNumber: partNumber
    }))
}

export const getPresignedUrlByPartNumberAndUploadId = async (req: Request, res: Response) => {
    const uploadId = req.params.uploadId as string;
    const partNumber = Number(req.params.partNumber);

    const partNumberDetails = await MultipartUploadModel.findOne({ uploadId: uploadId, partNumber: partNumber }).select({ url: 1, partNumber: 1 });
    if (partNumberDetails == null) {
        throw new NotFoundError("PresignedUrl can't find");
    }

    return res.status(200).json(getSuccessApiResponse("Presigned url fetch successfully", 200, {
        url: partNumberDetails.url,
        partNumber: partNumberDetails.partNumber
    }))
}

export const addEtag = async (req: Request, res: Response) => {
    const etag = req.params.etag;
    const id = req.params.id as string;

    const dbRes = await MultipartUploadModel.updateOne({ _id: id, status: MultiPartUploadStatus.Uploading },
        { $set: { etag: etag, status: MultiPartUploadStatus.Completed } });
    if (dbRes.matchedCount === 0) {
        throw new NotFoundError("Multipart upload details not found");
    }
    return res.status(200).json(getSuccessApiResponse("Etag add successfully", 200, null));
}



async function completedUpload() {
    const part =
        [{ PartNumber: 1, ETag: '"880effd6f5fec94fb7ec3e53627f77b6"' },
        { PartNumber: 2, ETag: '"2b12b24bda8bdaf3fc739eb145ccce0f"' }]

    const command = new CompleteMultipartUploadCommand({
        Bucket: bucket,
        Key: 'video1.mp4_1786461039094',
        UploadId: '32767.1113ebbb-ef58-4c16-a848-f4264766d2e5',
        MultipartUpload: {
            Parts: part
        }
    })

    const result = await s3.send(command);
    console.log(result)
}

completedUpload()


async function getUploadPart() {

    const result = await s3.send(
        new ListPartsCommand({
            Bucket: bucket,
            Key: "video1.mp4",
            UploadId: "32767.27bd1d50-7f04-4901-b233-eb8d0372c7be",
        })
    );

    console.log(result.Parts);
}

// getUploadPart()

// {
//   Location: 'https://ott-platform.h3s6.or6.idrivee2-75.com/video1.mp4',
//   Bucket: 'ott-platform',
//   Key: 'video1.mp4',
//   ETag: '"e00f02a2d36f025842eabc9c73a68c04-2"',
//   '$metadata': {
//     httpStatusCode: 200,
//     requestId: '18CA75167BCDC324',
//     extendedRequestId: undefined,
//     cfId: undefined,
//     attempts: 1,
//     totalRetryDelay: 0
//   }
// }