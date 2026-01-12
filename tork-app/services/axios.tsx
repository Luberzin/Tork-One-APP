import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";

const api = axios.create({
    //baseURL: "http://localhost:3100",
    //baseURL: "https://tork-one-back.onrender.com"
    baseURL: "https://192.168.2.175:3100"
    
});

// Interceptor de requisição
api.interceptors.request.use(
    async (config: any) => {
        const token = await AsyncStorage.getItem("@Tork:token"); // Usando await para esperar a resposta do AsyncStorage

        if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`; // Incluindo o token no cabeçalho da requisição
        }
        
        return config; // Retornando a configuração modificada
    },
    (error: any) => {
        return Promise.reject(new Error(error.message ?? "Erro no Axios")); // Tratamento de erro
    }
);

export default api;