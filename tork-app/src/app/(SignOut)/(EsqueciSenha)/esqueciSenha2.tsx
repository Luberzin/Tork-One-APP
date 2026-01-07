import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert, StatusBar, Pressable, Image } from 'react-native';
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

  const togglePopup = () => {
    setIsPopUpVisible(!isPopUpVisible);
  };

  // Função chamada ao clicar em Continuar e se os dados estiverem válidos
  const handleContinuar = async (values: { codigo: string }) => {
    console.log('Dados do formulário:', values)
    try{
        await api.post('/auth/recuperar-senha/validar-token',{
            email: email,
            token: values.codigo
        })
        router.push({
            pathname:'/(SignOut)/(EsqueciSenha)/esqueciSenha3',
            params:{token:values.codigo}
        })
        Alert.alert("Sucesso", "Formulário enviado com sucesso!");
    } catch(error){
        console.error(error)
        console.log(error)
    }
  };
  // Função para reenviar
  const handleReenviarCodigo = async () => {
    try {
        await api.post('/auth/enviar-token', { email: email })
        setIsPopUpVisible(true)

        console.log("Sucesso", "Código reenviado!");
    } catch (e) {
        Alert.alert("Erro", "Não foi possível reenviar.");
    }
  };

  return (
    <>
        <StatusBar barStyle = {theme === 'dark' ? 'light-content' : 'dark-content'}/>
        <SafeAreaView 
        key={theme}
        className = 'flex-1 bg-white dark:bg-black px-6 pt-12'>
            {/* --- HEADER --- */}
            <View className="flex-row items-center justify-between mb-8 mt-4">
            <TouchableOpacity onPress={() => router.back()}>
                <ChevronLeft size = {32}color={theme === 'dark' ? '#f8fafc' : '#dc2626'}/>
            </TouchableOpacity>
            </View>
            {/* Espaço para a Logo TORK ONE */}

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

            {/* --- TÍTULO --- */}
            <Text className="text-tork-red text-3xl font-saira-bold mb-6 px-4">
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