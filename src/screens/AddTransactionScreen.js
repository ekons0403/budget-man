import { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Modal,
} from 'react-native';

import {
  addTransaction,
  getCategories,
  addCategory,
  deleteCategory,
  addRecurringRule,
} from '../services/transactionService';

const BLUE = '#2878E8';

const DEFAULT_CATEGORIES = {
  income: ['월급', '용돈', '이자', '부수입', '기타'],
  expense: ['식비', '카페', '교통', '쇼핑', '생활', '주거', '의료', '문화', '기타'],
};

const FREQUENCIES = [
  { label: '매일', value: 'daily' },
  { label: '매주', value: 'weekly' },
  { label: '매월', value: 'monthly' },
  { label: '설정한 날마다', value: 'interval' },
];

const getToday = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

export default function AddTransactionScreen({
  onClose,
  onSaved,
  initialDate,
}) {
  const [type, setType] = useState('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [memo, setMemo] = useState('');

  const [transactionDate] = useState(initialDate || getToday());

  const [customCategories, setCustomCategories] = useState([]);
  const [categoryLoading, setCategoryLoading] = useState(false);

  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [categorySaving, setCategorySaving] = useState(false);

  // 반복 설정
  const [repeatEnabled, setRepeatEnabled] = useState(false);
  const [frequency, setFrequency] = useState('monthly');
  const [intervalValue, setIntervalValue] = useState('1');
  const [hasEndDate, setHasEndDate] = useState(false);
  const [endDate, setEndDate] = useState('');

  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [loading, setLoading] = useState(false);

  const loadCategories = async (currentType = type) => {
    setCategoryLoading(true);

    try {
      const data = await getCategories(currentType);
      setCustomCategories(data || []);
    } catch (error) {
      console.error('카테고리 조회 오류:', error);
      setMessage(error.message || '카테고리를 불러오지 못했습니다.');
      setMessageType('error');
    } finally {
      setCategoryLoading(false);
    }
  };

  useEffect(() => {
    loadCategories(type);
  }, [type]);

  const handleTypeChange = (nextType) => {
    setType(nextType);
    setCategory('');
    setMessage('');
  };

  const handleAddCategory = async () => {
    const name = newCategoryName.trim();

    if (!name) {
      setMessage('카테고리 이름을 입력해 주세요.');
      setMessageType('error');
      return;
    }

    setCategorySaving(true);
    setMessage('');

    try {
      const savedCategory = await addCategory({
        type,
        name,
      });

      setCustomCategories((previous) => [
        ...previous,
        savedCategory,
      ]);

      setCategory(savedCategory.name);
      setNewCategoryName('');
      setShowCategoryModal(false);
    } catch (error) {
      setMessage(error.message || '카테고리 추가에 실패했습니다.');
      setMessageType('error');
    } finally {
      setCategorySaving(false);
    }
  };

  const handleDeleteCategory = async (item) => {
    try {
      await deleteCategory(item.id);

      setCustomCategories((previous) =>
        previous.filter((categoryItem) => categoryItem.id !== item.id)
      );

      if (category === item.name) {
        setCategory('');
      }
    } catch (error) {
      setMessage(error.message || '카테고리 삭제에 실패했습니다.');
      setMessageType('error');
    }
  };

  const isValidDate = (value) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return false;
    }

    const date = new Date(`${value}T00:00:00`);

    return (
      !Number.isNaN(date.getTime()) &&
      date.toISOString().slice(0, 10) === value
    );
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

    if (
      repeatEnabled &&
      frequency === 'interval' &&
      (!Number.isInteger(Number(intervalValue)) ||
        Number(intervalValue) < 1)
    ) {
      setMessage('반복 간격은 1 이상의 숫자로 입력해 주세요.');
      setMessageType('error');
      return;
    }

    if (repeatEnabled && hasEndDate) {
      if (!isValidDate(endDate)) {
        setMessage('종료일을 YYYY-MM-DD 형식으로 입력해 주세요.');
        setMessageType('error');
        return;
      }

      if (endDate < transactionDate) {
        setMessage('종료일은 시작일보다 빠를 수 없습니다.');
        setMessageType('error');
        return;
      }
    }

    setLoading(true);
    setMessage('');

    try {
      let recurringRuleId = null;

      // 반복 규칙 먼저 등록
      if (repeatEnabled) {
        const rule = await addRecurringRule({
          type,
          amount: numericAmount,
          category,
          memo: memo.trim(),
          startDate: transactionDate,
          frequency,
          intervalValue:
            frequency === 'interval'
              ? Number(intervalValue)
              : 1,
          endDate: hasEndDate ? endDate : null,
        });

        recurringRuleId = rule.id;
      }

      // 첫 번째 거래 등록
      const savedData = await addTransaction({
        type,
        amount: numericAmount,
        category,
        memo: memo.trim(),
        transactionDate,
        recurringRuleId,
      });

      if (!savedData) {
        throw new Error('저장 결과를 확인할 수 없습니다.');
      }

      setMessage(
        repeatEnabled
          ? '반복 규칙과 첫 번째 내역이 저장되었습니다!'
          : '저장되었습니다!'
      );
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

  const allCategories = [
    ...DEFAULT_CATEGORIES[type],
    ...customCategories.map((item) => item.name),
  ];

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

      <View style={styles.categoryHeader}>
        <Text style={styles.sectionTitle}>카테고리</Text>

        <TouchableOpacity
          onPress={() => setShowCategoryModal(true)}
          style={styles.manageButton}
        >
          <Text style={styles.manageButtonText}>카테고리 관리</Text>
        </TouchableOpacity>
      </View>

      {categoryLoading ? (
        <ActivityIndicator color={BLUE} style={styles.categoryLoader} />
      ) : (
        <View style={styles.categoryContainer}>
          {allCategories.map((item, index) => (
            <TouchableOpacity
              key={`${item}-${index}`}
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

          <TouchableOpacity
            style={styles.addCategoryButton}
            onPress={() => {
              setNewCategoryName('');
              setShowCategoryModal(true);
            }}
          >
            <Text style={styles.addCategoryText}>＋ 추가</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* 반복 설정 */}
      <View style={styles.repeatHeader}>
        <View>
          <Text style={styles.sectionTitle}>반복 설정</Text>
          <Text style={styles.repeatDescription}>
            정기적으로 발생하는 내역을 자동으로 관리해요.
          </Text>
        </View>

        <TouchableOpacity
          style={[
            styles.repeatToggle,
            repeatEnabled && styles.repeatToggleActive,
          ]}
          onPress={() => setRepeatEnabled((previous) => !previous)}
          disabled={loading}
        >
          <Text
            style={[
              styles.repeatToggleText,
              repeatEnabled && styles.repeatToggleTextActive,
            ]}
          >
            {repeatEnabled ? '사용 중' : '사용 안 함'}
          </Text>
        </TouchableOpacity>
      </View>

      {repeatEnabled && (
        <View style={styles.repeatBox}>
          <Text style={styles.repeatLabel}>반복 주기</Text>

          <View style={styles.frequencyContainer}>
            {FREQUENCIES.map((item) => (
              <TouchableOpacity
                key={item.value}
                style={[
                  styles.frequencyButton,
                  frequency === item.value && styles.frequencyActive,
                ]}
                onPress={() => setFrequency(item.value)}
              >
                <Text
                  style={[
                    styles.frequencyText,
                    frequency === item.value && styles.frequencyActiveText,
                  ]}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {frequency === 'interval' && (
            <View style={styles.intervalRow}>
              <Text style={styles.repeatLabel}>반복 간격</Text>

              <TextInput
                style={styles.intervalInput}
                value={intervalValue}
                onChangeText={(value) =>
                  setIntervalValue(value.replace(/[^0-9]/g, ''))
                }
                keyboardType="numeric"
                maxLength={4}
              />

              <Text style={styles.intervalUnit}>일마다</Text>
            </View>
          )}

          <View style={styles.repeatStartRow}>
            <Text style={styles.repeatLabel}>반복 시작일</Text>
            <Text style={styles.repeatDate}>{transactionDate}</Text>
          </View>

          <View style={styles.endDateHeader}>
            <Text style={styles.repeatLabel}>반복 종료일</Text>

            <TouchableOpacity
              style={[
                styles.endDateToggle,
                hasEndDate && styles.endDateToggleActive,
              ]}
              onPress={() => setHasEndDate((previous) => !previous)}
            >
              <Text
                style={[
                  styles.endDateToggleText,
                  hasEndDate && styles.endDateToggleTextActive,
                ]}
              >
                {hasEndDate ? '종료일 지정' : '종료일 없음'}
              </Text>
            </TouchableOpacity>
          </View>

          {hasEndDate && (
            <TextInput
              style={styles.endDateInput}
              value={endDate}
              onChangeText={setEndDate}
              placeholder="YYYY-MM-DD (예: 2027-12-31)"
              keyboardType="numbers-and-punctuation"
              maxLength={10}
            />
          )}

          <Text style={styles.repeatNotice}>
            첫 번째 내역은 시작일에 등록됩니다.
          </Text>
        </View>
      )}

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

      {/* 카테고리 관리 팝업 */}
      <Modal
        visible={showCategoryModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowCategoryModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>카테고리 관리</Text>

            <Text style={styles.modalDescription}>
              {type === 'income' ? '수입' : '지출'} 카테고리를 추가하거나 삭제할 수 있어요.
            </Text>

            <View style={styles.newCategoryRow}>
              <TextInput
                style={styles.newCategoryInput}
                value={newCategoryName}
                onChangeText={setNewCategoryName}
                placeholder="새 카테고리 이름"
                maxLength={20}
              />

              <TouchableOpacity
                style={styles.modalAddButton}
                onPress={handleAddCategory}
                disabled={categorySaving}
              >
                {categorySaving ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text style={styles.modalAddText}>추가</Text>
                )}
              </TouchableOpacity>
            </View>

            <Text style={styles.customTitle}>내가 추가한 카테고리</Text>

            <ScrollView style={styles.customCategoryList}>
              {customCategories.length === 0 ? (
                <Text style={styles.emptyText}>
                  추가한 카테고리가 없습니다.
                </Text>
              ) : (
                customCategories.map((item) => (
                  <View key={item.id} style={styles.customCategoryRow}>
                    <Text style={styles.customCategoryName}>
                      {item.name}
                    </Text>

                    <TouchableOpacity
                      onPress={() => handleDeleteCategory(item)}
                    >
                      <Text style={styles.deleteCategoryText}>삭제</Text>
                    </TouchableOpacity>
                  </View>
                ))
              )}
            </ScrollView>

            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => {
                setShowCategoryModal(false);
                setMessage('');
              }}
            >
              <Text style={styles.modalCloseText}>닫기</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  manageButton: {
    marginBottom: 12,
  },
  manageButtonText: {
    fontSize: 13,
    color: BLUE,
    fontWeight: '600',
  },
  categoryLoader: {
    marginVertical: 20,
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
  addCategoryButton: {
    paddingHorizontal: 17,
    paddingVertical: 11,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: BLUE,
    borderStyle: 'dashed',
  },
  addCategoryText: {
    fontSize: 14,
    color: BLUE,
    fontWeight: '600',
  },
  repeatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 12,
  },
  repeatDescription: {
    color: '#8994A5',
    fontSize: 12,
    marginTop: -6,
    marginBottom: 12,
  },
  repeatToggle: {
    backgroundColor: '#F2F5F9',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  repeatToggleActive: {
    backgroundColor: '#EAF2FF',
  },
  repeatToggleText: {
    fontSize: 12,
    color: '#8994A5',
    fontWeight: '600',
  },
  repeatToggleTextActive: {
    color: BLUE,
  },
  repeatBox: {
    backgroundColor: '#F7F9FC',
    borderRadius: 14,
    padding: 15,
    marginBottom: 22,
  },
  repeatLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#526174',
  },
  frequencyContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
    marginBottom: 18,
  },
  frequencyButton: {
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 9,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  frequencyActive: {
    backgroundColor: '#EAF2FF',
    borderColor: BLUE,
  },
  frequencyText: {
    fontSize: 13,
    color: '#526174',
  },
  frequencyActiveText: {
    color: BLUE,
    fontWeight: '600',
  },
  intervalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
    gap: 10,
  },
  intervalInput: {
    width: 65,
    height: 40,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    textAlign: 'center',
    color: '#263449',
  },
  intervalUnit: {
    fontSize: 13,
    color: '#526174',
  },
  repeatStartRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  repeatDate: {
    color: '#263449',
    fontSize: 13,
    fontWeight: '600',
  },
  endDateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  endDateToggle: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  endDateToggleActive: {
    backgroundColor: '#EAF2FF',
    borderColor: BLUE,
  },
  endDateToggleText: {
    fontSize: 12,
    color: '#8994A5',
  },
  endDateToggleTextActive: {
    color: BLUE,
    fontWeight: '600',
  },
  endDateInput: {
    height: 45,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 9,
    paddingHorizontal: 12,
    marginTop: 12,
    color: '#263449',
  },
  repeatNotice: {
    fontSize: 11,
    color: '#8994A5',
    marginTop: 14,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 22,
  },
  modalContent: {
    width: '100%',
    maxWidth: 420,
    maxHeight: '80%',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 22,
  },
  modalTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#263449',
  },
  modalDescription: {
    fontSize: 13,
    color: '#8994A5',
    marginTop: 8,
    marginBottom: 20,
  },
  newCategoryRow: {
    flexDirection: 'row',
    gap: 8,
  },
  newCategoryInput: {
    flex: 1,
    height: 46,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    paddingHorizontal: 12,
    color: '#263449',
  },
  modalAddButton: {
    width: 64,
    backgroundColor: BLUE,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalAddText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  customTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#263449',
    marginTop: 22,
    marginBottom: 10,
  },
  customCategoryList: {
    maxHeight: 180,
  },
  customCategoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F2F5',
  },
  customCategoryName: {
    fontSize: 14,
    color: '#526174',
  },
  deleteCategoryText: {
    color: '#D83C48',
    fontSize: 13,
    fontWeight: '600',
  },
  emptyText: {
    color: '#A0A8B5',
    fontSize: 13,
    paddingVertical: 15,
  },
  modalCloseButton: {
    height: 46,
    borderRadius: 10,
    backgroundColor: '#F2F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 18,
  },
  modalCloseText: {
    color: '#526174',
    fontWeight: '600',
  },
});