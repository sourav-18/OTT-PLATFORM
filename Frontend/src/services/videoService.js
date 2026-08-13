import api from './apiService';

export const videoService = {
    initiateUpload: (fileDetails) =>
        api.post('/uploads/initiate', fileDetails).then(res => res.data),
    getPresignedUrl: (uploadId,partNumber) =>
        api.get(`/uploads/${uploadId}/parts/${partNumber}`).then(res => res.data),
    addEtag: (uploadId,partNumber, body) =>
        api.patch(`/uploads/${uploadId}/parts/${partNumber}`,body).then(res => res.data),
    completeUpload: (uploadId) =>
        api.post(`/uploads/${uploadId}/complete`).then(res => res.data),
    statusUpdate: (uploadId,status) =>
        api.patch(`/uploads/${uploadId}/status/${status}`).then(res => res.data),
    getVideos: () =>
        api.get('/videos').then(res => res.data),
};