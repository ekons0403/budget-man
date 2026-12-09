import { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Modal,
  Alert,
} from 'react-native';

import { getTransactionsByMonth } from '../services/transactionService';
import { getAssets } from '../services/assetService';
import AddAssetScreen from './AddAssetScreen';

const BLUE = '#2878E8';

const ASSET_TYPE_LABELS = {
  cash: '현금',
  bank: '입출금 통장',
  savings: '적금',
  deposit: '예금',
  stock: '주식 / ETF',
  pension: '연금',
  real_estate: '부동산',
  other: '기타 자산',
};

export default function AssetsScreen() {
  const [currentDate, setCurrentDate] = useState(new Date());

  const [income, setIncome] = useState(0);
  const [expense, setExpense] = useState(0);

  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  useEffect(() => {
    loadTransactions();
  }, [currentDate]);

  useEffect(() => {
    loadAssets();
  }, []);

  // 월별 거래 내역 조회
  const loadTransactions = async () => {
    try {
      const transactions = await getTransactionsByMonth(year, month);

      const totalIncome = transactions
        .filter((item) => item.type === 'income')
        .reduce((sum, item) => sum + Number(item.amount), 0);

      const totalExpense = transactions
        .filter((item) => item.type === 'expense')
        .reduce((sum, item) => sum + Number(item.amount), 0);

      setIncome(totalIncome);
      setExpense(totalExpense);
    } catch (error) {
      console.error('거래 내역 조회 실패:', error.message);
    }
  };

  // 전체 자산 조회
  const loadAssets = async () => {
    try {
      setLoading(true);

      const data = await getAssets();
      setAssets(data);
    } catch (error) {
      console.error('자산 조회 실패:', error.message);
      Alert.alert('조회 실패', error.message);
    } finally {
      setLoading(false);
    }
  };

  const changeMonth = (amount) => {
    setCurrentDate(new Date(year, month + amount, 1));
  };

  // 전체 자산 합계
  const totalAssets = assets.reduce(
    (sum, item) => sum + Number(item.amount),
    0
  );

  const balance = income - expense;

  const formatMoney = (amount) =>
    `${Number(amount).toLocaleString('ko-KR')}원`;

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* 전체 자산 */}
        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>나의 전체 자산</Text>
          <Text style={styles.totalAmount}>
            {formatMoney(totalAssets)}
          </Text>
          <Text style={styles.totalDescription}>
            등록한 모든 자산의 합계입니다.
          </Text>
        </View>

        {/* 자산 목록 */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>내 자산</Text>
            <Text style={styles.sectionDescription}>
              총 {assets.length}개의 자산
            </Text>
          </View>

          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setShowAddModal(true)}
          >
            <Text style={styles.addButtonText}>+ 자산 추가</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator
            size="large"
            color={BLUE}
            style={styles.loader}
          />
        ) : assets.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>₩</Text>
            <Text style={styles.emptyTitle}>
              등록된 자산이 없습니다.
            </Text>
            <Text style={styles.emptyDescription}>
              적금, 예금, 주식 등 보유한 자산을 추가해 보세요.
            </Text>
          </View>
        ) : (
          <View style={styles.assetList}>
            {assets.map((item) => (
              <View key={item.id} style={styles.assetCard}>
                <View style={styles.assetTop}>
                  <View style={styles.assetIcon}>
                    <Text style={styles.assetIconText}>
                      {item.type === 'savings' ? '🐷' :
                       item.type === 'deposit' ? '🏦' :
                       item.type === 'stock' ? '📈' :
                       item.type === 'pension' ? '🛡' :
                       item.type === 'cash' ? '💵' : '💰'}
                    </Text>
                  </View>

                  <View style={styles.assetInfo}>
                    <Text style={styles.assetName}>
                      {item.name}
                    </Text>
                    <Text style={styles.assetCategory}>
                      {ASSET_TYPE_LABELS[item.type] || '기타 자산'}
                      {item.institution
                        ? ` · ${item.institution}`
                        : ''}
                    </Text>
                  </View>
                </View>

                <Text style={styles.assetAmount}>
                  {formatMoney(item.amount)}
                </Text>

                {!!item.memo && (
                  <Text style={styles.assetMemo}>
                    {item.memo}
                  </Text>
                )}
              </View>
            ))}
          </View>
        )}

        {/* 월별 수입 및 지출 */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>월별 수입·지출</Text>
        </View>

        <View style={styles.monthSelector}>
          <TouchableOpacity onPress={() => changeMonth(-1)}>
            <Text style={styles.arrow}>‹</Text>
          </TouchableOpacity>

          <Text style={styles.monthText}>
            {year}년 {month + 1}월
          </Text>

          <TouchableOpacity onPress={() => changeMonth(1)}>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.balanceCard}>
          <Text style={styles.cardLabel}>이번 달 수입 - 지출</Text>
          <Text style={styles.balanceAmount}>
            {formatMoney(balance)}
          </Text>
        </View>

        <View style={styles.summaryContainer}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>총 수입</Text>
            <Text style={styles.incomeAmount}>
              + {formatMoney(income)}
            </Text>
          </View>

          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>총 지출</Text>
            <Text style={styles.expenseAmount}>
              - {formatMoney(expense)}
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* 자산 추가 팝업 */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => setShowAddModal(false)}
      >
        <AddAssetScreen
          onClose={() => setShowAddModal(false)}
          onSaved={() => {
            loadAssets();
          }}
        />
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F9FC',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 35,
  },
  totalCard: {
    backgroundColor: BLUE,
    borderRadius: 20,
    padding: 25,
    marginTop: 8,
    marginBottom: 25,
  },
  totalLabel: {
    color: '#EAF2FF',
    fontSize: 15,
    marginBottom: 13,
  },
  totalAmount: {
    color: '#FFFFFF',
    fontSize: 29,
    fontWeight: 'bold',
  },
  totalDescription: {
    color: '#DCEAFF',
    fontSize: 12,
    marginTop: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
    marginTop: 5,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#263449',
  },
  sectionDescription: {
    color: '#8994A5',
    fontSize: 12,
    marginTop: 5,
  },
  addButton: {
    backgroundColor: '#EAF2FF',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  addButtonText: {
    color: BLUE,
    fontSize: 13,
    fontWeight: 'bold',
  },
  assetList: {
    gap: 10,
    marginBottom: 25,
  },
  assetCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 17,
  },
  assetTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  assetIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: '#EAF2FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  assetIconText: {
    fontSize: 21,
  },
  assetInfo: {
    flex: 1,
    marginLeft: 12,
  },
  assetName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#263449',
  },
  assetCategory: {
    fontSize: 12,
    color: '#8994A5',
    marginTop: 5,
  },
  assetAmount: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#263449',
    marginTop: 15,
    textAlign: 'right',
  },
  assetMemo: {
    fontSize: 12,
    color: '#8994A5',
    marginTop: 9,
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 30,
    alignItems: 'center',
    marginBottom: 25,
  },
  emptyIcon: {
    fontSize: 38,
    color: BLUE,
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#263449',
  },
  emptyDescription: {
    fontSize: 12,
    color: '#8994A5',
    marginTop: 8,
    textAlign: 'center',
  },
  loader: {
    marginVertical: 35,
  },
  monthSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
    gap: 35,
  },
  arrow: {
    fontSize: 32,
    color: BLUE,
    paddingHorizontal: 10,
  },
  monthText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#263449',
  },
  balanceCard: {
    backgroundColor: BLUE,
    borderRadius: 18,
    padding: 22,
    marginBottom: 12,
  },
  cardLabel: {
    color: '#EAF2FF',
    fontSize: 14,
    marginBottom: 10,
  },
  balanceAmount: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: 'bold',
  },
  summaryContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 17,
  },
  summaryLabel: {
    color: '#8994A5',
    fontSize: 13,
    marginBottom: 10,
  },
  incomeAmount: {
    color: BLUE,
    fontSize: 16,
    fontWeight: 'bold',
  },
  expenseAmount: {
    color: '#E05252',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
