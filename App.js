
import { useState } from 'react';
import {
  StatusBar,
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
} from 'react-native';

const BLUE = '#2878E8';

export default function App() {
  const [screen, setScreen] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const [currentDate, setCurrentDate] = useState(new Date());

  // 임시 로그인
  const handleLogin = () => {
    if (!email || !password) {
      alert('이메일과 비밀번호를 입력해 주세요.');
      return;
    }
    setScreen('home');
  };

  // 임시 회원가입
  const handleSignup = () => {
    if (!name || !email || !password) {
      alert('모든 항목을 입력해 주세요.');
      return;
    }
    alert('회원가입 화면 테스트 완료!');
    setScreen('login');
  };

  // 달력 월 이동
  const changeMonth = (amount) => {
    setCurrentDate(
      new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() + amount,
        1
      )
    );
  };

  // 달력 날짜 생성
  const getCalendarDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const lastDate = new Date(year, month + 1, 0).getDate();

    const days = [];

    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }

    for (let i = 1; i <= lastDate; i++) {
      days.push(i);
    }

    while (days.length % 7 !== 0) {
      days.push(null);
    }

    return days;
  };

  // 로그인 화면
  if (screen === 'login') {
    return (
      <View style={styles.container}>
        <StatusBar style="dark" />

        <View style={styles.authContainer}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoText}>B</Text>
          </View>

          <Text style={styles.appTitle}>budget-man</Text>
          <Text style={styles.subtitle}>
            나의 소비를 기록하는 가장 쉬운 방법
          </Text>

          <View style={styles.form}>
            <Text style={styles.inputLabel}>이메일</Text>
            <TextInput
              style={styles.input}
              placeholder="이메일을 입력해 주세요"
              placeholderTextColor="#A0A8B5"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <Text style={styles.inputLabel}>비밀번호</Text>
            <TextInput
              style={styles.input}
              placeholder="비밀번호를 입력해 주세요"
              placeholderTextColor="#A0A8B5"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            <TouchableOpacity
              style={styles.primaryButton}
              onPress={handleLogin}
            >
              <Text style={styles.primaryButtonText}>로그인</Text>
            </TouchableOpacity>

            <View style={styles.signupRow}>
              <Text style={styles.signupText}>
                아직 계정이 없으신가요?
              </Text>
              <TouchableOpacity onPress={() => setScreen('signup')}>
                <Text style={styles.linkText}> 회원가입</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    );
  }

  // 회원가입 화면
  if (screen === 'signup') {
    return (
      <View style={styles.container}>
        <StatusBar style="dark" />

        <View style={styles.authContainer}>
          <Text style={styles.pageTitle}>회원가입</Text>
          <Text style={styles.subtitle}>
            budget-man과 함께 소비 습관을 관리해 보세요.
          </Text>

          <View style={styles.form}>
            <Text style={styles.inputLabel}>이름</Text>
            <TextInput
              style={styles.input}
              placeholder="이름을 입력해 주세요"
              placeholderTextColor="#A0A8B5"
              value={name}
              onChangeText={setName}
            />

            <Text style={styles.inputLabel}>이메일</Text>
            <TextInput
              style={styles.input}
              placeholder="이메일을 입력해 주세요"
              placeholderTextColor="#A0A8B5"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <Text style={styles.inputLabel}>비밀번호</Text>
            <TextInput
              style={styles.input}
              placeholder="비밀번호를 입력해 주세요"
              placeholderTextColor="#A0A8B5"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            <TouchableOpacity
              style={styles.primaryButton}
              onPress={handleSignup}
            >
              <Text style={styles.primaryButtonText}>회원가입</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.backButton}
              onPress={() => setScreen('login')}
            >
              <Text style={styles.linkText}>로그인으로 돌아가기</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  // 메인 달력 화면
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const calendarDays = getCalendarDays();
  const today = new Date();

  return (
    <View style={styles.homeContainer}>
      <StatusBar style="dark" />

      <View style={styles.header}>
        <View>
          <Text style={styles.homeTitle}>budget-man</Text>
          <Text style={styles.homeSubtitle}>나의 가계부</Text>
        </View>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={() => setScreen('login')}
        >
          <Text style={styles.logoutText}>로그아웃</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.calendarContainer}>
        <View style={styles.monthHeader}>
          <TouchableOpacity onPress={() => changeMonth(-1)}>
            <Text style={styles.arrow}>‹</Text>
          </TouchableOpacity>

          <View style={styles.monthTitleContainer}>
            <Text style={styles.yearText}>{year}년</Text>
            <Text style={styles.monthText}>{month + 1}월</Text>
          </View>

          <TouchableOpacity onPress={() => changeMonth(1)}>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.weekRow}>
          {['일', '월', '화', '수', '목', '금', '토'].map(
            (day, index) => (
              <Text
                key={day}
                style={[
                  styles.weekText,
                  index === 0 && styles.sunday,
                  index === 6 && styles.saturday,
                ]}
              >
                {day}
              </Text>
            )
          )}
        </View>

        <View style={styles.calendarGrid}>
          {calendarDays.map((day, index) => {
            const isToday =
              day !== null &&
              year === today.getFullYear() &&
              month === today.getMonth() &&
              day === today.getDate();

            return (
              <View key={index} style={styles.dayCell}>
                {day !== null && (
                  <View
                    style={[
                      styles.dateCircle,
                      isToday && styles.todayCircle,
                    ]}
                  >
                    <Text
                      style={[
                        styles.dateText,
                        index % 7 === 0 && styles.sunday,
                        index % 7 === 6 && styles.saturday,
                        isToday && styles.todayText,
                      ]}
                    >
                      {day}
                    </Text>
                  </View>
                )}
              </View>
            );
          })}
        </View>
      </View>

      <View style={styles.bottomArea}>
        <Text style={styles.bottomGuide}>
          나만의 가계부를 시작해 보세요.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },

  authContainer: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },

  logoCircle: {
    width: 68,
    height: 68,
    borderRadius: 22,
    backgroundColor: BLUE,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 18,
  },

  logoText: {
    fontSize: 38,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },

  appTitle: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#263449',
    textAlign: 'center',
  },

  pageTitle: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#263449',
    textAlign: 'center',
  },

  subtitle: {
    fontSize: 14,
    color: '#8994A5',
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 42,
  },

  form: {
    width: '100%',
  },

  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#263449',
    marginBottom: 9,
    marginTop: 16,
  },

  input: {
    height: 54,
    borderWidth: 1,
    borderColor: '#E1E7F0',
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 15,
    color: '#263449',
    backgroundColor: '#FFFFFF',
  },

  primaryButton: {
    height: 56,
    backgroundColor: BLUE,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 30,
  },

  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },

  signupRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 26,
  },

  signupText: {
    color: '#8994A5',
    fontSize: 14,
  },

  linkText: {
    color: BLUE,
    fontSize: 14,
    fontWeight: 'bold',
  },

  backButton: {
    alignItems: 'center',
    marginTop: 26,
  },

  homeContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingTop: 55,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingBottom: 20,
  },

  homeTitle: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#263449',
  },

  homeSubtitle: {
    fontSize: 13,
    color: '#8994A5',
    marginTop: 4,
  },

  logoutButton: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 9,
    backgroundColor: '#EAF2FF',
  },

  logoutText: {
    color: BLUE,
    fontSize: 13,
    fontWeight: '600',
  },

  calendarContainer: {
    flex: 1,
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EDF1F7',
    paddingHorizontal: 10,
    paddingTop: 12,
  },

  monthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },

  monthTitleContainer: {
    alignItems: 'center',
  },

  yearText: {
    fontSize: 13,
    color: '#8994A5',
  },

  monthText: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#263449',
    marginTop: 2,
  },

  arrow: {
    fontSize: 36,
    color: BLUE,
    paddingHorizontal: 10,
  },

  weekRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#EDF1F7',
    paddingVertical: 15,
  },

  weekText: {
    width: '14.2857%',
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '600',
    color: '#526174',
  },

  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    flex: 1,
    alignContent: 'flex-start',
  },

  dayCell: {
    width: '14.2857%',
    height: '16.666%',
    minHeight: 43,
    alignItems: 'center',
    paddingTop: 8,
  },

  dateCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
  },

  dateText: {
    fontSize: 14,
    color: '#263449',
  },

  sunday: {
    color: '#E65B68',
  },

  saturday: {
    color: BLUE,
  },

  todayCircle: {
    backgroundColor: BLUE,
  },

  todayText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  bottomArea: {
    height: 95,
    borderTopWidth: 1,
    borderTopColor: '#EDF1F7',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },

  bottomGuide: {
    color: '#A0A8B5',
    fontSize: 13,
  },
});
