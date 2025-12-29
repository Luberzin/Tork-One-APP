import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert, StatusBar, Image } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { ChevronLeft} from 'lucide-react-native';
import InputBar from '@/src/components/InputBar';
import BotaoPadrao from '@/src/components/BotaoPadrao';
import { useAppTheme } from '@/src/hooks/useTemaTom';
import SenhaAlteradaPopUp from '@/src/components/EsqueciSenha/SenhaAlteradaPopUp';
import api from '@/services/axios';
import * as Linking from 'expo-linking'
import logoEscuro from '@/assets/images/logo-tela-escura.png';
import logoClaro from '@/assets/images/logo-tela-clara.png';

// Esquema de validação
const ValidationSchema = Yup.object().shape({
  senha: Yup.string()
    .min(6, 'A senha deve ter pelo menos 6 caracteres') 
    .required('Senha é obrigatória'),
  confirmarSenha: Yup.string()
    .oneOf([Yup.ref('senha')], 'As senhas não conferem entre si') 
    .required('Confirmação é obrigatória'),
});

export default function EsqueciMinhaSenha3() {
  const { theme } = useAppTheme();
  const router = useRouter();
  const params = useLocalSearchParams();
  const { token } = params 
  const [PopUpVisible, setPopUpVisible] = useState(false)
  const url = Linking.createURL('cadastro2')
  console.log('URL:', url)

  // Função chamada ao clicar em Continuar e se os dados estiverem válidos
  const handleContinuar = async (values: { senha: string, confirmarSenha: string }) => {
    console.log('Dados do formulário:', values)
    try{

        await api.patch(`/auth/recuperar-senha/${token}`, values)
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
            <View className="flex-row items-center justify-between mb-8 mt-4">
            <TouchableOpacity onPress={() => router.back()}>
                <ChevronLeft size = {32} color={theme === 'dark' ? '#f8fafc' : '#dc2626'}/>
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
            <Text className="text-red-600 text-3xl font-bold mb-6 px-4">
            Esqueci minha senha
            </Text>

            {/* --- FORMULÁRIO (FORMIK) --- */}
            <Formik
            initialValues={{ senha:'', confirmarSenha:'' }}
            validationSchema={ValidationSchema}
            onSubmit={handleContinuar}
            >
            {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
                <View className = 'flex-1 px-4'>

                <View className='mb-4'>
                    <InputBar
                        label="Senha nova"
                        placeholder="Digite sua senha nova"
                        value={values.senha}
                        onChangeText={handleChange('senha')}
                        onBlur={handleBlur('senha')} // Corrigido de 'nome' para 'senha'
                        error={errors.senha}
                        touched={touched.senha}
                        secureTextEntry // Esconde a senha
                        autoCapitalize="none"
                        />
                </View>

                <View className='mb-4'>
                    <InputBar
                        label="Confirme sua nova senha"
                        placeholder="Digite sua senha novamente"
                        value={values.confirmarSenha}
                        onChangeText={handleChange('confirmarSenha')}
                        onBlur={handleBlur('confirmarSenha')} // Corrigido de 'email' para 'confirmarSenha'
                        error={errors.confirmarSenha}
                        touched={touched.confirmarSenha}
                        secureTextEntry // Esconde a senha
                        autoCapitalize="none"
                        />
                </View>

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
            <SenhaAlteradaPopUp
                onClose={() => setPopUpVisible(false)}
            />
        )}
    </>
  );
}