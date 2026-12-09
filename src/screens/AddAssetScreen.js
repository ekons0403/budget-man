import { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
  SafeAreaView,
} from 'react-native';

import { addAsset, updateAsset } from '../services/assetService';

const BLUE = '#2878E8';

const ASSET_TYPES = [
  { id: 'cash', label: '현금', icon: '💵' },
  { id: 'bank', label: '입출금 통장', icon: '🏦' },
  { id: 'savings', label: '적금', icon: '🐷' },
  { id: 'deposit', label: '예금', icon: '💰' },
  { id: 'stock', label: '주식 / ETF', icon: '📈' },
  { id: 'pension', label: '연금', icon: '🛡️' },
  { id: 'real_estate', label: '부동산', icon: '🏠' },
  { id: 'other', label: '기타 자산', icon: '📦' },
];

export default function AddAssetScreen({
  onClose,
  onSaved,
  editAsset = null,
}) {
  const isEditMode = !!editAsset;

  const [name, setName] = useState('');
  const [type, setType] = useState('cash');
  const [institution, setInstitution] = useState('');
  const [amount, setAmount] = useState('');
  const [memo, setMemo] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editAsset) {
      setName(editAsset.name || '');
      setType(editAsset.type || 'cash');
      setInstitution(editAsset.institution || '');
      setAmount(
        Number(editAsset.amount || 0).toLocaleString('ko-KR')
      );
      setMemo(editAsset.memo || '');
    }
  }, [editAsset]);

  const handleAmountChange = (value) => {
    const numericValue = value.replace(/[^0-9]/g, '');

    if (!numericValue) {
      setAmount('');
      return;
    }

    setAmount(Number(numericValue).toLocaleString('ko-KR'));
  };

  const handleSave = async () => {
    const numericAmount = Number(amount.replace(/,/g, ''));

    if (!name.trim()) {
      Alert.alert('확인', '자산 이름을 입력해 주세요.');
      return;
    }

    if (!amount || numericAmount <= 0) {
      Alert.alert('확인', '금액을 올바르게 입력해 주세요.');
      return;
    }

    try {
      setSaving(true);

      const assetData = {
        name: name.trim(),
        type,
        amount: numericAmount,
        institution: institution.trim(),
        memo: memo.trim(),
      };

      if (isEditMode) {
        await updateAsset(editAsset.id, assetData);
      } else {
        await addAsset(assetData);
      }

      onSaved?.();
      onClose?.();
    } catch (error) {
      console.error('자산 저장 실패:', error);
      Alert.alert(
        '저장 실패',
        error.message || '자산 저장 중 오류가 발생했습니다.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={onClose}
          style={styles.closeButton}
        >
          <Text style={styles.closeText}>✕</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>
          {isEditMode ? '자산 수정' : '자산 추가'}
        </Text>

        <View style={styles.headerRight} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <Text style={styles.sectionTitle}>어떤 자산인가요?</Text>

        <View style={styles.typeGrid}>
          {ASSET_TYPES.map((item) => {
            const selected = type === item.id;

            return (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.typeButton,
                  selected && styles.typeButtonSelected,
                ]}
                onPress={() => setType(item.id)}
                activeOpacity={0.8}
              >
                <Text style={styles.typeIcon}>{item.icon}</Text>
                <Text
                  style={[
                    styles.typeLabel,
                    selected && styles.typeLabelSelected,
                  ]}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.sectionTitle}>자산 정보</Text>

        <Text style={styles.inputLabel}>자산 이름</Text>
        <TextInput
          style={styles.input}
          placeholder="예: 생활비 통장"
          value={name}
          onChangeText={setName}
          maxLength={30}
        />

        <Text style={styles.inputLabel}>금융기관 / 보유처</Text>
        <TextInput
          style={styles.input}
          placeholder="예: 국민은행, 삼성증권"
          value={institution}
          onChangeText={setInstitution}
          maxLength={40}
        />

        <Text style={styles.inputLabel}>현재 금액</Text>
        <View style={styles.amountInputContainer}>
          <TextInput
            style={styles.amountInput}
            placeholder="금액 입력"
            value={amount}
            onChangeText={handleAmountChange}
            keyboardType="number-pad"
          />
          <Text style={styles.wonText}>원</Text>
        </View>

        <Text style={styles.inputLabel}>메모</Text>
        <TextInput
          style={[styles.input, styles.memoInput]}
          placeholder="추가로 기록할 내용이 있다면 입력해 주세요."
          value={memo}
          onChangeText={setMemo}
          multiline
          textAlignVertical="top"
          maxLength={300}
        />

        <TouchableOpacity
          style={[
            styles.saveButton,
            saving && styles.disabledButton,
          ]}
          onPress={handleSave}
          disabled={saving}
          activeOpacity={0.8}
        >
          {saving ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.saveButtonText}>
              {isEditMode ? '수정 완료' : '자산 등록'}
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.cancelButton}
          onPress={onClose}
          disabled={saving}
        >
          <Text style={styles.cancelButtonText}>취소</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    height: 58,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#EDF0F5',
  },
  closeButton: {
    width: 35,
    height: 35,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeText: {
    fontSize: 20,
    color: '#8994A5',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#263449',
  },
  headerRight: {
    width: 35,
  },
  content: {
    padding: 22,
    paddingBottom: 35,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#263449',
    marginTop: 10,
    marginBottom: 15,
  },
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 25,
  },
  typeButton: {
    width: '48%',
    minHeight: 65,
    backgroundColor: '#F5F7FB',
    borderWidth: 1,
    borderColor: '#E9EEF5',
    borderRadius: 13,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
    marginBottom: 10,
  },
  typeButtonSelected: {
    backgroundColor: '#EAF2FF',
    borderColor: BLUE,
    borderWidth: 1.5,
  },
  typeIcon: {
    fontSize: 21,
    marginRight: 9,
  },
  typeLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#667085',
  },
  typeLabelSelected: {
    color: BLUE,
    fontWeight: '800',
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#526075',
    marginBottom: 8,
    marginTop: 13,
  },
  input: {
    height: 48,
    backgroundColor: '#F8FAFD',
    borderWidth: 1,
    borderColor: '#E5EAF1',
    borderRadius: 11,
    paddingHorizontal: 14,
    fontSize: 14,
    color: '#263449',
  },
  amountInputContainer: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFD',
    borderWidth: 1,
    borderColor: '#E5EAF1',
    borderRadius: 11,
    paddingHorizontal: 14,
  },
  amountInput: {
    flex: 1,
    fontSize: 19,
    fontWeight: '700',
    color: '#263449',
  },
  wonText: {
    fontSize: 15,
    color: '#8994A5',
    fontWeight: '600',
  },
  memoInput: {
    height: 90,
    paddingTop: 13,
  },
  saveButton: {
    height: 52,
    backgroundColor: BLUE,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 28,
  },
  disabledButton: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  cancelButton: {
    height: 45,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 5,
  },
  cancelButtonText: {
    color: '#8994A5',
    fontSize: 14,
    fontWeight: '600',
  },
});