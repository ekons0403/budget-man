import { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import Svg, { Path, Circle } from 'react-native-svg';

import { getTransactionsByMonth } from '../services/transactionService';

const BLUE = '#2878E8';

const CHART_COLORS = [
  '#2878E8',
  '#16A085',
  '#F59E0B',
  '#8B5CF6',
  '#EC4899',
  '#14B8A6',
  '#F97316',
  '#64748B',
  '#DC2626',
  '#84CC16',
];

const formatAmount = (amount) =>
  `${Math.round(amount).toLocaleString('ko-KR')}원`;

const getMonthLabel = (year, month) =>
  `${year}년 ${month + 1}월`;

// 원그래프 조각 경로 생성
const createPiePath = (startAngle, endAngle, radius) => {
  const center = radius;
  const start = startAngle - 90;
  const end = endAngle - 90;

  const startX =
    center + radius * Math.cos((start * Math.PI) / 180);
  const startY =
    center + radius * Math.sin((start * Math.PI) / 180);

  const endX =
    center + radius * Math.cos((end * Math.PI) / 180);
  const endY =
    center + radius * Math.sin((end * Math.PI) / 180);

  const largeArcFlag = endAngle - startAngle > 180 ? 1 : 0;

  return [
    `M ${center} ${center}`,
    `L ${startX} ${startY}`,
    `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${endX} ${endY}`,
    'Z',
  ].join(' ');
};

export default function MonthlyStatisticsScreen() {
  const today = new Date();

  const [currentMonth, setCurrentMonth] = useState({
    year: today.getFullYear(),
    month: today.getMonth(),
  });

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // 월별 거래 내역 조회
  useEffect(() => {
    let active = true;

    const fetchTransactions = async () => {
      try {
        setLoading(true);
        setError('');

        const data = await getTransactionsByMonth(
          currentMonth.year,
          currentMonth.month
        );

        if (active) {
          setTransactions(data || []);
        }
      } catch (err) {
        console.error('월별 통계 조회 실패:', err.message);

        if (active) {
          setError(err.message || '통계를 불러오지 못했습니다.');
          setTransactions([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchTransactions();

    return () => {
      active = false;
    };
  }, [currentMonth]);

  // 지출 항목별 집계
  const statistics = useMemo(() => {
    const expenses = transactions.filter(
      (item) => item.type === 'expense'
    );

    const totalExpense = expenses.reduce(
      (sum, item) => sum + Number(item.amount || 0),
      0
    );

    const categoryMap = {};

    expenses.forEach((item) => {
      const category = item.category?.trim() || '미분류';
      const amount = Number(item.amount || 0);

      categoryMap[category] =
        (categoryMap[category] || 0) + amount;
    });

    const categories = Object.entries(categoryMap)
      .map(([name, amount], index) => ({
        name,
        amount,
        color: CHART_COLORS[index % CHART_COLORS.length],
        percent:
          totalExpense > 0
            ? (amount / totalExpense) * 100
            : 0,
      }))
      .sort((a, b) => b.amount - a.amount);

    return {
      totalExpense,
      categories,
      expenseCount: expenses.length,
    };
  }, [transactions]);

  // 이전 달
  const movePreviousMonth = () => {
    setCurrentMonth((prev) => {
      const date = new Date(prev.year, prev.month - 1, 1);

      return {
        year: date.getFullYear(),
        month: date.getMonth(),
      };
    });
  };

  // 다음 달
  const moveNextMonth = () => {
    setCurrentMonth((prev) => {
      const date = new Date(prev.year, prev.month + 1, 1);

      return {
        year: date.getFullYear(),
        month: date.getMonth(),
      };
    });
  };

  const hasExpense = statistics.totalExpense > 0;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* 월 선택 */}
      <View style={styles.monthSelector}>
        <TouchableOpacity
          style={styles.monthArrow}
          onPress={movePreviousMonth}
        >
          <Text style={styles.arrowText}>‹</Text>
        </TouchableOpacity>

        <Text style={styles.monthText}>
          {getMonthLabel(
            currentMonth.year,
            currentMonth.month
          )}
        </Text>

        <TouchableOpacity
          style={styles.monthArrow}
          onPress={moveNextMonth}
        >
          <Text style={styles.arrowText}>›</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={BLUE} />
          <Text style={styles.loadingText}>
            통계를 불러오는 중입니다.
          </Text>
        </View>
      ) : error ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>
            통계를 불러오지 못했습니다.
          </Text>
          <Text style={styles.emptyDescription}>
            {error}
          </Text>

          <TouchableOpacity
            style={styles.retryButton}
            onPress={() =>
              setCurrentMonth((prev) => ({ ...prev }))
            }
          >
            <Text style={styles.retryButtonText}>
              다시 시도
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          {/* 총 지출 */}
          <View style={styles.totalCard}>
            <Text style={styles.totalLabel}>
              이번 달 총 지출
            </Text>

            <Text style={styles.totalAmount}>
              {formatAmount(statistics.totalExpense)}
            </Text>

            <Text style={styles.totalDescription}>
              총 {statistics.expenseCount.toLocaleString('ko-KR')}건의 지출
            </Text>
          </View>

          {/* 항목별 비중 */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              지출 항목별 비중
            </Text>

            {!hasExpense ? (
              <View style={styles.noExpenseContainer}>
                <Text style={styles.noExpenseIcon}>📊</Text>
                <Text style={styles.noExpenseTitle}>
                  지출 내역이 없습니다.
                </Text>
                <Text style={styles.noExpenseDescription}>
                  해당 월에 등록된 지출 내역이 있으면
                  {'\n'}여기에 통계가 표시됩니다.
                </Text>
              </View>
            ) : (
              <>
                <View style={styles.chartContainer}>
                  <Svg
                    width={210}
                    height={210}
                    viewBox="0 0 210 210"
                  >
                    {statistics.categories.length === 1 ? (
                      <Circle
                        cx="105"
                        cy="105"
                        r="100"
                        fill={statistics.categories[0].color}
                      />
                    ) : (
                      <>
                        {(() => {
                          let startAngle = 0;

                          return statistics.categories.map(
                            (item, index) => {
                              const angle =
                                (item.percent / 100) * 360;

                              const path = createPiePath(
                                startAngle,
                                startAngle + angle,
                                100
                              );

                              startAngle += angle;

                              return (
                                <Path
                                  key={item.name}
                                  d={path}
                                  fill={item.color}
                                  stroke="#FFFFFF"
                                  strokeWidth="2"
                                />
                              );
                            }
                          );
                        })()}
                      </>
                    )}
                  </Svg>
                </View>

                {/* 범례 */}
                <View style={styles.legendContainer}>
                  {statistics.categories.map((item) => (
                    <View
                      key={item.name}
                      style={styles.legendItem}
                    >
                      <View style={styles.legendLeft}>
                        <View
                          style={[
                            styles.legendDot,
                            { backgroundColor: item.color },
                          ]}
                        />
                        <Text style={styles.legendName}>
                          {item.name}
                        </Text>
                      </View>

                      <Text style={styles.legendPercent}>
                        {item.percent.toFixed(1)}%
                      </Text>
                    </View>
                  ))}
                </View>
              </>
            )}
          </View>

          {/* 항목별 지출 금액 */}
          {hasExpense && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                항목별 지출 내역
              </Text>

              {statistics.categories.map((item) => (
                <View
                  key={item.name}
                  style={styles.categoryCard}
                >
                  <View style={styles.categoryHeader}>
                    <View style={styles.categoryNameContainer}>
                      <View
                        style={[
                          styles.categoryDot,
                          { backgroundColor: item.color },
                        ]}
                      />
                      <Text style={styles.categoryName}>
                        {item.name}
                      </Text>
                    </View>

                    <View style={styles.categoryAmountContainer}>
                      <Text style={styles.categoryAmount}>
                        {formatAmount(item.amount)}
                      </Text>
                      <Text style={styles.categoryPercent}>
                        {item.percent.toFixed(1)}%
                      </Text>
                    </View>
                  </View>

                  <View style={styles.progressBackground}>
                    <View
                      style={[
                        styles.progressBar,
                        {
                          width: `${item.percent}%`,
                          backgroundColor: item.color,
                        },
                      ]}
                    />
                  </View>
                </View>
              ))}
            </View>
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F9FC',
  },
  contentContainer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 30,
  },
  monthSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    gap: 24,
  },
  monthArrow: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrowText: {
    fontSize: 29,
    color: '#263449',
    lineHeight: 32,
  },
  monthText: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#263449',
  },
  totalCard: {
    backgroundColor: BLUE,
    borderRadius: 18,
    padding: 22,
    marginBottom: 24,
  },
  totalLabel: {
    color: '#DCEAFF',
    fontSize: 14,
  },
  totalAmount: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: 'bold',
    marginTop: 10,
  },
  totalDescription: {
    color: '#DCEAFF',
    fontSize: 12,
    marginTop: 10,
  },
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#263449',
    marginBottom: 20,
  },
  chartContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 22,
  },
  legendContainer: {
    gap: 14,
  },
  legendItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  legendLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  legendDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
  },
  legendName: {
    fontSize: 14,
    color: '#526174',
  },
  legendPercent: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#263449',
  },
  categoryCard: {
    marginBottom: 21,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  categoryNameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  categoryDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#263449',
  },
  categoryAmountContainer: {
    alignItems: 'flex-end',
  },
  categoryAmount: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#263449',
  },
  categoryPercent: {
    fontSize: 12,
    color: '#8994A5',
    marginTop: 3,
  },
  progressBackground: {
    height: 8,
    backgroundColor: '#EDF1F7',
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 5,
  },
  noExpenseContainer: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  noExpenseIcon: {
    fontSize: 38,
    marginBottom: 15,
  },
  noExpenseTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#263449',
  },
  noExpenseDescription: {
    fontSize: 13,
    color: '#8994A5',
    textAlign: 'center',
    lineHeight: 21,
    marginTop: 9,
  },
  loadingContainer: {
    paddingVertical: 80,
    alignItems: 'center',
  },
  loadingText: {
    color: '#8994A5',
    fontSize: 13,
    marginTop: 12,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#263449',
  },
  emptyDescription: {
    fontSize: 13,
    color: '#DC2626',
    textAlign: 'center',
    marginTop: 10,
  },
  retryButton: {
    marginTop: 20,
    backgroundColor: BLUE,
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 10,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});