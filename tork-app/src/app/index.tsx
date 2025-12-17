import React, { useState } from 'react';
import { View, Text, Button, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage'; // Importe o AsyncStorage aqui também para testar
import { useAppTheme } from '../hooks/useTemaTom';

export default function TestScreen() {
  const { setTheme, theme } = useAppTheme();
  const [lastSaved, setLastSaved] = useState<string | null>('...');

  // Função para ler o banco de dados manualmente
  const verificarMemoria = async () => {
    try {
      const valorSalvo = await AsyncStorage.getItem("user_theme_preference");
      setLastSaved(valorSalvo);
      Alert.alert("Memória do Celular", `Valor gravado: ${valorSalvo}`);
    } catch (e) {
      Alert.alert("Erro", "Não foi possível ler o storage");
    }
  };

  // Função para limpar a memória (Reset)
  const limparMemoria = async () => {
    await AsyncStorage.removeItem("user_theme_preference");
    verificarMemoria();
  };

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme === 'dark' ? '#111' : '#FFF' }}>
      
      <Text style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 20, color: theme === 'dark' ? '#FFF' : '#000' }}>
        Tema Atual: {theme?.toUpperCase()}
      </Text>

      <Text style={{ marginBottom: 5, color: theme === 'dark' ? '#CCC' : '#666' }}>
        O que está salvo no AsyncStorage:
      </Text>
      <Text style={{ fontSize: 18, fontWeight: 'bold', color: 'purple', marginBottom: 30 }}>
        {lastSaved === null ? 'NULO (Padrão do Sistema)' : `"${lastSaved}"`}
      </Text>

      <View style={{ gap: 10, width: 200 }}>
        <Button 
          title="Mudar para LIGHT (Salvar)" 
          onPress={() => setTheme('light')} 
        />
        
        <Button 
          title="Mudar para DARK (Salvar)" 
          color="orange"
          onPress={() => setTheme('dark')} 
        />

        <View style={{ height: 20 }} />

        <Button 
          title="🔍 Espiar Memória" 
          color="#6200ea"
          onPress={verificarMemoria} 
        />

        <Button 
          title="🗑️ Limpar Memória" 
          color="red"
          onPress={limparMemoria} 
        />
      </View>
    </View>
  );
}