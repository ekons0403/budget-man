import { supabase } from '../../supabase';

// 자산 목록 조회
export const getAssets = async () => {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) throw userError;
  if (!user) throw new Error('로그인이 필요합니다.');

  const { data, error } = await supabase
    .from('assets')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`자산 조회 실패: ${error.message}`);
  }

  return data || [];
};

// 자산 등록
export const addAsset = async ({
  name,
  type,
  amount,
  institution,
  memo,
}) => {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) throw userError;
  if (!user) throw new Error('로그인이 필요합니다.');

  const { data, error } = await supabase
    .from('assets')
    .insert({
      user_id: user.id,
      name,
      type,
      amount,
      institution: institution || '',
      memo: memo || '',
    })
    .select()
    .single();

  if (error) {
    throw new Error(`자산 등록 실패: ${error.message}`);
  }

  return data;
};

// 자산 수정
export const updateAsset = async (
  id,
  { name, type, amount, institution, memo }
) => {
  const { data, error } = await supabase
    .from('assets')
    .update({
      name,
      type,
      amount,
      institution: institution || '',
      memo: memo || '',
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(`자산 수정 실패: ${error.message}`);
  }

  return data;
};

// 자산 삭제
export const deleteAsset = async (id) => {
  const { error } = await supabase
    .from('assets')
    .delete()
    .eq('id', id);

  if (error) {
    throw new Error(`자산 삭제 실패: ${error.message}`);
  }

  return true;
};
