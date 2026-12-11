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