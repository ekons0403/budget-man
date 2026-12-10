import { supabase } from '../../supabase';

// 거래 내역 등록
export const addTransaction = async ({
  type,
  amount,
  category,
  memo,
  transactionDate,
}) => {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) throw userError;

  if (!user) {
    throw new Error('로그인이 필요합니다.');
  }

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
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) throw userError;
  if (!user) throw new Error('로그인이 필요합니다.');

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
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) throw userError;
  if (!user) throw new Error('로그인이 필요합니다.');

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
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) throw userError;
  if (!user) throw new Error('로그인이 필요합니다.');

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
