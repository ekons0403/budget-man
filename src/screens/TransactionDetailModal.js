import { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Dimensions,
} from 'react-native';

import {
  getTransactions,
  deleteTransaction,
} from '../services/transactionService';

import AddTransactionScreen from './AddTransactionScreen';

const BLUE = '#2878E8';
const WINDOW_HEIGHT = Dimensions.get('window').height;

export default function TransactionDetailModal({
  visible,
  date,
  onClose,
  onTransactionsChanged,
}) {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  // 거래 내역 조회
  useEffect(() => {
    if (!visible || !date || showAddForm) return;

    let active = true;

    const fetchData = async () => {
      try {
        setLoading(true);

        const data = await getTransactions(date);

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

    fetchData();

    return () => {
      active = false;
    };
  }, [visible, date, reloadKey, showAddForm]);

  useEffect(() => {
    if (!visible) {
      setShowAddForm(false);
      setDeleteTarget(null);
      setDeleteError('');
    }
  }, [visible]);

  const income = transactions
    .filter((item) => item.type === 'income')
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const expense = transactions
    .filter((item) => item.type === 'expense')
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const formatAmount = (amount) =>
    `${Number(amount).toLocaleString('ko-KR')}원`;

  const formatDate = () => {
    if (!date) return '';

    const [year, month, day] = date.split('-');

    return `${year}년 ${Number(month)}월 ${Number(day)}일`;
  };

  // 거래 등록 후 갱신
  const handleSaved = () => {
    setShowAddForm(false);
    setReloadKey((prev) => prev + 1);
    onTransactionsChanged?.();
  };

  // 삭제 확인 팝업 열기
  const openDeleteConfirm = (item) => {
    setDeleteError('');
    setDeleteTarget(item);
  };

  // 거래 삭제
  const handleDelete = async () => {
    if (!deleteTarget || deleting) return;

    try {
      setDeleting(true);
      setDeleteError('');

      await deleteTransaction(deleteTarget.id);

      setTransactions((prev) =>
        prev.filter((item) => item.id !== deleteTarget.id)
      );

      setDeleteTarget(null);
      onTransactionsChanged?.();
    } catch (error) {
      console.error('거래 삭제 실패:', error.message);
      setDeleteError(error.message || '거래 삭제에 실패했습니다.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={() => {
        if (deleteTarget) {
          setDeleteTarget(null);
        } else if (showAddForm) {
          setShowAddForm(false);
        } else {
          onClose();
        }
      }}
    >
      <View style={styles.overlay}>
        <TouchableWithoutFeedback
          onPress={() => {
            if (deleteTarget) {
              setDeleteTarget(null);
            } else if (showAddForm) {
              setShowAddForm(false);
            } else {
              onClose();
            }
          }}
        >
          <View style={styles.background} />
        </TouchableWithoutFeedback>

        <View style={styles.centerContainer}>
          {showAddForm ? (
            <View style={styles.formWrapper}>
              <AddTransactionScreen
                initialDate={date}
                onClose={() => setShowAddForm(false)}
                onSaved={handleSaved}
              />
            </View>
          ) : (
            <View style={styles.modalContainer}>
              <View style={styles.header}>
                <View>
                  <Text style={styles.dateTitle}>
                    {formatDate()}
                  </Text>
                  <Text style={styles.subtitle}>
                    거래 내역
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={onClose}
                >
                  <Text style={styles.closeText}>✕</Text>
                </TouchableOpacity>
              </View>

              {/* 수입 / 지출 합계 */}
              <View style={styles.summaryContainer}>
                <View style={styles.summaryItem}>
                  <Text style={styles.summaryLabel}>수입</Text>
                  <Text style={styles.incomeAmount}>
                    +{formatAmount(income)}
                  </Text>
                </View>

                <View style={styles.summaryDivider} />

                <View style={styles.summaryItem}>
                  <Text style={styles.summaryLabel}>지출</Text>
                  <Text style={styles.expenseAmount}>
                    -{formatAmount(expense)}
                  </Text>
                </View>
              </View>

              <Text style={styles.sectionTitle}>
                상세 내역
              </Text>

              {loading ? (
                <View style={styles.emptyContainer}>
                  <ActivityIndicator color={BLUE} size="large" />
                  <Text style={styles.emptyText}>
                    거래 내역을 불러오는 중...
                  </Text>
                </View>
              ) : transactions.length === 0 ? (
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyIcon}>📝</Text>
                  <Text style={styles.emptyText}>
                    등록된 거래 내역이 없습니다.
                  </Text>
                </View>
              ) : (
                <ScrollView
                  style={styles.transactionList}
                  showsVerticalScrollIndicator={false}
                >
                  {transactions.map((item) => {
                    const isIncome = item.type === 'income';

                    return (
                      <View
                        key={item.id}
                        style={styles.transactionItem}
                      >
                        <View style={styles.transactionLeft}>
                          <View
                            style={[
                              styles.typeIcon,
                              isIncome
                                ? styles.incomeIcon
                                : styles.expenseIcon,
                            ]}
                          >
                            <Text
                              style={[
                                styles.typeIconText,
                                isIncome
                                  ? styles.incomeAmount
                                  : styles.expenseAmount,
                              ]}
                            >
                              {isIncome ? '+' : '-'}
                            </Text>
                          </View>

                          <View style={styles.transactionInfo}>
                            <Text style={styles.category}>
                              {item.category}
                            </Text>

                            {!!item.memo && (
                              <Text style={styles.memo}>
                                {item.memo}
                              </Text>
                            )}
                          </View>
                        </View>

                        <View style={styles.transactionRight}>
                          <Text
                            style={[
                              styles.transactionAmount,
                              isIncome
                                ? styles.incomeAmount
                                : styles.expenseAmount,
                            ]}
                          >
                            {isIncome ? '+' : '-'}
                            {formatAmount(item.amount)}
                          </Text>

                          <TouchableOpacity
                            style={styles.deleteButton}
                            onPress={() => openDeleteConfirm(item)}
                          >
                            <Text style={styles.deleteButtonText}>
                              삭제
                            </Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    );
                  })}
                </ScrollView>
              )}

              <TouchableOpacity
                style={styles.addButton}
                onPress={() => setShowAddForm(true)}
              >
                <Text style={styles.addButtonText}>
                  + 수입 / 지출 등록
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* 삭제 확인 팝업 */}
        {deleteTarget && (
          <View style={styles.confirmOverlay}>
            <TouchableWithoutFeedback
              onPress={() => {
                if (!deleting) {
                  setDeleteTarget(null);
                }
              }}
            >
              <View style={styles.confirmBackground} />
            </TouchableWithoutFeedback>

            <View style={styles.confirmBox}>
              <Text style={styles.confirmTitle}>
                거래 내역 삭제
              </Text>

              <Text style={styles.confirmMessage}>
                이 거래 내역을 삭제하시겠습니까?
              </Text>

              <View style={styles.confirmItem}>
                <Text style={styles.confirmCategory}>
                  {deleteTarget.category}
                </Text>

                <Text
                  style={[
                    styles.confirmAmount,
                    deleteTarget.type === 'income'
                      ? styles.incomeAmount
                      : styles.expenseAmount,
                  ]}
                >
                  {deleteTarget.type === 'income' ? '+' : '-'}
                  {formatAmount(deleteTarget.amount)}
                </Text>
              </View>

              {!!deleteError && (
                <Text style={styles.deleteError}>
                  {deleteError}
                </Text>
              )}

              <View style={styles.confirmButtons}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  disabled={deleting}
                  onPress={() => setDeleteTarget(null)}
                >
                  <Text style={styles.cancelButtonText}>
                    취소
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.confirmDeleteButton}
                  disabled={deleting}
                  onPress={handleDelete}
                >
                  {deleting ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.confirmDeleteText}>
                      삭제하기
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.58)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  background: {
    ...StyleSheet.absoluteFillObject,
  },
  centerContainer: {
    width: '100%',
    maxWidth: 440,
    maxHeight: '92%',
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 22,
    maxHeight: '100%',
    elevation: 20,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
  },
  formWrapper: {
    height: Math.min(WINDOW_HEIGHT * 0.85, 700),
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  dateTitle: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#263449',
  },
  subtitle: {
    fontSize: 13,
    color: '#8994A5',
    marginTop: 5,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F1F4F8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    fontSize: 17,
    color: '#526174',
  },
  summaryContainer: {
    flexDirection: 'row',
    backgroundColor: '#F6F8FC',
    borderRadius: 16,
    paddingVertical: 17,
    marginBottom: 24,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryDivider: {
    width: 1,
    backgroundColor: '#E1E6EF',
  },
  summaryLabel: {
    fontSize: 13,
    color: '#8994A5',
    marginBottom: 8,
  },
  incomeAmount: {
    color: '#16A34A',
    fontWeight: 'bold',
  },
  expenseAmount: {
    color: '#DC2626',
    fontWeight: 'bold',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#263449',
    marginBottom: 12,
  },
  transactionList: {
    flexGrow: 0,
    flexShrink: 1,
    minHeight: 80,
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: '#EDF1F7',
  },
  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  typeIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  incomeIcon: {
    backgroundColor: '#E8F8EE',
  },
  expenseIcon: {
    backgroundColor: '#FDECEC',
  },
  typeIconText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  transactionInfo: {
    flex: 1,
  },
  category: {
    fontSize: 14,
    fontWeight: '600',
    color: '#263449',
  },
  memo: {
    fontSize: 12,
    color: '#8994A5',
    marginTop: 4,
  },
  transactionRight: {
    alignItems: 'flex-end',
    marginLeft: 8,
  },
  transactionAmount: {
    fontSize: 13,
    fontWeight: 'bold',
  },
  deleteButton: {
    marginTop: 7,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 7,
    backgroundColor: '#FDECEC',
  },
  deleteButtonText: {
    color: '#DC2626',
    fontSize: 12,
    fontWeight: '600',
  },
  emptyContainer: {
    minHeight: 130,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyIcon: {
    fontSize: 30,
    marginBottom: 10,
  },
  emptyText: {
    color: '#8994A5',
    fontSize: 13,
    marginTop: 10,
  },
  addButton: {
    height: 52,
    backgroundColor: BLUE,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },
  confirmOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    zIndex: 10,
  },
  confirmBackground: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  confirmBox: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 22,
    elevation: 25,
  },
  confirmTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#263449',
    textAlign: 'center',
  },
  confirmMessage: {
    fontSize: 13,
    color: '#8994A5',
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 18,
  },
  confirmItem: {
    backgroundColor: '#F6F8FC',
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  confirmCategory: {
    fontSize: 14,
    fontWeight: '600',
    color: '#263449',
  },
  confirmAmount: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  deleteError: {
    color: '#DC2626',
    fontSize: 12,
    marginTop: 12,
    textAlign: 'center',
  },
  confirmButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  cancelButton: {
    flex: 1,
    height: 46,
    borderRadius: 10,
    backgroundColor: '#F1F4F8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#526174',
    fontWeight: '600',
  },
  confirmDeleteButton: {
    flex: 1,
    height: 46,
    borderRadius: 10,
    backgroundColor: '#DC2626',
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmDeleteText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});