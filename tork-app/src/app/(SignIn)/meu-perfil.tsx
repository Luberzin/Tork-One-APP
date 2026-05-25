import { useAuth } from "@/src/context/authContext";
import { useAppTheme } from "@/src/hooks/useTemaTom";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useRouter } from "expo-router";
import api from "@/services/axios";
import { Alert, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, StatusBar, View, Text } from "react-native";
import * as Yup from 'yup';
import { Formik } from 'formik';
import { SafeAreaView } from "react-native-safe-area-context";
import Header from "@/src/components/Header";
import InputBar from "@/src/components/InputBar";
import React from "react";
import BotaoPadrao from "@/src/components/BotaoPadrao";
import PasswordField from "@/src/components/PasswordField";
import PopUp from "@/src/components/Popups/popup";
import SideBar from "@/src/components/SideBar";
import { Trash } from "lucide-react-native";

// Esquema de validação
const ValidationSchemaPassword = Yup.object().shape({
  senha: Yup.string()
    .min(6, 'A senha deve ter pelo menos 6 caracteres') 
    .required('Senha é obrigatória'),
  confirmarSenha: Yup.string()
    .oneOf([Yup.ref('senha')], 'As senhas não conferem entre si') 
    .required('Confirmação é obrigatória'),
});

// Esquema de validação
const ValidationSchemaPerfil = Yup.object().shape({
  nome: Yup.string()
    .min(3, 'O nome deve ter pelo menos 3 letras')
    .required('Nome completo é obrigatório'),
  email: Yup.string()
    .email('Digite um email válido')
    .required('Email é obrigatório'),
});

