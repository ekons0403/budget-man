import { supabase } from '../../supabase';

// 로그인 사용자 확인
const getCurrentUser = async () => {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) throw error;
  if (!user) throw new Error('로그인이 필요합니다.');

  return user;
};

// 거래 내역 등록
export const addTransaction = async ({
  type,
  amount,
  category,
  memo,
  transactionDate,
  recurringRuleId = null,
}) => {
  const user = await getCurrentUser();

  const { data, error } = await supabase
    .from('transactions')
    .insert({
      user_id: user.id,
      type,
      amount,
      category,
      memo: memo || '',
      transaction_date: transactionDate,
      recurring_rule_id: recurringRuleId,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`거래 내역 저장 실패: ${error.message}`);
  }

  return data;
};

// 특정 날짜 거래 내역 조회
export const getTransactions = async (date) => {
  const user = await getCurrentUser();

  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('user_id', user.id)
    .eq('transaction_date', date)
    .order('created_at', { ascending: false });

  if (error) throw error;

  return data;
};

// 특정 월 거래 내역 조회
export const getTransactionsByMonth = async (year, month) => {
  const user = await getCurrentUser();

  const firstDay = `${year}-${String(month + 1).padStart(2, '0')}-01`;
  const lastDate = new Date(year, month + 1, 0).getDate();

  const lastDay =
    `${year}-${String(month + 1).padStart(2, '0')}-${String(lastDate).padStart(2, '0')}`;

  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('user_id', user.id)
    .gte('transaction_date', firstDay)
    .lte('transaction_date', lastDay)
    .order('created_at', { ascending: false });

  if (error) throw error;

  return data;
};

// 거래 내역 삭제
export const deleteTransaction = async (id) => {
  const user = await getCurrentUser();

  const { data, error } = await supabase
    .from('transactions')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)
    .select('id')
    .maybeSingle();

  if (error) {
    throw new Error(`거래 내역 삭제 실패: ${error.message}`);
  }

  if (!data) {
    throw new Error('삭제할 거래 내역을 찾을 수 없습니다.');
  }

  return true;
};

// 카테고리 목록 조회
export const getCategories = async (type) => {
  const user = await getCurrentUser();

  const { data, error } = await supabase
    .from('transaction_categories')
    .select('*')
    .eq('user_id', user.id)
    .eq('type', type)
    .order('created_at', { ascending: true });

  if (error) {
    throw new Error(`카테고리 조회 실패: ${error.message}`);
  }

  return data;
};

// 카테고리 추가
export const addCategory = async ({ type, name }) => {
  const user = await getCurrentUser();
  const trimmedName = name.trim();

  if (!trimmedName) {
    throw new Error('카테고리 이름을 입력해 주세요.');
  }

  const { data, error } = await supabase
    .from('transaction_categories')
    .insert({
      user_id: user.id,
      type,
      name: trimmedName,
    })
    .select()
    .single();

  if (error) {
    if (error.code === '23505') {
      throw new Error('이미 등록된 카테고리입니다.');
    }

    throw new Error(`카테고리 추가 실패: ${error.message}`);
  }

  return data;
};

// 카테고리 수정
export const updateCategory = async (id, name) => {
  const user = await getCurrentUser();
  const trimmedName = name.trim();

  if (!trimmedName) {
    throw new Error('카테고리 이름을 입력해 주세요.');
  }

  const { data, error } = await supabase
    .from('transaction_categories')
    .update({ name: trimmedName })
    .eq('id', id)
    .eq('user_id', user.id)
    .select()
    .single();

  if (error) {
    if (error.code === '23505') {
      throw new Error('이미 등록된 카테고리입니다.');
    }

    throw new Error(`카테고리 수정 실패: ${error.message}`);
  }

  return data;
};

// 카테고리 삭제
export const deleteCategory = async (id) => {
  const user = await getCurrentUser();

  const { error } = await supabase
    .from('transaction_categories')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id);

  if (error) {
    throw new Error(`카테고리 삭제 실패: ${error.message}`);
  }

  return true;
};

// 반복 규칙 목록 조회
export const getRecurringRules = async () => {
  const user = await getCurrentUser();

  const { data, error } = await supabase
    .from('recurring_rules')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`반복 규칙 조회 실패: ${error.message}`);
  }

  return data;
};

// 반복 규칙 등록
export const addRecurringRule = async ({
  type,
  amount,
  category,
  memo,
  startDate,
  frequency,
  intervalValue = 1,
  endDate = null,
}) => {
  const user = await getCurrentUser();

  if (!type || !['income', 'expense'].includes(type)) {
    throw new Error('올바른 거래 유형을 선택해 주세요.');
  }

  if (!amount || Number(amount) <= 0) {
    throw new Error('올바른 금액을 입력해 주세요.');
  }

  if (!category) {
    throw new Error('카테고리를 선택해 주세요.');
  }

  if (!startDate) {
    throw new Error('반복 시작일을 선택해 주세요.');
  }

  if (!['daily', 'weekly', 'monthly', 'interval'].includes(frequency)) {
    throw new Error('올바른 반복 주기를 선택해 주세요.');
  }

  if (!Number.isInteger(Number(intervalValue)) || Number(intervalValue) < 1) {
    throw new Error('반복 간격은 1 이상의 정수여야 합니다.');
  }

  if (endDate && endDate < startDate) {
    throw new Error('종료일은 시작일보다 빠를 수 없습니다.');
  }

  const { data, error } = await supabase
    .from('recurring_rules')
    .insert({
      user_id: user.id,
      type,
      amount: Number(amount),
      category,
      memo: memo || '',
      start_date: startDate,
      frequency,
      interval_value: Number(intervalValue),
      end_date: endDate || null,
      is_active: true,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`반복 규칙 등록 실패: ${error.message}`);
  }

  return data;
};

// 반복 규칙 수정
export const updateRecurringRule = async (id, updates) => {
  const user = await getCurrentUser();

  const allowedFields = {
    type: 'type',
    amount: 'amount',
    category: 'category',
    memo: 'memo',
    startDate: 'start_date',
    frequency: 'frequency',
    intervalValue: 'interval_value',
    endDate: 'end_date',
    isActive: 'is_active',
  };

  const updateData = {};

  Object.entries(updates).forEach(([key, value]) => {
    const column = allowedFields[key];

    if (column) {
      updateData[column] =
        key === 'amount' || key === 'intervalValue'
          ? Number(value)
          : key === 'endDate'
            ? value || null
            : value;
    }
  });

  if (Object.keys(updateData).length === 0) {
    throw new Error('수정할 항목이 없습니다.');
  }

  const { data, error } = await supabase
    .from('recurring_rules')
    .update(updateData)
    .eq('id', id)
    .eq('user_id', user.id)
    .select()
    .single();

  if (error) {
    throw new Error(`반복 규칙 수정 실패: ${error.message}`);
  }

  return data;
};

// 반복 규칙 활성화 / 비활성화
export const setRecurringRuleActive = async (id, isActive) => {
  return updateRecurringRule(id, {
    isActive,
  });
};

// 반복 규칙 삭제
export const deleteRecurringRule = async (id) => {
  const user = await getCurrentUser();

  const { error } = await supabase
    .from('recurring_rules')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id);

  if (error) {
    throw new Error(`반복 규칙 삭제 실패: ${error.message}`);
  }

  return true;
};
