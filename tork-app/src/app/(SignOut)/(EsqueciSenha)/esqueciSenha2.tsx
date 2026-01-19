import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Alert, StatusBar, Pressable, Image, Keyboard, Platform, KeyboardAvoidingView } from 'react-native';
import {  useLocalSearchParams, useRouter } from 'expo-router';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { ChevronLeft} from 'lucide-react-native';
import InputBar from '@/src/components/InputBar';
import BotaoPadrao from '@/src/components/BotaoPadrao';
import { useAppTheme } from '@/src/hooks/useTemaTom';
import api from '@/services/axios';
import { useTranslation } from 'react-i18next';
import { useIdioma } from '@/src/hooks/useIdioma';
import PopUp from '@/src/components/Popups/popup';
import { SafeAreaView } from 'react-native-safe-area-context';
import TorkLogo from '@/src/components/Cadastro/TorkLogo';
import { ScrollView } from 'react-native-gesture-handler';

// Esquema de validação
const ValidationSchema = Yup.object().shape({
  codigo: Yup.string()
    .required('Código é obrigatório')
    .max(6, 'O código deve ter no máximo 6 caracteres')
});

export default function EsqueciMinhaSenha2() {
  const { theme } = useAppTheme();
  const {t, i18n} = useTranslation();
  const { currentLanguage } = useIdioma();
  const router = useRouter();
  const params = useLocalSearchParams();
  const {email} = params
  const [isPopUpVisible, setIsPopUpVisible] = useState(false)
  //referencias para os campos de entrada no Formik
  const codigoRef = React.useRef<any>(null);

  const [isKeyboardVisible, setKeyboardVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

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

  const togglePopup = () => {
    setIsPopUpVisible(!isPopUpVisible);
  };

  // Função chamada ao clicar em Continuar e se os dados estiverem válidos
  const handleContinuar = async (values: { codigo: string }) => {
    Keyboard.dismiss();
    setIsLoading(true);
    try{
        await api.post('/auth/recuperar-senha/validar-token',{
            email: email,
            token: values.codigo
        })
        router.push({
            pathname:'/(SignOut)/(EsqueciSenha)/esqueciSenha3',
            params:{token:values.codigo}
        })
    } catch(error: any){
        console.error(error)
        let tituloErro = t('Erro');
        let mensagemErro = t('Código inválido.');

        if (error.response) {
            // Backend retornou uma resposta com erro
            const mensagemBackend = error.response.data?.message;
            
            if (mensagemBackend) {
                // Se for um array de mensagens (validação), pega a primeira
                if (Array.isArray(mensagemBackend)) {
                    mensagemErro = mensagemBackend[0];
                } else {
                    mensagemErro = mensagemBackend;
                }
            }
        } else if (error.request) {
            // Erro de conexão - sem resposta do servidor
            tituloErro = t('Erro de Conexão');
            mensagemErro = t('Não foi possível conectar ao servidor. Verifique sua internet.');
        } else {
            // Outro tipo de erro
            mensagemErro = t('Ocorreu um erro inesperado. Tente novamente.');
        }

        Alert.alert(tituloErro, mensagemErro);
    } finally {
        setIsLoading(false);
    }
  };
  // Função para reenviar
  const handleReenviarCodigo = async () => {
    setIsLoading(true);

    try {
        await api.post('/auth/enviar-token', { email: email })
        setIsPopUpVisible(true)

        console.log("Sucesso", "Código reenviado!");
    } catch (error: any) {
        console.error(error);
        let tituloErro = t('Erro');
        let mensagemErro = t('Não foi possível reenviar.');

        if (error.response) {
            // Backend retornou uma resposta com erro
            const mensagemBackend = error.response.data?.message;
            
            if (mensagemBackend) {
                // Se for um array de mensagens (validação), pega a primeira
                if (Array.isArray(mensagemBackend)) {
                    mensagemErro = mensagemBackend[0];
                } else {
                    mensagemErro = mensagemBackend;
                }
            }
        } else if (error.request) {
            // Erro de conexão - sem resposta do servidor
            tituloErro = t('Erro de Conexão');
            mensagemErro = t('Não foi possível conectar ao servidor. Verifique sua internet.');
        } else {
            // Outro tipo de erro
            mensagemErro = t('Ocorreu um erro inesperado. Tente novamente.');
        }

        Alert.alert(tituloErro, mensagemErro);
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <>
        <SafeAreaView 
        key={theme}
        className = 'flex-1 bg-white dark:bg-tork-bg-dark '>
            <ScrollView 
                scrollEnabled={isKeyboardVisible}
                contentContainerStyle={{ flexGrow: 1 }}
                keyboardShouldPersistTaps='handled'
                showsVerticalScrollIndicator={false}
            >
            <View className='flex-1 px-6 '>

                {/* --- HEADER --- */}
                <TorkLogo showChevron={true}/>

                {/* --- TÍTULO --- */}
                <Text className="text-tork-red text-3xl md:text-4xl font-saira-bold mb-6 px-4">
                {t('Esqueci a Senha')}
                </Text>

                {/* --- FORMULÁRIO (FORMIK) --- */}
                <Formik
                initialValues={{ codigo: ''}}
                validationSchema={ValidationSchema}
                onSubmit={handleContinuar}
                >
                {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
                    <View className = 'flex-1 px-4'>

                        {/* Campo Email */}
                        <InputBar
                        label={t("Código de verificação")}
                        placeholder={t("Digite o código de verificação")}
                        value={values.codigo}
                        onChangeText={handleChange('codigo')}
                        onBlur={handleBlur('codigo')}
                        error={errors.codigo}
                        touched={touched.codigo}
                        autoCapitalize="none"
                        //função de referência para o proximo componente
                        ref={codigoRef}
                        returnKeyType='done'
                        onSubmitEditing={() => handleSubmit()}
                        submitBehavior='submit'
                        />
                        {/* Link Reenviar Código */}
                        <Pressable onPress={handleReenviarCodigo} className='self-center'>
                            <Text className='text-tork-red'>{t('Reenviar Código')}</Text>
                        </Pressable>

                        {/* Botão Continuar */}
                        <View className='flex-1 justify-end mb-14'>
                            <View className='h-[12%] md:h-[10%]'>
                                <BotaoPadrao
                                    onPress={() => handleSubmit()}
                                    varianteBackgroundDark='dark-gray'
                                    varianteBackgroundLight='black'
                                    varianteFonte='roboto'
                                    varianteTextColor='white'
                                    isLoading={isLoading}
                                    >
                                    {t('Continuar')}
                                </BotaoPadrao>
                            </View>
                        </View>
                    </View>
                )}
                </Formik>
            </View>
            </ScrollView>
        </SafeAreaView>
        {isPopUpVisible && (
            <PopUp 
            isVisible={isPopUpVisible}
            toggleModal={togglePopup}
            textoPrincipal={t('Código reenviado com sucesso!')}
            botaoTexto={t('Ok!')}
            botaoVariante='black'
            onPress={togglePopup}
            />
        )}
    </>
  );
}