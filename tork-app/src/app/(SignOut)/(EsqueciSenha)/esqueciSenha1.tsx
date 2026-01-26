import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Image, Alert, StatusBar, KeyboardAvoidingView, Platform, ScrollView, Keyboard } from 'react-native';
import { useRouter } from 'expo-router';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { ChevronLeft, Key } from 'lucide-react-native';
import InputBar from '@/src/components/InputBar';
import BotaoPadrao from '@/src/components/BotaoPadrao';
import { useAppTheme } from '@/src/hooks/useTemaTom';
import api from '@/services/axios';
import { useTranslation } from 'react-i18next';
import { useIdioma } from '@/src/hooks/useIdioma';
import PopUp from '@/src/components/Popups/popup';
import { SafeAreaView } from 'react-native-safe-area-context';
import TorkLogo from '@/src/components/Cadastro/TorkLogo';

// Esquema de validação
const ValidationSchema = Yup.object().shape({
  email: Yup.string()
    .email('Digite um email válido')
    .required('Email é obrigatório'),
});

export default function EsqueciMinhaSenha1() {
  const {t, i18n} = useTranslation();
  const { currentLanguage } = useIdioma();
  const { theme } = useAppTheme();
  const router = useRouter();
  const [isPopUpVisible, setIsPopUpVisible] = useState(false)
  const [data, setData] = useState({email:''})
  //referencias para os campos de entrada no Formik
  const emailRef = React.useRef<any>(null);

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

  const handleContinuarDoPopup = () => {
    setIsPopUpVisible(false);
    setTimeout(() => {
      router.push({
        pathname: '/(SignOut)/(EsqueciSenha)/esqueciSenha2',
        params: { email: data.email }
      });
    }, 300); // Pequeno delay para animação de fechamento
  };

  const handleContinuar = async (values: { email: string }) => {
    Keyboard.dismiss();
    setIsLoading(true);
    try{
        
        setData({email:values.email})
        await api.post('/auth/enviar-token',  values )

        setIsPopUpVisible(true)
    } catch(error: any){
        console.error(error)
        let tituloErro = t('Erro');
        let mensagemErro = t('Não foi possível enviar o código.');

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
        className = 'flex-1 bg-white dark:bg-tork-bg-dark'>
            <ScrollView 
                scrollEnabled={isKeyboardVisible}
                contentContainerStyle={{ flexGrow: 1 }}
                keyboardShouldPersistTaps='handled'
                showsVerticalScrollIndicator={false}
            >
            <View className="flex-1 px-6">

                {/* --- HEADER --- */}
               <TorkLogo showChevron={true}/>

                {/* --- TÍTULO --- */}
                <Text className="text-tork-red text-3xl md:text-4xl font-saira-bold mb-6 px-4">
                {t('Esqueci a Senha')}
                </Text>

                {/* --- FORMULÁRIO (FORMIK) --- */}
                <Formik
                initialValues={{ email: '' }}
                validationSchema={ValidationSchema}
                onSubmit={handleContinuar}
                >
                {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
                    <View className='flex-1 px-4'>

                    {/* Campo Email */}
                    <View className='mb-4'>
                        <InputBar
                            label={t("Email")}
                            placeholder={t("Digite seu email cadastrado")}
                            value={values.email}
                            onChangeText={handleChange('email')}
                            onBlur={handleBlur('email')}
                            error={errors.email}
                            touched={touched.email}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            //função de referência para o proximo componente
                            ref={emailRef}
                            returnKeyType='done'
                            onSubmitEditing={() => handleSubmit()}
                            submitBehavior='submit'
                            />
                    </View>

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
            textoPrincipal={t('Código enviado para seu email')}
            botaoTexto={t('Continuar')}
            botaoVariante='black'
            onPress={handleContinuarDoPopup}
            botaoDoisTexto='Ok'
            />
        )}
    </>
  );
}