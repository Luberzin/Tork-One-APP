import React from 'react';
import { View, Text, TouchableOpacity, StatusBar, Alert, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { Formik } from 'formik';
import * as Yup from 'yup';
import InputBar from '@/src/components/InputBar';
import BotaoPadrao from '@/src/components/BotaoPadrao';
import { useAppTheme } from '@/src/hooks/useTemaTom';
import api from '@/services/axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import logoEscuro from '@/assets/images/logo-tela-escura.png';
import logoClaro from '@/assets/images/logo-tela-clara.png';
import facebook from '@/assets/images/facebook.png';
import insta from '@/assets/images/instagram.png';
import tiktok from '@/assets/images/tiktok.png';

// Esquema de validação para Login
const LoginSchema = Yup.object().shape({
  email: Yup.string()
    .email('Digite um email válido')
    .required('Email é obrigatório'),
  senha: Yup.string()
    .required('Senha é obrigatória'),
});

export default function Login() {
  const router = useRouter();
  const { theme } = useAppTheme();

  const handleLogin = async (values: { email: string; senha: string }) => {
    try {
      // O Axios joga erro automaticamente se o status não for 2xx, então usamos try/catch
      const response = await api.post('/auth/login', {
        email: values.email,
        password: values.senha, // ⚠️ Mapeando 'senha' (form) para 'password' (backend)
      });

      // Se chegou aqui, deu sucesso (200 ou 201)
      const { access_token, payload } = response.data;

      // 1. Salva o token no celular
      await AsyncStorage.setItem('userToken', access_token);
      
      // 3. Navega para a área logada
      // Substitua '/(tabs)/home' pela rota principal do seu app
      console.log('Logado!')
      router.replace('/'); 

    } catch (error: any) {
      console.log(error);
      
      if (error.response) {
        // O servidor respondeu, mas com erro (ex: 401 Unauthorized)
        const status = error.response.status;
        const mensagem = error.response.data.message;

        if (status === 401) {
          Alert.alert('Login Falhou', 'Email ou senha incorretos.');
        } else {
          Alert.alert('Erro', mensagem || 'Ocorreu um erro no servidor.');
        }
      } else if (error.request) {
        // A requisição foi feita mas não houve resposta (Erro de conexão/IP errado)
        Alert.alert('Erro de Conexão', 'Não foi possível conectar ao servidor. Verifique o IP no axios.tsx.');
      } else {
        Alert.alert('Erro', 'Ocorreu um erro inesperado.');
      }
    }
  };

  return (
    <>
        <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'}/>
        <View 
        key={theme}
        className='flex-1 bg-white dark:bg-black justify-between px-6 pt-12'>
            <View>
            <View className='h-[10%]'/>
                {/*  HEADER   */}
                <View className="items-center justify-center mb-8 w-full">
                  <Image 
                      source={theme === 'dark' ? logoEscuro : logoClaro} 
                      style={{ width: '100%', height: 90, resizeMode: 'contain' }}
                  />
                </View>

                {/* --- TÍTULO --- */}
                <Text className="text-red-600 text-3xl font-bold mb-6 ml-6">
                Login
                </Text>

                {/* --- FORMULÁRIO --- */}
                <Formik
                    initialValues={{ email: '', senha: '' }}
                    validationSchema={LoginSchema}
                    onSubmit={handleLogin}
                >
                {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
                    <View className='mx-6'>
                    
                    {/* Campo Email */}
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

                    {/* Campo Senha */}
                    <View className="mt-4">
                        <InputBar
                            label="Senha"
                            placeholder="Digite sua senha"
                            value={values.senha}
                            onChangeText={handleChange('senha')}
                            onBlur={handleBlur('senha')}
                            error={errors.senha}
                            touched={touched.senha}
                            secureTextEntry 
                            autoCapitalize="none"
                        />
                        {/* Link Esqueci a senha */}
                        <TouchableOpacity className="self-end" onPress={() => router.push('/(SignOut)/(EsqueciSenha)/esqueciSenha1')}>
                            <Text className="text-red-600 font-medium">Esqueci a senha</Text>
                        </TouchableOpacity>
                    </View>

                    {/* --- BOTÕES DE AÇÃO --- */}
                    <View className="mt-10 gap-y-4">
                        
                        {/* Botão ENTRAR (Estilo Outline Vermelho) */}
                        <BotaoPadrao
                            onPress={() => handleSubmit()}
                            className="bg-white dark:bg-black border-2 border-red-600 rounded-2xl py-2 items-center"
                        >
                            <Text className="text-red-600 font-black text-lg">ENTRAR</Text>
                        </BotaoPadrao>

                        {/* Botão CRIAR CONTA (Estilo Preto Sólido) */}
                        <BotaoPadrao
                            onPress={() => router.push('/(SignOut)/cadastro1')} // Ajuste a rota conforme seu arquivo
                            className="bg-black dark:bg-tork-md-gray rounded-2xl py-2 items-center shadow-lg"
                        >
                             <Text className="text-white font-bold text-lg">Criar conta</Text>
                        </BotaoPadrao>
                    </View>
                    </View>
                )}
                </Formik>
            </View>

            {/* --- FOOTER REDES SOCIAIS --- */}
            <View className="mx-6 mb-10">
                <View className="flex-row items-center justify-center mb-6">
                    <View className="h-[1px] flex-1 bg-red-600/50" />
                    <Text className="mx-4 text-tork-red text-xs">Nossas Redes Sociais também</Text>
                    <View className="h-[1px] flex-1 bg-red-600/50" />
                </View>

                {/* Ícones das Redes (Usei lucide como placeholder, substitua por <Image/> se tiver os assets originais) */}
                <View className="flex-row justify-around ">
                    <TouchableOpacity className="flex justify-center items-center rounded-full " >
                      <Image
                          source={facebook}
                          style={{resizeMode:"contain",width:40, height:40}}
                        /> 
                    </TouchableOpacity>
                    
                    <TouchableOpacity className="flex justify-center items-center rounded-full ">
                      <Image
                          source={insta}
                          style={{resizeMode:"contain", width:40, height:40}}
                        /> 
                    </TouchableOpacity>

                   <TouchableOpacity className="flex justify-center items-center rounded-full ">
                      <Image
                          source={tiktok}
                          style={{resizeMode:"contain", width:40, height:40}}
                        /> 
                    </TouchableOpacity>
                </View>
            </View>

        </View>
    </>
  );
}