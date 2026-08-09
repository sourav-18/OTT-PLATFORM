import api from './apiService';

export const videoService = {
    initiateUpload: (fileDetails) =>
        api.post('/uploads/initiate', fileDetails).then(res => res.data),
};