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
function VideoUploadComponent({ onVideoSelect, onUploadComplete }) {

    const { dispatch } = AllState();

    const [selectedVideo, setSelectedVideo] = useState(null);
    const fileInputRef = useRef(null);
    const progressIntervalRef = useRef(null);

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

    const handleFileSelect = (e) => {

        const file = e.target.files?.[0];
        if (file) {
            if (progressIntervalRef.current) {
                clearInterval(progressIntervalRef.current);
                progressIntervalRef.current = null;
            }
            const newVideo = {
                file: file,
                name: file.name,
                size: file.size,
                type: file.type,
                progress: 0,
                isUploading: false,
                isDone: false,
            };

            setSelectedVideo(newVideo);
            onVideoSelect?.(file);
        }
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleUpload = () => {
        if (!selectedVideo || selectedVideo.isUploading) return;

        setSelectedVideo((prev) => {
            if (!prev) return prev;
            return { ...prev, isUploading: true, progress: 0, isDone: false };
        });

        let progress = 0;
        if (progressIntervalRef.current) {
            clearInterval(progressIntervalRef.current);
        }

        progressIntervalRef.current = setInterval(() => {
            const step = Math.floor(Math.random() * 10) + 5;
            progress = Math.min(progress + step, 100);

            setSelectedVideo((prev) => {
                if (!prev) return prev;
                return { ...prev, progress };
            });

            if (progress >= 100) {
                if (progressIntervalRef.current) {
                    clearInterval(progressIntervalRef.current);
                    progressIntervalRef.current = null;
                }

                setSelectedVideo((prev) => {
                    if (!prev) return prev;
                    return { ...prev, isUploading: false, isDone: true };
                });

                onUploadComplete?.(selectedVideo?.file);

                setTimeout(() => {
                    setSelectedVideo(null);
                }, 2200);
            }
        }, 130);
    };

    const handleUploadV2 = async () => {
        try {
            if (!selectedVideo) return;
            const fileDetails = {
                fileName: selectedVideo.name,
                fileSize: selectedVideo.size,
                fileType: selectedVideo.type
            }
            const apiRes = await videoService.initiateUpload(fileDetails);
            if (apiRes.status !== 'success') {
                dispatch({ type: reducerAction.alertDetailsSet, payload: { message: apiRes.message, type: "error" } })
                return;
            }
            console.log(apiRes.data.s3UploadId)
        } catch (error) {
            dispatch({
                type: reducerAction.alertDetailsSet,
                payload: getAlertPayload(error.response?.data?.message || error.message, alertType.error)
            })
        }
    }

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