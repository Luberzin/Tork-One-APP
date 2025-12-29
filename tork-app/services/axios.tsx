import axios from 'axios';

const BASE_URL_DO_SEU_BACKEND = 'http://localhost:3100'; 

const api = axios.create({
  baseURL: BASE_URL_DO_SEU_BACKEND
});

export default api;