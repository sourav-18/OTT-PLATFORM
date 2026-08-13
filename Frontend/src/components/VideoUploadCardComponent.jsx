import React from 'react';
import {
  Play,
  Pause,
  X,
  FileVideo,
  HardDrive,
  CheckCircle,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { useState } from 'react';
import { AllState } from '../context/Context';
import { useEffect } from 'react';
import { videoService } from '../services/videoService';

const VideoUploadCardComponent = ({
  video: videoData,
  onPause,
  onResume,
  onCancel,
}) => {
  const [video, setVideo] = useState(videoData);
  const { state: { socket, uploadingFiles } } = AllState();

  const [processValue, setProcessValue] = useState(Number(video.processValue) || 0);

  useEffect(() => {
    if (!socket) return;
    socket.on("on::uploading:processing-value", (data) => {
      if (data.error === false) {
        if (data.data.uploadId === video.s3UploadId) {
          setProcessValue(data.data.processValue)
        }
      }
    })
  }, [socket])

  const formatSize = (bytes) => {
    if (!bytes) return '0 B';

    const units = ['B', 'KB', 'MB', 'GB'];
    let size = Number(bytes);
    let unitIndex = 0;

    while (size >= 1024 && unitIndex < units.length - 1) {
      size /= 1024;
      unitIndex++;
    }

    return `${size.toFixed(1)} ${units[unitIndex]}`;
  };



  // Format duration
  const formatDuration = (seconds) => {
    if (!seconds) return '00:00';

    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);

    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Get status information
  const getStatusInfo = (status) => {
    switch (status) {
      case 'Uploading':
        return {
          icon: Loader2,
          color: 'text-blue-400',
          label: 'Uploading...',
          animate: true,
        };

      case 'Paused':
        return {
          icon: Pause,
          color: 'text-amber-400',
          label: 'Paused',
          animate: false,
        };

      case 'completed':
        return {
          icon: CheckCircle,
          color: 'text-emerald-400',
          label: 'Completed',
          animate: false,
        };

      case 'error':
        return {
          icon: AlertCircle,
          color: 'text-red-400',
          label: 'Failed',
          animate: false,
        };

      case 'cancelled':
        return {
          icon: X,
          color: 'text-gray-500',
          label: 'Cancelled',
          animate: false,
        };

      default:
        return {
          icon: FileVideo,
          color: 'text-gray-400',
          label: 'Pending',
          animate: false,
        };
    }
  };

  // Get progress bar color
  const getProgressColor = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-emerald-400';

      case 'error':
        return 'bg-red-400';

      case 'cancelled':
        return 'bg-gray-500';

      default:
        return 'bg-indigo-400';
    }
  };

  // Pause
  const handlePause = async(uploadId) => {
    console.log(uploadId);
    const file = uploadingFiles.find((item) => item.uploadId === uploadId)
    if (file) {
      await videoService.statusUpdate(uploadId,"Paused");
      file.abortController.abort();
      setVideo(prev => ({
        ...prev,
        uploadingStatus: "Paused",
      }));
    }
  };

  // Resume
  const handleResume = (videoId) => {
    // onResume?.(videoId);
    setVideo(prev => ({
      ...prev,
      uploadingStatus: "Uploading",
    }));
  };

  // Cancel
  const handleCancel = (videoId) => {
    onCancel?.(videoId);
  };

  // Status helpers
  const isCancellable = (status) =>
    ['Uploading', 'Paused'].includes(status);

  const isPausable = (status) =>
    ['Uploading',].includes(status);

  const isResumable = (status) => status === 'Paused';
  const progressColor = getProgressColor(video.uploadingStatus);
  //  ---------------------------------------------------------
  const {
    icon: StatusIcon,
    color: statusColor,
    label: statusLabel,
    animate,
  } = getStatusInfo(video.uploadingStatus);
  const isCompleted = video.uploadingStatus === 'Completed';
  const isError = video.uploadingStatus === 'error';
  const isCancelled = video.uploadingStatus === 'cancelled';

  const showProgress =
    !isCompleted && !isError && !isCancelled;

  return (
    <div className="space-y-3">
      <div
        key={video._id}
        className={`
              bg-[#161e26]
              border border-white/5
              rounded-xl
              p-3
              hover:border-white/10
              transition-all
              ${isError ? 'border-red-500/20' : ''}
              ${isCompleted ? 'border-emerald-500/20' : ''}
              ${isCancelled ? 'border-gray-500/20 opacity-60' : ''}
            `}
      >
        <div className="flex items-center gap-3">

          {/* Thumbnail */}
          <div className="relative flex-shrink-0">
            {video.thumbnail ? (
              <img
                src={video.thumbnail}
                alt={video.title || video.fileName || 'Video'}
                className="w-20 h-14 rounded-lg object-cover bg-black/50"
              />
            ) : (
              <div className="w-20 h-14 rounded-lg bg-black/50 flex items-center justify-center">
                <FileVideo
                  className="text-gray-600"
                  size={20}
                />
              </div>
            )}

            {/* Duration */}
            {video.duration != null && (
              <div className="absolute bottom-1 right-1 bg-black/70 text-white text-[9px] px-1.5 py-0.5 rounded">
                {formatDuration(video.duration)}
              </div>
            )}
          </div>

          {/* Video information */}
          <div className="flex-1 min-w-0">

            {/* Title + Status Icon */}
            <div className="flex items-center gap-2">
              <p className="text-gray-200 text-sm font-medium truncate">
                {video.title ||
                  video.fileName ||
                  'Untitled'}
              </p>
            </div>

            {/* Metadata */}
            <div className="flex items-center gap-3 text-xs text-gray-500 mt-0.5">

              {/* Size */}
              <span className="flex items-center gap-1">
                <HardDrive size={12} />
                {formatSize(video.fileSize)}
              </span>

              {/* File type */}
              {video.fileType && (
                <span className="flex items-center gap-1">
                  <FileVideo size={12} />
                  {video.fileType}
                </span>
              )}

              {/* Status */}
              <span className={statusColor}>
                {statusLabel}
              </span>
            </div>

            {/* Progress */}
            {showProgress && (
              <div className="mt-1.5 h-1 bg-white/5 rounded-full overflow-hidden">
                <div
                  className={`
                        h-full
                        ${progressColor}
                        transition-[width]
                        duration-300
                      `}
                  style={{
                    width: `${processValue}%`,
                  }}
                />
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1 flex-shrink-0">

            {/* Pause */}
            {isPausable(video.uploadingStatus) && (
              <button
                type="button"
                onClick={() => handlePause(video.s3UploadId)}
                className="
                      p-1.5
                      rounded-lg
                      hover:bg-white/10
                      transition-colors
                      text-gray-400
                      hover:text-white
                      cursor-pointer
                    "
                title="Pause"
                aria-label={`Pause ${video.title || video.fileName || 'video'
                  }`}
              >
                <Pause size={16} />
              </button>
            )}

            {/* Resume */}
            {isResumable(video.uploadingStatus) && (
              <button
                type="button"
                onClick={() => handleResume(video._id)}
                className="
                      p-1.5
                      rounded-lg
                      hover:bg-white/10
                      transition-colors
                      text-gray-400
                      hover:text-white
                      cursor-pointer
                    "
                title="Resume"
                aria-label={`Resume ${video.title || video.fileName || 'video'
                  }`}
              >
                <Play size={16} />
              </button>
            )}

            {/* Cancel */}
            {isCancellable(video.uploadingStatus) && (
              <button
                type="button"
                onClick={() => handleCancel(video._id)}
                className="
                      p-1.5
                      rounded-lg
                      hover:bg-red-500/10
                      transition-colors
                      text-gray-400
                      hover:text-red-400
                      cursor-pointer
                    "
                title="Cancel"
                aria-label={`Cancel ${video.title || video.fileName || 'video'
                  }`}
              >
                <X size={16} />
              </button>
            )}

            {/* Completed */}
            {isCompleted && (
              <div className="px-2 py-1 bg-emerald-500/10 text-emerald-400 text-[10px] font-medium rounded-full">
                Done
              </div>
            )}

            {/* Error */}
            {isError && (
              <div className="px-2 py-1 bg-red-500/10 text-red-400 text-[10px] font-medium rounded-full">
                Retry
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoUploadCardComponent;

