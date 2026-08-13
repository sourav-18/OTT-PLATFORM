import React, { useEffect, useRef, useState } from 'react'
import {
    CloudUpload,
    FolderOpen,
    ArrowUp,
    Play,
    CheckCircle,
    Loader2,
    X,
} from 'lucide-react';
import { videoService } from '../services/videoService';
import { AllState } from '../context/Context';
import reducerAction from '../utils/reducerActionUtil';
import { alertType, getAlertPayload } from '../utils/constantUtil';

function VideoUploadComponent({ onVideoSelect, onUploaded }) {

    const { state: { socket }, dispatch } = AllState();


    const [selectedVideo, setSelectedVideo] = useState(null);
    const fileInputRef = useRef(null);
    const progressIntervalRef = useRef(null);
    const [uploading, setUploading] = useState(null);

    const formatSize = (bytes) => {
        if (!bytes) return '0 B';
        const units = ['B', 'KB', 'MB', 'GB'];
        let i = 0;
        while (bytes >= 1024 && i < units.length - 1) {
            bytes /= 1024;
            i++;
        }
        return `${bytes.toFixed(1)} ${units[i]}`;
    };

    const getVideoDuration = (file) => {
        return new Promise((resolve, reject) => {
            const video = document.createElement("video");
            video.preload = "metadata";

            video.onloadedmetadata = () => {
                const duration = video.duration;
                URL.revokeObjectURL(video.src);
                resolve(duration);
            };

            video.onerror = () => {
                URL.revokeObjectURL(video.src);
                reject(new Error("Could not read video duration"));
            };

            video.src = URL.createObjectURL(file);
        });
    };

    const handleFileSelect = async (e) => {

        const file = e.target.files?.[0];
        if (file) {
            if (progressIntervalRef.current) {
                clearInterval(progressIntervalRef.current);
                progressIntervalRef.current = null;
            }
            const duration = await getVideoDuration(file);



            const newVideo = {
                file: file,
                name: file.name,
                size: file.size,
                type: file.type,
                progress: 0,
                duration: duration,
                isUploading: false,
                lastModified: file.lastModified,
                isDone: false,
            };

            setSelectedVideo(newVideo);
            onVideoSelect?.(file);
        }
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleUploadV2 = async () => {
        try {
            if (!selectedVideo) return;
            const fileDetails = {
                fileName: selectedVideo.name,
                fileSize: selectedVideo.size,
                fileType: selectedVideo.type,
                duration: selectedVideo.duration,
                lastModified: selectedVideo.lastModified
            }
            const apiRes = await videoService.initiateUpload(fileDetails);
            if (apiRes.status !== 'success') {
                dispatch({ type: reducerAction.alertDetailsSet, payload: getAlertPayload(apiRes.message, alertType.error) })
                return;
            }
            const uploadId = apiRes.data.s3UploadId;
            socket.emit("join-room", uploadId);
            onUploaded?.(selectedVideo?.file);
            dispatch({ type: reducerAction.alertDetailsSet, payload: getAlertPayload(apiRes.message, alertType.success) })
            handleFileClose();
            const abortController = new AbortController();
            dispatch({ type: reducerAction.uploadingFileAdd, payload: { uploadId: uploadId, abortController: abortController } })
            uploadInS3(selectedVideo.file, apiRes.data, abortController);
        } catch (error) {
            const message = error.response?.data?.message || error.message;
            dispatch({
                type: reducerAction.alertDetailsSet,
                payload: getAlertPayload(message, alertType.error)
            })
        }
    }

    async function uploadInS3(file, uploadDetails, abortController) {
        try {
            const CHUNK_SIZE = 5 * 1024 * 1024;
            const totalChunks = Math.ceil(file.size / CHUNK_SIZE);

            for (let partNumber = 1; partNumber <= totalChunks; partNumber++) {
                const start = (partNumber - 1) * CHUNK_SIZE;
                const end = Math.min(start + CHUNK_SIZE, file.size);

                const chunk = file.slice(start, end);
                const apiRes = await videoService.getPresignedUrl(uploadDetails.s3UploadId, partNumber);
                await fetch(apiRes.data.url, {
                    method: "PUT",
                    body: chunk,
                    signal: abortController.signal
                }).then(async (data) => {
                    const etag = data.headers.get("ETag");
                    await videoService.addEtag(apiRes.data.uploadId, partNumber, { etag: etag });
                    if (partNumber === totalChunks) {
                        const completeApiRes = await videoService.completeUpload(uploadDetails.s3UploadId);
                        console.log(completeApiRes)
                    }
                })

            }
        } catch (error) {
            const message = error.response?.data?.message || error.message;
            console.log(message)
        }
    }
    // uploadBtn.addEventListener("click", () => {

    //     const file = fileInput.files[0];


    //     const totalChunks = Math.ceil(file.size / CHUNK_SIZE);

    //     for (let partNumber = 1; partNumber <= totalChunks; partNumber++) {

    //         const start = (partNumber - 1) * CHUNK_SIZE;
    //         const end = Math.min(start + CHUNK_SIZE, file.size);

    //         const chunk = file.slice(start, end);

    //         console.log({
    //             partNumber,
    //             start,
    //             end,
    //             size: chunk.size
    //         });
    //     }

    //     // const chunkData = {
    //     //     uploadId: "32767.707dd231-5074-43ae-9ca1-7b2fdc4b94f0",
    //     //     key: "one-demo_video.mp4",
    //     //     partNumber: 1
    //     // }

    //     // fetch('http://localhost:4001/api/v1/uploads/presigned-url', {
    //     //     method: 'POST',
    //     //     headers: {
    //     //         'Content-Type': 'application/json'
    //     //     },
    //     //     body: JSON.stringify(chunkData)
    //     // }).then(async (data) => {
    //     //     data = await data.json();
    //     //     console.log(data)
    //     // })


    //     // const start = 0;
    //     // const end = Math.min(CHUNK_SIZE, file.size);

    //     // const chunk = file.slice(start, end);
    //     // const preSignedUrl = "https://ott-platform.h3s6.or6.idrivee2-75.com/one-demo_video.mp4?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Content-Sha256=UNSIGNED-PAYLOAD&X-Amz-Credential=G6iE68yugl3JtEXHbW5d%2F20260805%2Fus-west-1%2Fs3%2Faws4_request&X-Amz-Date=20260805T130738Z&X-Amz-Expires=900&X-Amz-Signature=0d4bc135215acf40cf5e49303a00dce16a728bba66eae3057db1730b171e0a41&X-Amz-SignedHeaders=host&partNumber=1&uploadId=32767.707dd231-5074-43ae-9ca1-7b2fdc4b94f0&x-amz-checksum-crc32=AAAAAA%3D%3D&x-amz-sdk-checksum-algorithm=CRC32&x-id=UploadPart"
    //     // fetch(preSignedUrl, {
    //     //     method: "PUT",
    //     //     body: chunk
    //     // }).then(async (data) => {
    //     //     // data = await data.json();
    //     //     console.log(data)
    //     // })
    // });

    const handleUploadV3 = async () => {
        try {
            if (!selectedVideo) return;

            const file = selectedVideo.file;

            const s3Details = [
                { partNumber: 1, url: "https://ott-platform.h3s6.or6.idrivee2-75.com/video1.mp4?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Content-Sha256=UNSIGNED-PAYLOAD&X-Amz-Credential=G6iE68yugl3JtEXHbW5d%2F20260810%2Fus-west-1%2Fs3%2Faws4_request&X-Amz-Date=20260810T122121Z&X-Amz-Expires=900&X-Amz-Signature=f0239bf8ebc015795dd5418265adb47740262d78d9386bd0492c38ac8924d393&X-Amz-SignedHeaders=host&partNumber=1&uploadId=32767.27bd1d50-7f04-4901-b233-eb8d0372c7be&x-amz-checksum-crc32=AAAAAA%3D%3D&x-amz-sdk-checksum-algorithm=CRC32&x-id=UploadPart" },
                { partNumber: 2, url: 'https://ott-platform.h3s6.or6.idrivee2-75.com/video1.mp4?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Content-Sha256=UNSIGNED-PAYLOAD&X-Amz-Credential=G6iE68yugl3JtEXHbW5d%2F20260810%2Fus-west-1%2Fs3%2Faws4_request&X-Amz-Date=20260810T122206Z&X-Amz-Expires=900&X-Amz-Signature=867400a9f5b16c8c82255cb3738fe0beb6c6c3904f2662ec2d658b3f3ea71edc&X-Amz-SignedHeaders=host&partNumber=2&uploadId=32767.27bd1d50-7f04-4901-b233-eb8d0372c7be&x-amz-checksum-crc32=AAAAAA%3D%3D&x-amz-sdk-checksum-algorithm=CRC32&x-id=UploadPart' }
            ]

            const totalChunks = Math.ceil(file.size / CHUNK_SIZE);

            if (s3Details.length !== totalChunks) {
                throw new Error("Number of presigned URLs does not match file chunks");
            }

            const uploadedParts = [];

            for (let partNumber = 1; partNumber <= totalChunks; partNumber++) {
                const start = (partNumber - 1) * CHUNK_SIZE;
                const end = Math.min(start + CHUNK_SIZE, file.size);

                const chunk = file.slice(start, end);

                const part = s3Details.find(
                    (item) => item.partNumber === partNumber
                );

                if (!part) {
                    throw new Error(`Missing presigned URL for part ${partNumber}`);
                }

                console.log(
                    `Uploading part ${partNumber}/${totalChunks}`,
                    chunk.size
                );

                const response = await fetch(part.url, {
                    method: "PUT",
                    body: chunk,
                });

                if (!response.ok) {
                    throw new Error(
                        `Failed to upload part ${partNumber}: ${response.status}`
                    );
                }

                const etag = response.headers.get("ETag");

                uploadedParts.push({
                    partNumber,
                    etag,
                });

                console.log(`Part ${partNumber} uploaded`, etag);
            }

            console.log("All parts uploaded:", uploadedParts);

            // Send uploadedParts to your backend
            // so backend can complete the multipart upload.

        } catch (error) {
            console.error("Upload failed:", error);
        }
    };



    const handleFileClose = () => {
        setSelectedVideo(null)
    }

    // Cleanup interval on unmount
    useEffect(() => {
        return () => {
            if (progressIntervalRef.current) {
                clearInterval(progressIntervalRef.current);
            }
        };
    }, []);

    // Render preview
    const renderVideoPreview = () => {
        if (!selectedVideo) {
            return (
                <div className="flex-1 min-w-[140px] text-center py-6 rounded-2xl border border-white/5 bg-white/5">
                    <div className="w-10 h-10 rounded-full bg-indigo-500/10 mx-auto flex items-center justify-center text-indigo-300/40">
                        <ArrowUp size={24} />
                    </div>
                    <p className="text-gray-500 text-xs mt-2">no video selected</p>
                </div>
            );
        }

        const { file, progress, isUploading, isDone, name, size } = selectedVideo;

        return (
            <div className="min-w-[180px] max-w-[200px] flex-none rounded-2xl p-3 bg-[#161e26] border border-white/5 transition-all hover:border-indigo-400/20">
                {/* Thumbnail */}
                <div className="relative rounded-xl overflow-hidden aspect-video bg-black/50 border border-white/5">
                    <video
                        src={URL.createObjectURL(file)}
                        muted
                        preload="metadata"
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                        <div className="w-7 h-7 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center text-white border border-white/10">
                            <Play size={10} className="ml-0.5" />
                        </div>
                    </div>
                </div>

                {/* Meta */}
                <div className="mt-2 space-y-0.5">
                    <p className="text-gray-200 text-xs font-medium truncate">
                        {name.length > 18 ? name.slice(0, 16) + '…' : name}
                    </p>
                    <p className="text-gray-500 text-[10px]">{formatSize(size)}</p>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between mt-2 gap-1">
                    {isUploading || isDone ? (
                        <div className="flex items-center gap-1.5 flex-1">
                            <div className="flex-1 h-1.5 bg-gray-700/50 rounded-full overflow-hidden">
                                <div
                                    className={`h-full rounded-full transition-all duration-150 ${isDone ? 'bg-emerald-400' : 'bg-indigo-400'
                                        }`}
                                    style={{ width: isDone ? '100%' : `${progress}%` }}
                                />
                            </div>
                            <span className="text-gray-300 text-[8px] font-mono w-7 text-right">
                                {isDone ? <CheckCircle size={12} className="text-emerald-400" /> : `${progress}%`}
                            </span>
                        </div>
                    ) : (
                        <>
                            <button
                                onClick={handleUploadV2}
                                className=" cursor-pointer bg-white/5 hover:bg-white/10 border border-white/10 text-gray-200 px-3 py-1.5 rounded-full text-[10px] font-medium flex items-center gap-1.5 transition-all hover:border-indigo-400/30"
                            >
                                <CloudUpload className="text-indigo-300" size={12} />
                                Upload
                            </button>
                            <button
                                onClick={handleFileClose}
                                className="cursor-pointer bg-red-950 hover:bg-red-900 border border-white/10 text-gray-200 px-3 py-1.5 rounded-full text-[10px] font-medium flex items-center gap-1.5 transition-all hover:border-indigo-400/30"
                            >
                                <X className="text-indigo-300" size={12} />
                            </button>
                        </>
                    )}
                </div>
            </div>
        );
    };

    return (
        <div className="glass-panel rounded-3xl border border-white/5 p-5 md:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-300">
                        <CloudUpload size={20} />
                    </div>
                    <div>
                        <p className="text-gray-200 text-sm font-medium">Quick upload</p>
                        <p className="text-gray-500 text-xs">drop a video or browse</p>
                    </div>
                </div>
                <div className="relative">
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="video/*"
                        onChange={handleFileSelect}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    />
                    <button className="cursor-pointer bg-white/5 hover:bg-white/10 border border-white/10 text-gray-200 px-5 py-2.5 rounded-full text-sm font-medium flex items-center gap-3 transition-all hover:border-indigo-400/30">
                        <FolderOpen className="text-indigo-300" size={16} />
                        Browse
                    </button>
                </div>
            </div>

            {/* Preview Row */}
            <div className="flex flex-nowrap overflow-x-auto gap-3 pt-5 pb-1 scroll-premium">
                {renderVideoPreview()}
            </div>
        </div>
    );
};

export default VideoUploadComponent;