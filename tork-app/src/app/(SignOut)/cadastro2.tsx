import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Alert, StatusBar, Image } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router'; // <--- IMPORTANTE: Importar useLocalSearchParams
import { Formik } from 'formik';
import * as Yup from 'yup';
import { ChevronLeft } from 'lucide-react-native';
import InputBar from '@/src/components/InputBar';
import BotaoPadrao from '@/src/components/BotaoPadrao';
import { useAppTheme } from '@/src/hooks/useTemaTom';
import SenhaSucessoPopUp from '@/src/components/Cadastro/SenhaSucessoPopUp';
import api from '@/services/axios';
import logoEscuro from '@/assets/images/logo-tela-escura.png';
import logoClaro from '@/assets/images/logo-tela-clara.png';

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
  const { token } = useLocalSearchParams<{token:string}>();;
  const [PopUp, setPopUp] = useState(false);
  const { theme } = useAppTheme();


  useEffect(() => {
    if (!token){
        Alert.alert("Erro", "Token de verificação inválido ou ausente");
        router.push('/(SignOut)/login')
    }
  }, [token]);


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
        setPopUp(true);
    } catch (error: any) {
        console.error("Erro ao completar cadastro:", error);
        const msg = error.response?.data?.message || "Erro ao salvar senha.";
        Alert.alert("Erro", msg);
    }
  };

  return (
    <>
        <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'}/>
        <View 
        key={theme}
        className='flex-1 bg-white dark:bg-tork-bg-gray px-6 pt-12'>
            {/* --- HEADER --- */}
            <View className="flex-row items-center justify-between mb-8 mt-4">
                <TouchableOpacity onPress={() => router.back()}>
                    <ChevronLeft size={32} className='text-tork-red dark:text-white'/>
                </TouchableOpacity>
            </View>
            
            <View className="items-center justify-center mb-8 w-full">
                <Image 
                    source={theme === 'dark' ? logoEscuro : logoClaro} 
                    style={{ width: '100%', height: 90, resizeMode: 'contain' }}
                />
            </View>

            <Text className="text-red-600 text-3xl font-bold mb-2 ml-2">
            Cadastro
            </Text>
            

            {/* --- FORMULÁRIO (FORMIK) --- */}
            <Formik
            initialValues={{ senha: '', confirmarSenha: '' }}
            validationSchema={ValidationSchema}
            onSubmit={handleSignUp}
            >
            {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
                <View className='flex-1 px-4'>
                    <View className='mb-4'>
                        <InputBar
                            label="Senha"
                            placeholder="Crie sua senha"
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
                            label="Confirme sua Senha"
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
        {PopUp && <SenhaSucessoPopUp onClose={() => setPopUp(false)}/>}
    </>
  );
}