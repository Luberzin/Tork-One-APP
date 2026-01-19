import { useAuth } from "@/src/context/authContext";
import { useAppTheme } from "@/src/hooks/useTemaTom";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import api from "@/services/axios";
import { Alert } from "react-native";

export default function meuPerfil() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();   

  const [isSidebarVisible, setSidebarVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  //requisição
  const { user } = useAuth();

  const handleAlterarSenha = async (senhaNova: string, confirmarSenha: string) => {
    if (!user?.email) {
      Alert.alert("Erro", "Usuário não autenticado");
      return;
    }

    setIsLoading(true);
    try {
      const response = await api.patch('/auth/perfil/alterar-senha', {
        email: user.email,
        senha: senhaNova,
        confirmarSenha: confirmarSenha
      });

      Alert.alert("Sucesso", response.data.message || "Senha alterada com sucesso");
    } catch (error: any) {
      const mensagem = error.response?.data?.message || "Erro ao alterar senha";
      Alert.alert("Erro", mensagem);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <></>
  )
}