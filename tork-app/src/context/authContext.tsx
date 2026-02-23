import React, { createContext, useCallback, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface AuthContextData {
    signIn : (responseData : {access_token : string, payload : {id: number, email: string, NM_cliente?: string}}) => Promise<void>;
    signOut : any;
    token : string;
    user : any;
    loading: boolean;
    saveUserInfo : (user : User) => Promise<void>;
}

interface User {
    id : number;
    email: string;
    NM_cliente? : string;  
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export default function AuthContextProvider({ children }: any) {
    const [token, setToken] = useState("");
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);


    const signIn = useCallback(async (responseData: {access_token: string, payload: {id: number, email: string, NM_cliente?: string}}) => {
        try {
            if (!responseData.access_token || !responseData.payload) {
                throw new Error("Dados de autenticação inválidos");
            }
            
            // Armazena o token no estado para a sessão atual
            setToken(responseData.access_token);
            // Converte payload para formato de user
            const userData = {
                id: responseData.payload.id,
                email: responseData.payload.email,
                NM_cliente: responseData.payload.NM_cliente
            };
            setUser(userData);
            
            // Salva no AsyncStorage
            await AsyncStorage.multiSet([
                ["@Tork:token", responseData.access_token],
                ["@Tork:user", JSON.stringify(userData)],
            ]);
            console.log("Token armazenado com sucesso");
        }
        catch (error) {
            console.error("Erro ao armazenar o token:", error);
            throw error;
        }
    }, []);

    const signOut = useCallback(async () => {
        try {
            // Remove todos os tokens e dados do usuário
            await AsyncStorage.multiRemove([
                "@Tork:token", 
                "@Tork:user",  
                "@userID"
            ]);
            
            setToken("");
            setUser(null);
            console.log("Logout realizado com sucesso");
        } catch (error) {
            console.error("Erro ao fazer logout:", error);
            throw error;
        }
    }, []);

    const loadStorageData = useCallback(async () => {
        try {
            const [sessionToken, sessionUser] = await AsyncStorage.multiGet([
                "@Tork:token", 
                "@Tork:user"
            ]);
            
            if (sessionToken[1]) {
                setToken(sessionToken[1]);
                console.log("Token carregado");
            }
            
            if (sessionUser[1]) {
                setUser(JSON.parse(sessionUser[1]));
                console.log("Usuário carregado");
            }
            else {
                console.log("Nenhum usuário encontrado no armazenamento");
                setUser(null);
            }
            setLoading(false);
        } catch (error) {
            console.error("Erro ao carregar dados:", error);
        }
    }, []);

    const saveUserInfo = useCallback(async (user: User) => {
        try {
            console.log("Salvando informações do usuário...");
            
            // Salva no AsyncStorage
            await AsyncStorage.setItem("@Tork:user", JSON.stringify(user));
            
            // Atualiza o estado
            setUser(user);
            console.log("Informações do usuário salvas com sucesso!", user);
        }
        catch (error) {
            console.error("Erro ao salvar as informações do usuário:", error);
            throw error;
        }
    }, []);

    useEffect(() => {
        loadStorageData();
    }, []);

    const contextValue = React.useMemo(() => ({
        signIn,
        signOut,
        token,
        user,
        loading,
        saveUserInfo,
    }), [signIn, signOut, token, user, saveUserInfo, loading]);  

    return (
        <AuthContext.Provider value={contextValue}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = React.useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}