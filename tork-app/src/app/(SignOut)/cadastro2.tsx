import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Alert, StatusBar, Image } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router'; 
import { Formik } from 'formik';
import * as Yup from 'yup';
import { ChevronLeft } from 'lucide-react-native';
import InputBar from '@/src/components/InputBar';
import BotaoPadrao from '@/src/components/BotaoPadrao';
import { useAppTheme } from '@/src/hooks/useTemaTom';
import api from '@/services/axios';
import { useTranslation } from 'react-i18next';
import { useIdioma } from '@/src/hooks/useIdioma';
import PopUp from '@/src/components/Popups/popup';
import { SafeAreaView } from 'react-native-safe-area-context';

// Esquema de validação melhorado
const ValidationSchema = Yup.object().shape({
  senha: Yup.string()
    .min(6, 'A senha deve ter pelo menos 6 caracteres') // Aumentei para 6 por segurança
    .required('Senha é obrigatória'),
  confirmarSenha: Yup.string()
    .oneOf([Yup.ref('senha')], 'As senhas não conferem entre si') // Valida se é igual a anterior
    .required('Confirmação é obrigatória'),
});

export default function Cadastro2() {
  const router = useRouter();
  const {t, i18n} = useTranslation();
  const { currentLanguage } = useIdioma();
  const { theme } = useAppTheme();
  const { token } = useLocalSearchParams<{token:string}>();;
  const [isPopUpVisible, setIsPopUpVisible] = useState(false);
    // Referências para os campos de entrada no Formik
  const senhaRef = React.useRef<any>(null);
  const confirmarSenhaRef = React.useRef<any>(null);

  useEffect(() => {
    if (!token){
        Alert.alert("Erro", "Token de verificação inválido ou ausente");
        router.push('/(SignOut)/login')
    }
  }, [token]);

  const togglePopup = () => {
    setIsPopUpVisible(!isPopUpVisible);
  };

  // Função chamada ao clicar em Cadastrar
  const handleSignUp = async (values: { senha: string; confirmarSenha: string }) => {
    
    // Verificação extra de segurança
    if (!token) return;

    try {
        const payload = {
            token: token,      
            senha: values.senha 
        };

        console.log('Enviando payload:', payload);
        await api.post('/auth/concluir-cadastro', payload); 

        setIsPopUpVisible(true);
    } catch (error: any) {
        console.error("Erro ao completar cadastro:", error);
        const msg = error.response?.data?.message || "Erro ao salvar senha.";
        Alert.alert("Erro", msg);
    }
  };

  return (
    <>
        <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'}/>
        <SafeAreaView 
        key={theme}
        className='flex-1 bg-white dark:bg-tork-bg-gray px-6 pt-12'>
            {/* --- HEADER --- */}
            <View className="flex-row items-center justify-between mb-8 mt-4">
                <TouchableOpacity onPress={() => router.back()}>
                    <ChevronLeft size={32} color={theme === 'dark' ? '#f8fafc' : '#dc2626'} />
                </TouchableOpacity>
            </View>
            
            <View className="items-center justify-center mb-8 w-full">
                {theme === 'dark' ? (
                    <Image
                        source={require('../../../assets/images/logo-tela-escura.png')}
                        style={{ width: '100%', height: 90, resizeMode: 'contain' }}
                        
                    />
                ) : (
                    <Image
                        source={require('../../../assets/images/logo-tela-clara.png')}
                        style={{ width: '100%', height: 90, resizeMode: 'contain' }}
                    />
                )}
            </View>

            <Text className="text-tork-red text-3xl font-saira-bold mb-2 ml-2">
            {t('Cadastro')}
            </Text>
            

            {/* --- FORMULÁRIO (FORMIK) --- */}
            <Formik
            initialValues={{ senha: '', confirmarSenha: '' }}
            validationSchema={ValidationSchema}
            onSubmit={handleSignUp}
            >
            {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
                <View className='flex-1 px-4'>
                    <InputBar
                        label={t("Senha")}
                        placeholder={t('Digite sua senha')}
                        value={values.senha}
                        onChangeText={handleChange('senha')}
                        onBlur={handleBlur('senha')} 
                        error={errors.senha}
                        touched={touched.senha}
                        secureTextEntry // Esconde a senha
                        autoCapitalize="none"
                        //função de referência para o proximo componente
                        ref={senhaRef}
                        returnKeyType='next'
                        onSubmitEditing={() => confirmarSenhaRef.current?.focus()}
                        submitBehavior='blurAndSubmit'
                    />

                    <View className='mb-4'>
                        <InputBar
                            label={t("Confirme sua senha")}
                            placeholder={t("Digite sua senha novamente")}
                            value={values.confirmarSenha}
                            onChangeText={handleChange('confirmarSenha')}
                            onBlur={handleBlur('confirmarSenha')} 
                            error={errors.confirmarSenha}
                            touched={touched.confirmarSenha}
                            secureTextEntry // Esconde a senha
                            autoCapitalize="none"
                            //função de referência para o proximo componente
                            ref={confirmarSenhaRef}
                            returnKeyType='done'
                            onSubmitEditing={() => handleSubmit()}
                            submitBehavior='submit'
                        />
                    </View>

                <View className='flex-1 justify-end mb-14'>
                    <View className='h-[14%]'>
                        <BotaoPadrao
                            onPress={() => handleSubmit()}
                            varianteBackgroundDark='dark-gray'
                            varianteBackgroundLight='black'
                            varianteFonte='roboto'
                            varianteTextColor='white'
                        >
                            {t('Continuar')}
                        </BotaoPadrao>
                    </View>
                </View>
                </View>
            )}
            </Formik>
        </SafeAreaView>
        {isPopUpVisible && (
            <PopUp 
            isVisible={isPopUpVisible}
            toggleModal={togglePopup}
            textoPrincipal={t('Senha cadastrada com sucesso!')}
            botaoTexto={t('Ok!')}
            botaoVariante='black'
            onPress={() => router.replace('/(SignOut)/login')}
            />
        )}
    </>
  );
}