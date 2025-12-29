import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Image, Alert, StatusBar } from 'react-native';
import { useRouter } from 'expo-router';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { ChevronLeft } from 'lucide-react-native';
import InputBar from '@/src/components/InputBar';
import BotaoPadrao from '@/src/components/BotaoPadrao';
import { useAppTheme } from '@/src/hooks/useTemaTom';
import CodigoEnviadoPopUp from '@/src/components/EsqueciSenha/CodigoEnviadoPopUp';
import api from '@/services/axios';
import logoEscuro from '@/assets/images/logo-tela-escura.png';
import logoClaro from '@/assets/images/logo-tela-clara.png';

// Esquema de validação
const ValidationSchema = Yup.object().shape({
  email: Yup.string()
    .email('Digite um email válido')
    .required('Email é obrigatório'),
});

export default function EsqueciMinhaSenha1() {
  const { theme } = useAppTheme();
  const router = useRouter();
  const [PopUpVisible, setPopUpVisible] = useState(false)
  const [data, setData] = useState({email:''})
  // Função chamada ao clicar em Continuar e se os dados estiverem válidos
  const handleContinuar = async (values: { email: string }) => {
    console.log('Dados do formulário:', values)
    try{
        
        setData({email:values.email})
        await api.post('/auth/enviar-token',  values )

        setPopUpVisible(true)
        Alert.alert("Sucesso", "Formulário enviado com sucesso!");
    } catch(error){
        console.error(error)
    }
  };
  return (
    <>
        <StatusBar barStyle = {theme === 'dark' ? 'light-content' : 'dark-content'}/>
        <View 
        key={theme}
        className = 'flex-1 bg-white dark:bg-black px-6 pt-12'>
            {/* --- HEADER --- */}
            <View className="flex-row items-center justify-start mb-8 mt-4">
                <TouchableOpacity onPress={() => router.back()}>
                    <ChevronLeft size = {32} color={theme === 'dark' ? '#f8fafc' : '#dc2626'} />
                </TouchableOpacity>
            </View>
            {/* Espaço para a Logo TORK ONE */}
            <View className="items-center justify-center mb-8 w-full">
                <Image 
                    source={theme === 'dark' ? logoEscuro : logoClaro} 
                    style={{ width: '100%', height: 90, resizeMode: 'contain' }}
                />
            </View>

            {/* --- TÍTULO --- */}
            <Text className="text-tork-red text-3xl font-bold mb-6 px-4">
            Esqueci minha senha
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
                        label="Email"
                        placeholder="Digite seu email"
                        value={values.email}
                        onChangeText={handleChange('email')}
                        onBlur={handleBlur('email')}
                        error={errors.email}
                        touched={touched.email}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        />
                </View>

                {/* Botão Continuar */}
                <View className='flex-1 justify-end mb-14'>
                    <BotaoPadrao
                        onPress={() => handleSubmit()}
                        className="bg-black dark:bg-tork-dark-gray rounded-2xl py-4 items-center shadow-lg w-full"
                        >
                        Continuar
                    </BotaoPadrao>
                </View>

                </View>
            )}
            </Formik>
        </View>
        {PopUpVisible && (
            <CodigoEnviadoPopUp
                onClose={() => setPopUpVisible(false)}
                email={data.email}
            />
        )}
    </>
  );
}