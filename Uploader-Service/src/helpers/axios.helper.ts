import axios from "axios";


const get = async (url: string) => {
    try {
        const apiRes = await axios.get(url);
        return { success: true, data: apiRes.data };
    } catch (error) {
        return { success: false, error: error }
    }
}


const axiosApi = {
    get: get
}

export default axiosApi;