
import { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import { getTransactionsByMonth } from '../services/transactionService';

const BLUE = '#2878E8';

export default function Calendar({
  refreshKey = 0,
  onSelectDate,
}) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const today = new Date();

  useEffect(() => {
    let active = true;

    const fetchTransactions = async () => {
      try {
        setLoading(true);

        const data = await getTransactionsByMonth(year, month);

        if (active) {
          setTransactions(data || []);
        }
      } catch (error) {
        console.error('거래 내역 조회 실패:', error.message);

        if (active) {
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
  }, [year, month, refreshKey]);

  const changeMonth = (amount) => {
    setCurrentDate(new Date(year, month + amount, 1));
  };

  const getCalendarDays = () => {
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

  const getDailyAmounts = (day) => {
    const date =
      `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

    const dailyTransactions = transactions.filter(
      (item) => item.transaction_date === date
    );

    const income = dailyTransactions
      .filter((item) => item.type === 'income')
      .reduce((sum, item) => sum + Number(item.amount), 0);

    const expense = dailyTransactions
      .filter((item) => item.type === 'expense')
      .reduce((sum, item) => sum + Number(item.amount), 0);

    return { income, expense };
  };

  const formatAmount = (amount) => {
    if (amount >= 100000000) {
      return `${(amount / 100000000).toFixed(1)}억`;
    }

    if (amount >= 10000) {
      return `${Math.floor(amount / 10000)}만`;
    }

    return amount.toLocaleString('ko-KR');
  };

  const calendarDays = getCalendarDays();

  return (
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

          const amounts = day !== null
            ? getDailyAmounts(day)
            : { income: 0, expense: 0 };

          const date = day !== null
            ? `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
            : null;

          return (
            <TouchableOpacity
              key={index}
              activeOpacity={0.7}
              disabled={day === null}
              onPress={() => onSelectDate?.(date)}
              style={styles.dayCell}
            >
              {day !== null && (
                <>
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

                  <View style={styles.amountContainer}>
                    {amounts.income > 0 && (
                      <Text
                        style={styles.incomeText}
                        numberOfLines={1}
                        adjustsFontSizeToFit
                      >
                        +{formatAmount(amounts.income)}
                      </Text>
                    )}

                    {amounts.expense > 0 && (
                      <Text
                        style={styles.expenseText}
                        numberOfLines={1}
                        adjustsFontSizeToFit
                      >
                        -{formatAmount(amounts.expense)}
                      </Text>
                    )}
                  </View>
                </>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {loading && (
        <Text style={styles.loadingText}>
          거래 내역 불러오는 중...
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  calendarContainer: {
    flex: 1,
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EDF1F7',
    paddingHorizontal: 6,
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
    minHeight: 65,
    alignItems: 'center',
    paddingTop: 5,
  },
  dateCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 13,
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
  amountContainer: {
    width: '100%',
    alignItems: 'center',
    paddingHorizontal: 1,
    marginTop: 2,
  },
  incomeText: {
    fontSize: 9,
    color: '#16A34A',
    fontWeight: '600',
  },
  expenseText: {
    fontSize: 9,
    color: '#DC2626',
    fontWeight: '600',
  },
  loadingText: {
    textAlign: 'center',
    color: '#8994A5',
    fontSize: 11,
    paddingVertical: 5,
  },
});
