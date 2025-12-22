import React from 'react';
import { View, Text, TouchableOpacity, StatusBar } from 'react-native';
import { useRouter } from 'expo-router';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { Facebook, Instagram, Video } from 'lucide-react-native'; // Importando ícones ou use suas Imagens
import InputBar from '@/src/components/InputBar';
import BotaoPadrao from '@/src/components/BotaoPadrao';
import { useAppTheme } from '@/src/hooks/useTemaTom';
import { FontAwesome5 } from '@expo/vector-icons';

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

  const handleLogin = (values: { email: string; senha: string }) => {
    console.log('Login com:', values);
  };

  return (
    <>
        <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'}/>
        <View 
        key={theme}
        className='flex-1 bg-white dark:bg-tork-bg-gray justify-between py-6'>
            
            <View>
                {/*  HEADER   */}
                <View className="items-center justify-center mt-12 mb-8"> 
                    <Text className="text-5xl font-black text-black dark:text-white italic tracking-tighter">
                    TORK<Text className="text-red-600">ONE</Text>
                    </Text>
                    <View className="h-1.5 w-32 bg-red-600 mt-1" />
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
                        <TouchableOpacity className="self-end">
                            <Text className="text-red-600 font-medium">Esqueci a senha</Text>
                        </TouchableOpacity>
                    </View>

                    {/* --- BOTÕES DE AÇÃO --- */}
                    <View className="mt-20 gap-y-4">
                        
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
            <View className="mx-6 mb-4">
                <View className="flex-row items-center justify-center mb-6">
                    <View className="h-[1px] flex-1 bg-red-600/50" />
                    <Text className="mx-4 text-red-600 text-xs">Nossas Redes Sociais também</Text>
                    <View className="h-[1px] flex-1 bg-red-600/50" />
                </View>

                {/* Ícones das Redes (Usei lucide como placeholder, substitua por <Image/> se tiver os assets originais) */}
                <View className="flex-row justify-center gap-x-6">
                    <TouchableOpacity className="bg-blue-600 p-2 rounded-full">
                        <Facebook color="white" size={24} />
                    </TouchableOpacity>
                    
                    <TouchableOpacity className="bg-pink-600 p-2 rounded-full">
                        <Instagram color="white" size={24} />
                    </TouchableOpacity>

                    <TouchableOpacity className="bg-black p-2 rounded-full">
                        <FontAwesome5  name='tiktok' color="white" size={24} /> 
                    </TouchableOpacity>
                </View>
            </View>

        </View>
    </>
  );
}