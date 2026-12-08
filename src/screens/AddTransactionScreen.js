
import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import { addTransaction } from '../services/transactionService';

const BLUE = '#2878E8';

const CATEGORIES = {
  income: ['월급', '용돈', '이자', '부수입', '기타'],
  expense: ['식비', '카페', '교통', '쇼핑', '생활', '주거', '의료', '문화', '기타'],
};

const getToday = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

const isValidDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const date = new Date(`${value}T00:00:00`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.getFullYear() === Number(value.slice(0, 4)) &&
    date.getMonth() + 1 === Number(value.slice(5, 7)) &&
    date.getDate() === Number(value.slice(8, 10))
  );
};

export default function AddTransactionScreen({ onClose, onSaved }) {
  const [type, setType] = useState('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [memo, setMemo] = useState('');
  const [transactionDate, setTransactionDate] = useState(getToday());
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  const handleTypeChange = (nextType) => {
    setType(nextType);
    setCategory('');
    setMessage('');
  };

  const handleSave = async () => {
    const numericAmount = Number(amount.replace(/,/g, ''));

    if (!amount || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      setMessage('올바른 금액을 입력해 주세요.');
      setMessageType('error');
      return;
    }

    if (!category) {
      setMessage('카테고리를 선택해 주세요.');
      setMessageType('error');
      return;
    }

    if (!isValidDate(transactionDate)) {
      setMessage('올바른 날짜를 입력해 주세요. (YYYY-MM-DD)');
      setMessageType('error');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      const savedData = await addTransaction({
        type,
        amount: numericAmount,
        category,
        memo: memo.trim(),
        transactionDate,
      });

      if (!savedData) {
        throw new Error('저장 결과를 확인할 수 없습니다.');
      }

      setMessage('저장되었습니다! 메인 화면으로 이동합니다.');
      setMessageType('success');

      onSaved?.();
    } catch (error) {
      console.error('거래 내역 저장 오류:', error);

      setMessage(error.message || '저장 중 오류가 발생했습니다.');
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} disabled={loading}>
          <Text style={styles.closeText}>취소</Text>
        </TouchableOpacity>

        <Text style={styles.title}>내역 등록</Text>

        <View style={styles.headerSpace} />
      </View>

      <View style={styles.typeContainer}>
        <TouchableOpacity
          style={[
            styles.typeButton,
            type === 'income' && styles.incomeActive,
          ]}
          onPress={() => handleTypeChange('income')}
        >
          <Text
            style={[
              styles.typeText,
              type === 'income' && styles.incomeActiveText,
            ]}
          >
            수입
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.typeButton,
            type === 'expense' && styles.expenseActive,
          ]}
          onPress={() => handleTypeChange('expense')}
        >
          <Text
            style={[
              styles.typeText,
              type === 'expense' && styles.expenseActiveText,
            ]}
          >
            지출
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>금액</Text>

      <View style={styles.amountContainer}>
        <TextInput
          style={styles.amountInput}
          placeholder="0"
          value={amount}
          onChangeText={(value) =>
            setAmount(value.replace(/[^0-9]/g, ''))
          }
          keyboardType="numeric"
          placeholderTextColor="#A0A8B5"
        />
        <Text style={styles.wonText}>원</Text>
      </View>

      <Text style={styles.sectionTitle}>카테고리</Text>

      <View style={styles.categoryContainer}>
        {CATEGORIES[type].map((item) => (
          <TouchableOpacity
            key={item}
            style={[
              styles.categoryButton,
              category === item && styles.categoryActive,
            ]}
            onPress={() => setCategory(item)}
          >
            <Text
              style={[
                styles.categoryText,
                category === item && styles.categoryActiveText,
              ]}
            >
              {item}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.sectionTitle}>날짜</Text>

      <TextInput
        style={styles.input}
        value={transactionDate}
        onChangeText={setTransactionDate}
        placeholder="YYYY-MM-DD"
        autoCapitalize="none"
      />

      <Text style={styles.sectionTitle}>메모</Text>

      <TextInput
        style={[styles.input, styles.memoInput]}
        value={memo}
        onChangeText={setMemo}
        placeholder="내용을 입력해 주세요."
        multiline
        textAlignVertical="top"
      />

      {message !== '' && (
        <View
          style={[
            styles.messageBox,
            messageType === 'success'
              ? styles.successBox
              : styles.errorBox,
          ]}
        >
          <Text
            style={[
              styles.messageText,
              messageType === 'success'
                ? styles.successText
                : styles.errorText,
            ]}
          >
            {message}
          </Text>
        </View>
      )}

      <TouchableOpacity
        style={[
          styles.saveButton,
          loading && styles.disabledButton,
        ]}
        onPress={handleSave}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.saveButtonText}>저장하기</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    paddingHorizontal: 22,
    paddingBottom: 40,
  },
  header: {
    height: 65,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  closeText: {
    color: '#8994A5',
    fontSize: 15,
  },
  title: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#263449',
  },
  headerSpace: {
    width: 30,
  },
  typeContainer: {
    flexDirection: 'row',
    backgroundColor: '#F2F5F9',
    borderRadius: 12,
    padding: 4,
    marginTop: 16,
    marginBottom: 28,
  },
  typeButton: {
    flex: 1,
    height: 46,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 9,
  },
  incomeActive: {
    backgroundColor: '#DFF5E8',
  },
  expenseActive: {
    backgroundColor: BLUE,
  },
  typeText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#8994A5',
  },
  incomeActiveText: {
    color: '#16834A',
  },
  expenseActiveText: {
    color: '#FFFFFF',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#263449',
    marginBottom: 12,
    marginTop: 10,
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingBottom: 12,
    marginBottom: 24,
  },
  amountInput: {
    flex: 1,
    fontSize: 32,
    fontWeight: 'bold',
    color: '#263449',
    padding: 0,
  },
  wonText: {
    fontSize: 20,
    color: '#8994A5',
  },
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },
  categoryButton: {
    paddingHorizontal: 17,
    paddingVertical: 11,
    borderRadius: 20,
    backgroundColor: '#F2F5F9',
  },
  categoryActive: {
    backgroundColor: '#EAF2FF',
    borderWidth: 1,
    borderColor: BLUE,
  },
  categoryText: {
    fontSize: 14,
    color: '#526174',
  },
  categoryActiveText: {
    color: BLUE,
    fontWeight: '600',
  },
  input: {
    width: '100%',
    minHeight: 50,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 15,
    color: '#263449',
    marginBottom: 18,
  },
  memoInput: {
    minHeight: 100,
    paddingTop: 14,
  },
  messageBox: {
    padding: 13,
    borderRadius: 10,
    marginTop: 4,
    marginBottom: 10,
  },
  successBox: {
    backgroundColor: '#E5F7ED',
  },
  errorBox: {
    backgroundColor: '#FDECEC',
  },
  messageText: {
    fontSize: 13,
    lineHeight: 20,
  },
  successText: {
    color: '#16834A',
  },
  errorText: {
    color: '#D83C48',
  },
  saveButton: {
    height: 54,
    backgroundColor: BLUE,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 12,
  },
  disabledButton: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
