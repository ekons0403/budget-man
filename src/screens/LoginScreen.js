
import { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../../supabase';

const BLUE = '#2878E8';
const SAVED_EMAIL_KEY = 'budget-man-saved-email';

export default function LoginScreen({ onGoSignup, onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [saveEmail, setSaveEmail] = useState(false);
  const [loading, setLoading] = useState(false);

  // 저장된 이메일 불러오기
  useEffect(() => {
    const loadSavedEmail = async () => {
      try {
        const savedEmail = await AsyncStorage.getItem(SAVED_EMAIL_KEY);

        if (savedEmail) {
          setEmail(savedEmail);
          setSaveEmail(true);
        }
      } catch (error) {
        console.error('저장된 이메일 불러오기 실패:', error);
      }
    };

    loadSavedEmail();
  }, []);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert('입력 오류', '이메일과 비밀번호를 입력해 주세요.');
      return;
    }

    setLoading(true);

    try {
      // 아이디 저장 처리
      if (saveEmail) {
        await AsyncStorage.setItem(
          SAVED_EMAIL_KEY,
          email.trim()
        );
      } else {
        await AsyncStorage.removeItem(SAVED_EMAIL_KEY);
      }

      // Supabase 로그인
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        Alert.alert('로그인 실패', error.message);
        return;
      }

      onLoginSuccess();
    } catch (error) {
      Alert.alert('로그인 오류', error.message);
    } finally {
      setLoading(false);
    }
  };

  // 아이디 저장 체크 변경
  const handleSaveEmailChange = async () => {
    const nextValue = !saveEmail;
    setSaveEmail(nextValue);

    if (!nextValue) {
      try {
        await AsyncStorage.removeItem(SAVED_EMAIL_KEY);
      } catch (error) {
        console.error('저장된 이메일 삭제 실패:', error);
      }
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.logo}>B</Text>

        <Text style={styles.title}>budget-man</Text>
        <Text style={styles.subtitle}>
          나만의 스마트한 가계부
        </Text>

        <TextInput
          style={styles.input}
          placeholder="이메일"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <TextInput
          style={styles.input}
          placeholder="비밀번호"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <TouchableOpacity
          style={styles.saveEmailRow}
          onPress={handleSaveEmailChange}
          activeOpacity={0.7}
        >
          <View style={[
            styles.checkbox,
            saveEmail && styles.checkboxChecked,
          ]}>
            {saveEmail && (
              <Text style={styles.checkmark}>✓</Text>
            )}
          </View>

          <Text style={styles.saveEmailText}>
            아이디 저장
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.button,
            loading && styles.disabledButton,
          ]}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>로그인</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.signupButton}
          onPress={onGoSignup}
        >
          <Text style={styles.signupText}>
            아직 계정이 없으신가요? 회원가입
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    alignItems: 'center',
  },
  logo: {
    width: 70,
    height: 70,
    lineHeight: 70,
    borderRadius: 20,
    backgroundColor: BLUE,
    color: '#FFFFFF',
    fontSize: 40,
    fontWeight: 'bold',
    textAlign: 'center',
    overflow: 'hidden',
    marginBottom: 24,
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#263449',
  },
  subtitle: {
    fontSize: 14,
    color: '#8994A5',
    marginTop: 8,
    marginBottom: 32,
  },
  input: {
    width: '100%',
    height: 54,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 15,
    marginBottom: 14,
    backgroundColor: '#FFFFFF',
  },
  saveEmailRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
    marginBottom: 12,
  },
  checkbox: {
    width: 19,
    height: 19,
    borderWidth: 1.5,
    borderColor: '#C7D0DD',
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 9,
  },
  checkboxChecked: {
    backgroundColor: BLUE,
    borderColor: BLUE,
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
  },
  saveEmailText: {
    color: '#526174',
    fontSize: 13,
  },
  button: {
    width: '100%',
    height: 54,
    backgroundColor: BLUE,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  signupButton: {
    marginTop: 24,
  },
  signupText: {
    color: BLUE,
    fontSize: 14,
  },
});
