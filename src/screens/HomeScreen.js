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
import AssetsScreen from './AssetsScreen';

const BLUE = '#2878E8';

const TABS = [
  { id: 'calendar', icon: '▦', label: '달력' },
  { id: 'statistics', icon: '◔', label: '월별 통계' },
  { id: 'assets', icon: '₩', label: '나의 자산' },
  { id: 'settings', icon: '⚙', label: '환경설정' },
];

export default function HomeScreen({ onLogout }) {
  const [refreshKey, setRefreshKey] = useState(0);
  const [selectedDate, setSelectedDate] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedTab, setSelectedTab] = useState('calendar');

  const getSubtitle = () => {
    if (selectedTab === 'calendar') return '나의 가계부';
    if (selectedTab === 'statistics') return '월별 통계';
    if (selectedTab === 'assets') return '나의 자산';
    return '앱 환경설정';
  };

  const renderContent = () => {
    if (selectedTab === 'calendar') {
      return (
        <Calendar
          refreshKey={refreshKey}
          onSelectDate={(date) => {
            setSelectedDate(date);
            setShowDetailModal(true);
          }}
        />
      );
    }

    if (selectedTab === 'statistics') {
      return (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>◔</Text>
          <Text style={styles.emptyTitle}>월별 통계</Text>
          <Text style={styles.emptyDescription}>
            이번 달 지출 항목별 비중과 통계를 확인할 수 있습니다.
          </Text>
          <Text style={styles.comingSoon}>통계 화면 준비 중입니다.</Text>
        </View>
      );
    }

    if (selectedTab === 'assets') {
      return <AssetsScreen />;
    }

    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyIcon}>⚙</Text>
        <Text style={styles.emptyTitle}>환경설정</Text>
        <Text style={styles.emptyDescription}>
          계정 및 앱 설정을 관리할 수 있는 화면입니다.
        </Text>
        <Text style={styles.comingSoon}>준비 중입니다.</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* 상단 헤더 */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>budget-man</Text>
          <Text style={styles.subtitle}>{getSubtitle()}</Text>
        </View>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={onLogout}
        >
          <Text style={styles.logoutText}>로그아웃</Text>
        </TouchableOpacity>
      </View>

      {/* 화면 내용 */}
      <View style={styles.content}>
        {renderContent()}
      </View>

      {/* 하단 메뉴 */}
      <View style={styles.tabBar}>
        {TABS.map((tab) => {
          const isActive = selectedTab === tab.id;

          return (
            <TouchableOpacity
              key={tab.id}
              style={styles.tabButton}
              onPress={() => {
                setSelectedTab(tab.id);
                setShowDetailModal(false);
              }}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.tabIcon,
                  isActive && styles.activeTabText,
                ]}
              >
                {tab.icon}
              </Text>

              <Text
                style={[
                  styles.tabLabel,
                  isActive && styles.activeTabText,
                ]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* 날짜별 거래 내역 팝업 */}
      <TransactionDetailModal
        visible={showDetailModal && selectedTab === 'calendar'}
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
  content: {
    flex: 1,
  },
  tabBar: {
    height: 68,
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E9EDF3',
    paddingBottom: 5,
  },
  tabButton: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
  },
  tabIcon: {
    fontSize: 23,
    color: '#8994A5',
  },
  tabLabel: {
    fontSize: 11,
    color: '#8994A5',
    fontWeight: '500',
  },
  activeTabText: {
    color: BLUE,
    fontWeight: 'bold',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 25,
  },
  emptyIcon: {
    fontSize: 48,
    color: BLUE,
    marginBottom: 15,
  },
  emptyTitle: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#263449',
    marginBottom: 10,
  },
  emptyDescription: {
    fontSize: 14,
    color: '#8994A5',
    textAlign: 'center',
  },
  comingSoon: {
    fontSize: 13,
    color: BLUE,
    marginTop: 15,
    fontWeight: '600',
  },
});