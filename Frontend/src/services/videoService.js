import api from './apiService';

export const videoService = {
    initiateUpload: (fileDetails) =>
        api.post('/uploads/initiate', fileDetails).then(res => res.data),
    getVideos:()=>
        api.get('/videos').then(res => res.data),
};