import React, { useEffect, useState } from 'react';
import { View, Text, Alert, ScrollView, Keyboard } from 'react-native';
import { useRouter } from 'expo-router';
import { Formik } from 'formik';
import * as Yup from 'yup';
import InputBar from '@/src/components/InputBar';
import BotaoPadrao from '@/src/components/BotaoPadrao';
import { useAppTheme } from '@/src/hooks/useTemaTom';
import api from '@/services/axios';
import { useTranslation } from 'react-i18next';
import { useIdioma } from '@/src/hooks/useIdioma';
import PopUp from '@/src/components/Popups/popup'
import { SafeAreaView } from 'react-native-safe-area-context';
import TorkLogo from '@/src/components/Cadastro/TorkLogo';

// Esquema de validação
const ValidationSchema = Yup.object().shape({
  nome: Yup.string()
    .min(3, 'O nome deve ter pelo menos 3 letras')
    .required('Nome completo é obrigatório'),
  email: Yup.string()
    .email('Digite um email válido')
    .required('Email é obrigatório'),
});

export default function Cadastro1() {
  const router = useRouter();
  const {t, i18n} = useTranslation();
  const { currentLanguage } = useIdioma();
  const { theme = "light" } = useAppTheme();
  const [isPopUpVisible, setIsPopUpVisible] = useState(false);
  const [emailCadastrado, setEmailCadastrado] = useState('');
  // Referências para os campos de entrada no Formik
  const nomeRef = React.useRef<any>(null);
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

  const handleContinuar = async (values: { nome: string; email: string }) => {
    Keyboard.dismiss();
    setIsLoading(true);

    try {
        console.log('Dados do formulário:', values);
        setEmailCadastrado(values.email);

        await api.post('/auth/pre-cadastro', values); 
        setIsPopUpVisible(true);

    } catch (error: any) {
        console.error(error);
        let tituloErro = t('Erro');
        let mensagemErro = t('Ocorreu um erro ao tentar cadastrar.');
        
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

  const togglePopup = () => {
    setIsPopUpVisible(!isPopUpVisible);
  };

  return (
    <>  
        {/* Adicionado px-6 para espaçamento lateral e pt-12 para o topo */}
        <SafeAreaView 
            key={theme}
            className='flex-1 bg-white dark:bg-tork-bg-dark'
        >
            <ScrollView 
                scrollEnabled={isKeyboardVisible}
                contentContainerStyle={{ flexGrow: 1 }}
                keyboardShouldPersistTaps='handled'
                showsVerticalScrollIndicator={false}
            >
            <View className='flex-1 px-6'>

                {/* --- HEADER  --- */}
                <TorkLogo showChevron={true}/>

                {/* --- TÍTULO --- */}
                <Text className="text-tork-red text-3xl md:text-4xl font-saira-bold mb-6 px-4">
                    {t('Cadastro')}
                </Text>

                {/* --- FORMULÁRIO --- */}
                {/* flex-1 aqui é crucial para empurrar o botão para baixo */}
                <Formik
                    initialValues={{ nome: '', email: '' }}
                    validationSchema={ValidationSchema}
                    onSubmit={handleContinuar}
                >
                    {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
                        <View className='flex-1 px-4'>
                    
                            {/* Campo Nome */}
                        
                                <InputBar
                                    label={t("Nome completo")}
                                    placeholder={t("Digite seu nome completo")}
                                    value={values.nome}
                                    onChangeText={handleChange('nome')}
                                    onBlur={handleBlur('nome')}
                                    error={errors.nome}
                                    touched={touched.nome}
                                    autoCapitalize="words"
                                    //função de passar para o proximo componente
                                    ref={nomeRef}
                                    returnKeyType='next'
                                    onSubmitEditing={() => emailRef.current?.focus()}
                                    submitBehavior='blurAndSubmit'
                                    />
                            

                            {/* Campo Email */}
                            <View className="mb-4">
                                <InputBar
                                    label={t("Email")}
                                    placeholder={t("Digite seu email")}
                                    value={values.email}
                                    onChangeText={handleChange('email')}
                                    onBlur={handleBlur('email')}
                                    error={errors.email}
                                    touched={touched.email}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    //função de passar para o proximo componente
                                    ref={emailRef}
                                    returnKeyType='done'
                                    onSubmitEditing={() => handleSubmit()}
                                    submitBehavior='submit'
                                />
                            </View>

                            {/* Botão Continuar */}
                            {/* justify-end empurra este conteúdo para o final da View flex-1 */}
                            
                            <View className='flex-1 justify-end mb-14'>
                                <View className='h-[18%] md:h-[11%]'>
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
            textoPrincipal={`${t('Email de confirmação enviado para')} ${emailCadastrado.substring(0, 3)}...`}
            botaoTexto={t('Ok!')}
            onPress={togglePopup}
          />
        )}
    </>
  );
}