import { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

const BLUE = '#2878E8';

export default function Calendar() {
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const today = new Date();

  const changeMonth = (amount) => {
    setCurrentDate(
      new Date(year, month + amount, 1)
    );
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
});
