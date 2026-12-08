import { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from 'react-native';

import Calendar from '../components/Calendar';
import TransactionDetailModal from './TransactionDetailModal';

const BLUE = '#2878E8';

export default function HomeScreen({ onLogout }) {
  const [refreshKey, setRefreshKey] = useState(0);
  const [selectedDate, setSelectedDate] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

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

      <Calendar
        refreshKey={refreshKey}
        onSelectDate={(date) => {
          setSelectedDate(date);
          setShowDetailModal(true);
        }}
      />

      <TransactionDetailModal
        visible={showDetailModal}
        date={selectedDate}
        onClose={() => setShowDetailModal(false)}
        onTransactionsChanged={() => {
          setRefreshKey((prev) => prev + 1);
        }}
      />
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
});
