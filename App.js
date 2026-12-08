import { useEffect, useState } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from 'react-native';

import { supabase } from './supabase';

import LoginScreen from './src/screens/LoginScreen';
import SignupScreen from './src/screens/SignupScreen';
import HomeScreen from './src/screens/HomeScreen';

const BLUE = '#2878E8';

export default function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authScreen, setAuthScreen] = useState('login');

  useEffect(() => {
    // 인증 상태 변경 감지
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    // 기존 로그인 상태 확인
    const checkSession = async () => {
      const { data, error } = await supabase.auth.getSession();

      if (error) {
        console.error('로그인 상태 확인 실패:', error.message);
      } else {
        setSession(data.session);
      }

      setLoading(false);
    };

    checkSession();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // 로그아웃
  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      Alert.alert('로그아웃 실패', error.message);
      return;
    }

    setSession(null);
    setAuthScreen('login');
  };

  // 로그인 상태 확인 중
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={BLUE} />
        <Text style={styles.loadingText}>불러오는 중...</Text>
      </View>
    );
  }

  // 로그인된 사용자
  if (session) {
    return <HomeScreen onLogout={handleLogout} />;
  }

  // 로그인 화면
  if (authScreen === 'login') {
    return (
      <LoginScreen
        onGoSignup={() => setAuthScreen('signup')}
        onLoginSuccess={() => {
          setAuthScreen('login');
        }}
      />
    );
  }

  // 회원가입 화면
  return (
    <SignupScreen
      onGoLogin={() => setAuthScreen('login')}
    />
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  loadingText: {
    marginTop: 12,
    color: '#8994A5',
    fontSize: 14,
  },
});
