import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Image, Alert, StatusBar, KeyboardAvoidingView, Platform } from 'react-native';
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
    console.log('Dados do formulário:', values)
    try{
        
        setData({email:values.email})
        await api.post('/auth/enviar-token',  values )

        setIsPopUpVisible(true)
        Alert.alert("Sucesso", "Formulário enviado com sucesso!");
    } catch(error){
        console.error(error)
    }
  };
  return (
    <>
        <StatusBar barStyle = {theme === 'dark' ? 'light-content' : 'dark-content'}/>
        <SafeAreaView 
        key={theme}
        className = 'flex-1 bg-white dark:bg-black'>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                className='flex-1'
            >
            <View className="flex-1 px-6 pt-8">

                {/* --- HEADER --- */}
               <TorkLogo showChevron={true}/>

                {/* --- TÍTULO --- */}
                <Text className="text-tork-red text-3xl font-saira-bold mb-6 px-4">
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
                        <View className='h-[12%]'>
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
            </View>
            </KeyboardAvoidingView>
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