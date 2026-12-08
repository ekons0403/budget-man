
import { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from 'react-native';

import Calendar from '../components/Calendar';
import AddTransactionScreen from './AddTransactionScreen';

const BLUE = '#2878E8';

export default function HomeScreen({ onLogout }) {
  const [showAddScreen, setShowAddScreen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  // 거래 등록 화면
  if (showAddScreen) {
    return (
      <AddTransactionScreen
        onClose={() => setShowAddScreen(false)}
        onSaved={() => {
          setShowAddScreen(false);
          setRefreshKey((prev) => prev + 1);
        }}
      />
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <View>
          <Text style={styles.title}>budget-man</Text>
          <Text style={styles.subtitle}>나의 가계부</Text>
        </View>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={onLogout}
        >
          <Text style={styles.logoutText}>로그아웃</Text>
        </TouchableOpacity>
      </View>

      <Calendar refreshKey={refreshKey} />

      <View style={styles.bottomArea}>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setShowAddScreen(true)}
        >
          <Text style={styles.addButtonText}>
            + 수입 · 지출 등록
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
    paddingTop: 55,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingBottom: 20,
  },
  title: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#263449',
  },
  subtitle: {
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
  bottomArea: {
    height: 95,
    borderTopWidth: 1,
    borderTopColor: '#EDF1F7',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 22,
  },
  addButton: {
    width: '100%',
    height: 52,
    backgroundColor: BLUE,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
});
