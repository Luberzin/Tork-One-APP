import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/context/authContext';
import api from '@/services/axios';

export default function Login() {
  const router = useRouter();
  const { signIn } = useAuth();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Erro', 'Preencha todos os campos');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/auth/login', {
        email: email.trim(),
        password: password.trim()
      });

      console.log('✅ Login bem-sucedido:', response.data);
      
      // Salva os dados no contexto
      await signIn(response.data);
      
      Alert.alert('Sucesso', 'Login realizado!');
      router.replace('/(SignIn)/(Configuracoes)/meu-setup');
    } catch (error: any) {
      console.error('❌ Erro no login:', error?.response?.data);
      Alert.alert('Erro', error?.response?.data?.message || 'Erro ao fazer login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className='flex-1 bg-white dark:bg-tork-bg-gray'>
      <View className="flex-1 justify-center px-8">
        <Text className="text-3xl font-bold text-center mb-8 text-black dark:text-white">
          Login
        </Text>

        <TextInput
          className="border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-3 mb-4 text-black dark:text-white bg-white dark:bg-gray-800"
          placeholder="Email"
          placeholderTextColor="#999"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <TextInput
          className="border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-3 mb-6 text-black dark:text-white bg-white dark:bg-gray-800"
          placeholder="Senha"
          placeholderTextColor="#999"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <TouchableOpacity
          className="bg-red-600 rounded-lg py-3 mb-4"
          onPress={handleLogin}
          disabled={loading}
        >
          <Text className="text-white text-center font-bold text-lg">
            {loading ? 'Entrando...' : 'Entrar'}
          </Text>
        </TouchableOpacity>

        <View className="mt-4 p-3 bg-gray-100 dark:bg-gray-800 rounded-lg">
          <Text className="text-xs text-gray-600 dark:text-gray-400 text-center">
            Teste: teste@teste.com / senha123
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}
