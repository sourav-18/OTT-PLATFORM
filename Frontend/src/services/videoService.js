import api from './apiService';

export const videoService = {
    initiateUpload: (fileDetails) =>
        api.post('/uploads/initiate', fileDetails).then(res => res.data),
    createPreSignedUrl: (partDetails) =>
        api.post('/uploads/presigned-url', partDetails).then(res => res.data),
    addEtag: (id, etag) =>
        api.patch(`/uploads/multi-uploads/${id}/${etag}`).then(res => res.data),
    completeUpload: (uploadId) =>
        api.patch(`/uploads/multi-uploads-complete/${uploadId}`).then(res => res.data),
    getVideos: () =>
        api.get('/videos').then(res => res.data),
};