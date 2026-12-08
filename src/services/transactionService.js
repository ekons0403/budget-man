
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
    throw new Error('로그인 정보를 확인할 수 없습니다. 다시 로그인해 주세요.');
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

// 거래 내역 조회
export const getTransactions = async (date) => {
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
    .select('*')
    .eq('user_id', user.id)
    .eq('transaction_date', date)
    .order('created_at', { ascending: false });

  if (error) throw error;

  return data;
};
