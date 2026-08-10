import { useEffect, useState } from "react";
import VideoUploadCardComponent from "./VideoUploadCardComponent";
import { videoService } from "../services/videoService";
import { alertType, getAlertPayload } from "../utils/constantUtil";
import { AllState } from "../context/Context";

  // {
  //     id: '6a79a7a3024710fd1bc5ac4d',
  //     title: 'This is Title',
  //     fileName: 'Screencast from 2026-07-23 19-50-24.webm',
  //     size: 357468, // 15MB
  //     fileType: 'video/webm',
  //     duration: 8.045392, // 2:05
  //     thumbnail: null,
  //     status: 'uploading', // 'uploading' | 'processing' | 'paused' | 'completed' | 'error' | 'cancelled'
  //     progress: 0,
  //   }

export default function ProcessingQueueListComponent({uploadFile}) {
  const { dispatch } = AllState();
  const [videos, setVideos] = useState([]);

  useEffect(() => {
    getProcessingVideo();
  }, [uploadFile])

  async function getProcessingVideo() {
    try {
      const apiRes = await videoService.getVideos();
      if (apiRes.status === 'error') {
        dispatch({ type: reducerAction.alertDetailsSet, payload: getAlertPayload(apiRes.message,alertType.success) })
      }
      setVideos(apiRes.data)
    } catch (error) {
      dispatch({
        type: reducerAction.alertDetailsSet,
        payload: getAlertPayload(error.response?.data?.message || error.message, alertType.error)
      })
    }
  }

  const handlePause = (videoId) => {
    console.log('Pause video:', videoId);
  };

  const handleResume = (videoId) => {
    console.log('Resume video:', videoId);
  };

  const handleCancel = (videoId) => {
    console.log('Cancel video:', videoId);
    setVideos(prev => prev.filter(v => v.id !== videoId));
  };

  return (
    <div className="glass-panel rounded-3xl border border-white/5 p-5 md:p-6">
      <h3 className="text-white text-lg font-light tracking-tight mb-4">
        Processing Queue
      </h3>
      <VideoUploadCardComponent
        videos={videos}
        onPause={handlePause}
        onResume={handleResume}
        onCancel={handleCancel}
      />
    </div>
  );
}