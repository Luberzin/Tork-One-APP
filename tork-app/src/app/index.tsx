import { Redirect } from 'expo-router';
import { useAuth } from '@/src/context/authContext';
import { View, ActivityIndicator } from 'react-native';

export default function Index() {
  const { token, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#e70606" />
      </View>
    );
  }

  if (token) {
    return <Redirect href="/(SignIn)/home" />;
  }

  return <Redirect href="/(SignOut)/login" />;
}