export default function meuPerfil() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();   
  const router = useRouter();

  const [isSidebarVisible, setSidebarVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  //PopUps
  const [isPopUpPerfilVisible, setIsPopUpPerfilVisible] = useState(false);
  const [isPopUpConfirmacaoVisible, setIsPopUpConfirmacaoVisible] = useState(false);
  const [isPopUpSenhaVisible, setIsPopUpSenhaVisible] = useState(false);
  
  //Estados para armazenar os valores da senha
  const [senhaValues, setSenhaValues] = useState<{ senhaAntiga: string; senhaNova: string; confirmarSenha: string } | null>(null);

  //Lógica de interação com teclado
  const nomeRef = React.useRef<any>(null);
  const emailRef = React.useRef<any>(null);
  const senhaRef = React.useRef<any>(null);
  const confirmarSenhaRef = React.useRef<any>(null);
  //funcionalidades
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);
  const [isPasswordFieldVisible, setPasswordFieldVisible] = useState(false);

  const { user, saveUserInfo, signOut } = useAuth();
  const [isDeletePopUpVisible, setIsDeletePopUpVisible] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteAccount = () => {
    setIsDeletePopUpVisible(true);
  };

  const confirmDeleteAccount = async () => {
    try {
      setIsDeleting(true);
      await api.delete(`/usuario/${user?.id}`);
      setIsDeletePopUpVisible(false);
      await signOut();
      router.replace('/(SignOut)/login');
    } catch (error) {
      Alert.alert(t("Erro"), t("Não foi possível deletar a conta. Tente novamente mais tarde."));
    } finally {
      setIsDeleting(false);
    }
  };
  
  useEffect(() => {
          const keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', () => {
          setKeyboardVisible(true);
          });
          const keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', () => {
          setKeyboardVisible(false);
          });
  
          return () => {
          keyboardDidHideListener.remove();
          keyboardDidShowListener.remove();
          };
      }, []);

  //requisição
  
  const handleAlterarSenha = async (senhaAntiga: string, senhaNova: string, confirmarSenha: string) => {
    if (!user?.email) {
      Alert.alert("Erro", "Usuário não autenticado");
      return;
    }

    setIsLoading(true);
    try {
      await api.patch('/auth/perfil/atualizar-senha', {
        email: user.email,
        senhaAntiga: senhaAntiga,
        senha: senhaNova,
        confirmarSenha: confirmarSenha
      });
      
      // Fecha o popup de confirmação primeiro
      setIsPopUpConfirmacaoVisible(false);
      
      // Aguarda um pequeno delay para garantir que a transição seja suave
      setTimeout(() => {
        setIsPopUpSenhaVisible(true);
      }, 500);

    } catch (error: any) {
      const mensagem = error.response?.data?.message || "Erro ao alterar senha";
      Alert.alert("Erro", mensagem);
      setIsPopUpConfirmacaoVisible(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAlterarPerfil = async (values: { nome: string; email: string }) => {
    if (!user?.email) {
      Alert.alert("Erro", "Usuário não autenticado");
      return;
    }
    setIsLoading(true);
    try {
      if (values.email !== user.email && values.nome=== user.NM_cliente) {
        setIsLoading(false);
        return
      }
        
      await api.patch('/auth/perfil/atualizar-dados', {
        nome: values.nome,
        email: values.email,
        emailAtual: user.email
      });
      
      // Atualiza os dados do usuário no contexto
      await saveUserInfo({
        id: user.id,
        email: values.email,
        NM_cliente: values.nome
      });
      
      setIsPopUpPerfilVisible(true);
    } catch (error: any) {
      const mensagem = error.response?.data?.message || "Erro ao alterar perfil";
      Alert.alert("Erro", mensagem);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <SafeAreaView className='flex-1 bg-tork-bg-light dark:bg-tork-bg-dark' key={theme}>
        <Header titulo={t("Perfil")} botaoEsquerda="menu" onMenuPress={() => setSidebarVisible(true)} />
          <ScrollView 
            className='flex-1 bg-tork-bg-light dark:bg-tork-bg-dark px-6 mt-4'
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ flexGrow: 1, paddingBottom: isKeyboardVisible ? 20 : 0 }}
            keyboardShouldPersistTaps="handled"
          >
            {/* Formulário de Alteração de Perfil */}
            <Formik 
              initialValues={{ nome: user?.NM_cliente || '', email: user?.email || '' }}
              validationSchema={ValidationSchemaPerfil}
              onSubmit={handleAlterarPerfil}
              enableReinitialize={true}
              >
              {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
                <View className =' flex-1 mb-4 '>
                  {/* --- NOME --- */}
                  <InputBar 
                    label={t("Nome completo")}
                    placeholder={t("Digite seu nome completo")}
                    value={values.nome}
                    onChangeText={handleChange('nome')}
                    onBlur={handleBlur('nome')} // Corrigido de 'nome' para 'senha'
                    error={typeof errors.nome === 'string' ? errors.nome : undefined}
                    touched={typeof touched.nome === 'boolean' ? touched.nome : undefined}
                    autoCapitalize="none"   
                    //função de referência para o proximo componente
                    ref={nomeRef}
                    returnKeyType='next'
                    onSubmitEditing={() => confirmarSenhaRef.current?.focus()}
                    submitBehavior='blurAndSubmit'
                  />
                  {/* --- EMAIL --- */}
                  <InputBar 
                    label={t("Email")}
                    placeholder={t("Digite seu novo email")}
                    value={values.email}
                    onChangeText={handleChange('email')}
                    onBlur={handleBlur('email')} // Corrigido de 'nome' para 'senha'
                    error={typeof errors.email === 'string' ? errors.email : undefined}
                    touched={typeof touched.email === 'boolean' ? touched.email : undefined}
                    autoCapitalize="none"   
                    //função de referência para o proximo componente
                    ref={emailRef}
                    returnKeyType='done'
                    onSubmitEditing={() => handleSubmit()}
                    submitBehavior='submit'
                  />
                  <View className='h-[8%]'>
                    <BotaoPadrao
                        onPress={() => setPasswordFieldVisible(!isPasswordFieldVisible)}
                        varianteBackgroundDark='red'
                        varianteBackgroundLight='red'
                        varianteFonte='roboto'
                        varianteTextColor='white'
                        isLoading={isLoading}
                        >
                        {t('Nova senha')}
                    </BotaoPadrao>
                  </View>
                  <Pressable 
                    onPress={handleDeleteAccount}
                    className="flex-row items-center justify-center gap-2 mt-4 px-2 py-3"
                    style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
                  >
                    <Trash size={22} color="#EF4444" />
                    <Text className="text-lg font-saira-medium text-red-500 mt-1">
                      {t('Deletar conta')}
                    </Text>
                  </Pressable>
                  {isPasswordFieldVisible === true ? (
                    <KeyboardAvoidingView 
                      className='h-[74%]'
                      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
                    >
                      <View className='h-[66%]'>
                        <PasswordField 
                          ValidationSchema={ValidationSchemaPassword} 
                          onSubmiting={(values: any) => {
                            setSenhaValues({ senhaAntiga: values.senhaAntiga, senhaNova: values.senha, confirmarSenha: values.confirmarSenha });
                            setIsPopUpConfirmacaoVisible(true);
                          }} 
                          isLoading={isLoading} 
                          onClose={() => setPasswordFieldVisible(!isPasswordFieldVisible)}
                        />
                      </View>
                    </KeyboardAvoidingView>
                  ) : (
                    <View className='flex-1 justify-end mb-6'>
                      <View className='h-[13%]'>
                      <BotaoPadrao
                        onPress={() => handleSubmit()}
                        varianteBackgroundDark='red'
                        varianteBackgroundLight='red'
                        varianteFonte='roboto'
                        varianteTextColor='white'
                        isLoading={isLoading}
                      >
                        {t('Salvar alterações')}
                      </BotaoPadrao>
                      </View>
                    </View>
                  )}

                </View>
              )}  
              </Formik>
              
          </ScrollView>
          <SideBar 
              isVisible={isSidebarVisible}
              onClose={() => setSidebarVisible(false)}
          />
      </SafeAreaView>

      {/*Popup de salvamento do nome e email*/}
      <PopUp 
        isVisible={isPopUpPerfilVisible}
        toggleModal={() => setIsPopUpPerfilVisible(!isPopUpPerfilVisible)}
        textoPrincipal={t('Alterações salvas com sucesso!')}
        botaoTexto={t('Ok!')}
        botaoVariante='black'
        onPress={() => setIsPopUpPerfilVisible(!isPopUpPerfilVisible)}
      />

      {/*Popup de confirmação da alteração de senha*/}
      <PopUp
        isVisible={isPopUpConfirmacaoVisible}
        toggleModal={() => setIsPopUpConfirmacaoVisible(!isPopUpConfirmacaoVisible)}
        textoPrincipal={t('Tem certeza que deseja alterar sua senha?')}
        botaoTexto={t('Não')}
        botaoVariante="black"
        botaoDoisTexto={t('Sim, desejo')}
        botaoDoisVariante="red"
        onPress={() => setIsPopUpConfirmacaoVisible(!isPopUpConfirmacaoVisible)}
        onPressDois={() => {
          if (senhaValues) {
            handleAlterarSenha(senhaValues.senhaAntiga, senhaValues.senhaNova, senhaValues.confirmarSenha);
          }
        }}
      />

      {/*Popup de sucesso na alteração da senha*/}
      <PopUp
        isVisible={isPopUpSenhaVisible}
        toggleModal={() => {
          setIsPopUpSenhaVisible(false);
          setSenhaValues(null);
          setPasswordFieldVisible(false);
        }}
        textoPrincipal={t('Senha alterada com sucesso!')}
        botaoTexto={t('Ok!')}
        botaoVariante='black'
        onPress={() => {
          setIsPopUpSenhaVisible(false);
          setSenhaValues(null);
          setPasswordFieldVisible(false);
        }}
      />

      <PopUp
        isVisible={isDeletePopUpVisible}
        toggleModal={() => setIsDeletePopUpVisible(false)}
        textoPrincipal={t("Tem certeza que deseja deletar a conta?")}
        botaoTexto={t("Deletar conta")}
        onPress={confirmDeleteAccount}
        botaoDoisTexto={t("Cancelar")}
        onPressDois={() => setIsDeletePopUpVisible(false)}
        isLoading={isDeleting}
      />

      
    </>
  )
}