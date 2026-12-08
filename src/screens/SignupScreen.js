
import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';

import { supabase } from '../../supabase';

const BLUE = '#2878E8';

export default function SignupScreen({ onGoLogin }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSignupComplete, setIsSignupComplete] = useState(false);

  const handleSignup = async () => {
    if (!name.trim() || !email.trim() || !password) {
      Alert.alert('입력 오류', '모든 항목을 입력해 주세요.');
      return;
    }

    if (password.length < 6) {
      Alert.alert('입력 오류', '비밀번호는 6자 이상이어야 합니다.');
      return;
    }

    setLoading(true);

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          name: name.trim(),
        },
      },
    });

    setLoading(false);

    if (error) {
      Alert.alert('회원가입 실패', error.message);
      return;
    }

    // 이메일 인증이 필요한 경우
    if (!data.session) {
      setIsSignupComplete(true);
      return;
    }

    // 이메일 인증 없이 바로 가입된 경우
    Alert.alert('회원가입 완료', '회원가입이 완료되었습니다.');
    onGoLogin();
  };

  // 회원가입 완료 화면
  if (isSignupComplete) {
    return (
      <View style={styles.container}>
        <View style={styles.card}>
          <View style={styles.mailIcon}>
            <Text style={styles.mailIconText}>✉</Text>
          </View>

          <Text style={styles.completeTitle}>
            이메일 인증이 필요합니다
          </Text>

          <Text style={styles.completeDescription}>
            회원가입이 완료되었습니다.
            {'\n'}
            아래 이메일로 인증 링크를 보냈습니다.
          </Text>

          <View style={styles.emailBox}>
            <Text style={styles.emailText}>
              {email.trim()}
            </Text>
          </View>

          <Text style={styles.guideText}>
            이메일을 확인하고 인증을 완료한 후
            {'\n'}
            로그인해 주세요.
          </Text>

          <TouchableOpacity
            style={styles.button}
            onPress={onGoLogin}
          >
            <Text style={styles.buttonText}>
              로그인 화면으로 돌아가기
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // 회원가입 입력 화면
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.logo}>B</Text>

        <Text style={styles.title}>회원가입</Text>
        <Text style={styles.subtitle}>
          budget-man과 함께 시작해 보세요.
        </Text>

        <TextInput
          style={styles.input}
          placeholder="이름"
          value={name}
          onChangeText={setName}
        />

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
          placeholder="비밀번호 (6자 이상)"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <TouchableOpacity
          style={[
            styles.button,
            loading && styles.disabledButton,
          ]}
          onPress={handleSignup}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>회원가입</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.backButton}
          onPress={onGoLogin}
        >
          <Text style={styles.backText}>
            이미 계정이 있으신가요? 로그인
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
    width: 64,
    height: 64,
    lineHeight: 64,
    borderRadius: 18,
    backgroundColor: BLUE,
    color: '#FFFFFF',
    fontSize: 36,
    fontWeight: 'bold',
    textAlign: 'center',
    overflow: 'hidden',
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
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
    height: 52,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 15,
    marginBottom: 14,
    backgroundColor: '#FFFFFF',
  },
  button: {
    width: '100%',
    height: 52,
    backgroundColor: BLUE,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  backButton: {
    marginTop: 24,
  },
  backText: {
    color: BLUE,
    fontSize: 14,
  },
  mailIcon: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#EAF2FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  mailIconText: {
    fontSize: 36,
    color: BLUE,
  },
  completeTitle: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#263449',
    textAlign: 'center',
  },
  completeDescription: {
    fontSize: 14,
    color: '#8994A5',
    textAlign: 'center',
    lineHeight: 23,
    marginTop: 16,
  },
  emailBox: {
    width: '100%',
    backgroundColor: '#EAF2FF',
    borderRadius: 12,
    padding: 16,
    marginTop: 24,
    alignItems: 'center',
  },
  emailText: {
    color: BLUE,
    fontSize: 15,
    fontWeight: '600',
  },
  guideText: {
    color: '#526174',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 23,
    marginTop: 20,
  },
});
