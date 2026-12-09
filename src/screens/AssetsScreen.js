import { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Modal,
  Alert,
  useWindowDimensions,
} from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import {
  getAssets,
  deleteAsset,
} from '../services/assetService';
import AddAssetScreen from './AddAssetScreen';

const BLUE = '#2878E8';

const ASSET_TYPES = {
  cash: { label: '현금', color: '#2878E8', icon: '₩' },
  bank: { label: '입출금 통장', color: '#54B7A5', icon: '▤' },
  savings: { label: '적금', color: '#F2B45B', icon: '🐷' },
  deposit: { label: '예금', color: '#9275D8', icon: '▣' },
  stock: { label: '주식 / ETF', color: '#E87979', icon: '↗' },
  pension: { label: '연금', color: '#55A6D9', icon: '◈' },
  real_estate: { label: '부동산', color: '#8C9BAF', icon: '⌂' },
  other: { label: '기타 자산', color: '#A4AAB5', icon: '＋' },
};

const DEFAULT_TYPE = ASSET_TYPES.other;

const formatMoney = (amount) =>
  `${Number(amount || 0).toLocaleString('ko-KR')}원`;

export default function AssetsScreen() {
  const { width } = useWindowDimensions();

  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingAsset, setEditingAsset] = useState(null);

  // 삭제 확인 팝업 상태
  const [deletingAsset, setDeletingAsset] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const chartSize = Math.min(Math.max(width - 80, 260), 420);
  const strokeWidth = Math.max(28, chartSize * 0.105);
  const radius = (chartSize - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  useEffect(() => {
    loadAssets();
  }, []);

  // 자산 목록 불러오기
  const loadAssets = async () => {
    try {
      setLoading(true);
      const data = await getAssets();
      setAssets(data || []);
    } catch (error) {
      console.error('자산 조회 실패:', error.message);
      Alert.alert('자산 조회 실패', error.message);
    } finally {
      setLoading(false);
    }
  };

  // 자산 수정 팝업 열기
  const openEditModal = (item) => {
    setEditingAsset(item);
    setShowAddModal(true);
  };

  // 자산 추가 팝업 열기
  const openAddModal = () => {
    setEditingAsset(null);
    setShowAddModal(true);
  };

  // 팝업 닫기
  const closeModal = () => {
    setShowAddModal(false);
    setEditingAsset(null);
  };

  // 삭제 확인 팝업 열기
  const handleDeleteAsset = (item) => {
    setDeletingAsset(item);
    setDeleteError('');
  };

  // 삭제 팝업 닫기
  const closeDeleteModal = () => {
    if (deleting) return;
    setDeletingAsset(null);
    setDeleteError('');
  };

  // 자산 삭제 실행
  const confirmDeleteAsset = async () => {
    if (!deletingAsset || deleting) return;

    try {
      setDeleting(true);
      setDeleteError('');

      await deleteAsset(deletingAsset.id);

      setAssets((prev) =>
        prev.filter((item) => item.id !== deletingAsset.id)
      );

      setDeletingAsset(null);
    } catch (error) {
      console.error('자산 삭제 실패:', error);
      setDeleteError(
        error.message || '자산 삭제 중 오류가 발생했습니다.'
      );
    } finally {
      setDeleting(false);
    }
  };

  const totalAssets = assets.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0
  );

  // 자산 종류별 합계 계산
  const categorySummary = useMemo(() => {
    const grouped = {};

    assets.forEach((item) => {
      const type = ASSET_TYPES[item.type] ? item.type : 'other';

      if (!grouped[type]) {
        grouped[type] = {
          type,
          amount: 0,
          count: 0,
        };
      }

      grouped[type].amount += Number(item.amount || 0);
      grouped[type].count += 1;
    });

    return Object.values(grouped)
      .filter((item) => item.amount > 0)
      .sort((a, b) => b.amount - a.amount);
  }, [assets]);

  // 그래프 조각 계산
  let accumulated = 0;

  const chartSegments = categorySummary.map((item) => {
    const percentage =
      totalAssets > 0 ? item.amount / totalAssets : 0;

    const length = circumference * percentage;

    const segment = {
      ...item,
      percentage,
      length,
      offset: accumulated,
      color: ASSET_TYPES[item.type]?.color || DEFAULT_TYPE.color,
    };

    accumulated += length;

    return segment;
  });

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* 전체 자산 */}
        <View style={styles.totalCard}>
          <View>
            <Text style={styles.eyebrow}>MY ASSETS</Text>
            <Text style={styles.totalTitle}>나의 전체 자산</Text>
          </View>

          <Text style={styles.totalAmount}>
            {formatMoney(totalAssets)}
          </Text>

          <View style={styles.totalFooter}>
            <Text style={styles.totalFooterText}>
              등록된 자산 {assets.length}개
            </Text>
            <Text style={styles.totalFooterText}>
              전체 보유 금액
            </Text>
          </View>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={BLUE} />
            <Text style={styles.loadingText}>
              자산을 불러오는 중이에요.
            </Text>
          </View>
        ) : (
          <>
            {/* 자산 구성 그래프 */}
            <View style={styles.chartCard}>
              <View style={styles.chartHeader}>
                <Text style={styles.chartTitle}>자산 구성</Text>
                <Text style={styles.chartSubtitle}>
                  보유 자산의 종류별 비율
                </Text>
              </View>

              <View
                style={[
                  styles.chartContainer,
                  {
                    width: chartSize,
                    height: chartSize,
                  },
                ]}
              >
                <Svg
                  width={chartSize}
                  height={chartSize}
                  viewBox={`0 0 ${chartSize} ${chartSize}`}
                >
                  <Circle
                    cx={chartSize / 2}
                    cy={chartSize / 2}
                    r={radius}
                    stroke="#EDF1F7"
                    strokeWidth={strokeWidth}
                    fill="none"
                  />

                  {chartSegments.map((segment) => (
                    <Circle
                      key={segment.type}
                      cx={chartSize / 2}
                      cy={chartSize / 2}
                      r={radius}
                      stroke={segment.color}
                      strokeWidth={strokeWidth}
                      strokeDasharray={`${segment.length} ${
                        circumference - segment.length
                      }`}
                      strokeDashoffset={-segment.offset}
                      strokeLinecap="butt"
                      fill="none"
                      rotation="-90"
                      origin={`${chartSize / 2}, ${chartSize / 2}`}
                    />
                  ))}
                </Svg>

                <View
                  style={[
                    styles.chartCenter,
                    {
                      width: chartSize * 0.62,
                    },
                  ]}
                >
                  <Text style={styles.chartCenterLabel}>
                    TOTAL ASSETS
                  </Text>

                  <Text
                    style={[
                      styles.chartCenterAmount,
                      { fontSize: chartSize > 350 ? 25 : 20 },
                    ]}
                  >
                    {formatMoney(totalAssets)}
                  </Text>

                  <Text style={styles.chartCenterCount}>
                    총 {assets.length}개 자산
                  </Text>
                </View>
              </View>

              {categorySummary.length === 0 && (
                <Text style={styles.emptyChartText}>
                  자산을 추가하면 종류별 비율이 표시됩니다.
                </Text>
              )}
            </View>

            {/* 자산별 비중 */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View>
                  <Text style={styles.sectionTitle}>
                    자산별 비중
                  </Text>
                  <Text style={styles.sectionCaption}>
                    종류별 보유 금액과 비율
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.addButton}
                  onPress={openAddModal}
                  activeOpacity={0.8}
                >
                  <Text style={styles.addButtonText}>
                    ＋ 자산 추가
                  </Text>
                </TouchableOpacity>
              </View>

              {categorySummary.length > 0 ? (
                <View style={styles.breakdownCard}>
                  {categorySummary.map((item, index) => {
                    const info =
                      ASSET_TYPES[item.type] || DEFAULT_TYPE;

                    const percentage =
                      totalAssets > 0
                        ? (item.amount / totalAssets) * 100
                        : 0;

                    return (
                      <View key={item.type}>
                        {index > 0 && (
                          <View style={styles.separator} />
                        )}

                        <View style={styles.breakdownRow}>
                          <View
                            style={[
                              styles.categoryDot,
                              { backgroundColor: info.color },
                            ]}
                          />

                          <View style={styles.breakdownInfo}>
                            <Text style={styles.categoryName}>
                              {info.label}
                            </Text>

                            <Text style={styles.categoryCount}>
                              {item.count}개 보유
                            </Text>
                          </View>

                          <View style={styles.breakdownAmountArea}>
                            <Text style={styles.categoryAmount}>
                              {formatMoney(item.amount)}
                            </Text>

                            <Text style={styles.categoryPercentage}>
                              {percentage.toFixed(1)}%
                            </Text>
                          </View>
                        </View>

                        <View style={styles.progressBackground}>
                          <View
                            style={[
                              styles.progressBar,
                              {
                                width: `${percentage}%`,
                                backgroundColor: info.color,
                              },
                            ]}
                          />
                        </View>
                      </View>
                    );
                  })}
                </View>
              ) : (
                <View style={styles.emptyCard}>
                  <Text style={styles.emptyIcon}>₩</Text>
                  <Text style={styles.emptyTitle}>
                    아직 등록된 자산이 없어요.
                  </Text>
                  <Text style={styles.emptyDescription}>
                    통장, 적금, 예금, 주식 등을 추가해 보세요.
                  </Text>
                </View>
              )}
            </View>

            {/* 개별 자산 목록 */}
            {assets.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <View>
                    <Text style={styles.sectionTitle}>
                      내 자산 목록
                    </Text>
                    <Text style={styles.sectionCaption}>
                      등록한 자산 상세 내역
                    </Text>
                  </View>

                  <Text style={styles.assetCount}>
                    {assets.length}개
                  </Text>
                </View>

                <View style={styles.breakdownCard}>
                  {assets.map((item, index) => {
                    const info =
                      ASSET_TYPES[item.type] || DEFAULT_TYPE;

                    return (
                      <View key={item.id}>
                        {index > 0 && (
                          <View style={styles.separator} />
                        )}

                        <View style={styles.assetRow}>
                          <View
                            style={[
                              styles.assetIcon,
                              {
                                backgroundColor: `${info.color}18`,
                              },
                            ]}
                          >
                            <Text
                              style={[
                                styles.assetIconText,
                                { color: info.color },
                              ]}
                            >
                              {info.icon}
                            </Text>
                          </View>

                          <View style={styles.assetInfo}>
                            <Text style={styles.assetName}>
                              {item.name}
                            </Text>

                            <Text style={styles.assetSubtitle}>
                              {item.institution || info.label}
                            </Text>

                            <Text style={styles.assetAmount}>
                              {formatMoney(item.amount)}
                            </Text>
                          </View>

                          <View style={styles.assetActions}>
                            <TouchableOpacity
                              style={styles.editButton}
                              onPress={() => openEditModal(item)}
                              activeOpacity={0.8}
                            >
                              <Text style={styles.editButtonText}>
                                수정
                              </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                              style={styles.deleteButton}
                              onPress={() => handleDeleteAsset(item)}
                              activeOpacity={0.8}
                            >
                              <Text style={styles.deleteButtonText}>
                                삭제
                              </Text>
                            </TouchableOpacity>
                          </View>
                        </View>
                      </View>
                    );
                  })}
                </View>
              </View>
            )}
          </>
        )}
      </ScrollView>

      {/* 자산 추가 / 수정 팝업 */}
      <Modal
        visible={showAddModal}
        transparent={true}
        animationType="fade"
        statusBarTranslucent={true}
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <AddAssetScreen
              key={editingAsset?.id || 'new'}
              editAsset={editingAsset}
              onClose={closeModal}
              onSaved={loadAssets}
            />
          </View>
        </View>
      </Modal>

      {/* 자산 삭제 확인 팝업 */}
      <Modal
        visible={!!deletingAsset}
        transparent={true}
        animationType="fade"
        statusBarTranslucent={true}
        onRequestClose={closeDeleteModal}
      >
        <View style={styles.deleteModalOverlay}>
          <View style={styles.deleteModalCard}>
            <View style={styles.deleteModalIcon}>
              <Text style={styles.deleteModalIconText}>!</Text>
            </View>

            <Text style={styles.deleteModalTitle}>
              자산을 삭제할까요?
            </Text>

            <Text style={styles.deleteModalDescription}>
              "{deletingAsset?.name}" 자산을 삭제합니다.
              {'\n'}
              삭제한 자산은 복구할 수 없습니다.
            </Text>

            {deleteError ? (
              <Text style={styles.deleteErrorText}>
                {deleteError}
              </Text>
            ) : null}

            <View style={styles.deleteModalActions}>
              <TouchableOpacity
                style={styles.deleteCancelButton}
                onPress={closeDeleteModal}
                disabled={deleting}
                activeOpacity={0.8}
              >
                <Text style={styles.deleteCancelText}>취소</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.deleteConfirmButton,
                  deleting && styles.deleteConfirmButtonDisabled,
                ]}
                onPress={confirmDeleteAsset}
                disabled={deleting}
                activeOpacity={0.8}
              >
                {deleting ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text style={styles.deleteConfirmText}>삭제하기</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FB',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 45,
  },

  // 전체 자산
  totalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 23,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E9EEF5',
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: BLUE,
    marginBottom: 7,
  },
  totalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#263449',
  },
  totalAmount: {
    fontSize: 30,
    fontWeight: '800',
    color: '#263449',
    marginTop: 15,
  },
  totalFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#EDF0F5',
    paddingTop: 13,
    marginTop: 18,
  },
  totalFooterText: {
    fontSize: 11,
    color: '#8994A5',
  },

  // 그래프
  chartCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    paddingVertical: 25,
    paddingHorizontal: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E9EEF5',
    marginBottom: 28,
  },
  chartHeader: {
    alignItems: 'center',
    marginBottom: 10,
  },
  chartTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: '#263449',
  },
  chartSubtitle: {
    fontSize: 12,
    color: '#8994A5',
    marginTop: 6,
  },
  chartContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginVertical: 8,
  },
  chartCenter: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chartCenterLabel: {
    fontSize: 10,
    letterSpacing: 1.2,
    fontWeight: '700',
    color: '#8994A5',
  },
  chartCenterAmount: {
    fontWeight: '800',
    color: '#263449',
    marginTop: 9,
    textAlign: 'center',
  },
  chartCenterCount: {
    fontSize: 11,
    color: '#8994A5',
    marginTop: 7,
  },
  emptyChartText: {
    fontSize: 12,
    color: '#8994A5',
    marginTop: 10,
  },

  // 자산별 비중
  section: {
    marginBottom: 28,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#263449',
  },
  sectionCaption: {
    fontSize: 12,
    color: '#8994A5',
    marginTop: 5,
  },
  addButton: {
    backgroundColor: '#EAF2FF',
    paddingHorizontal: 15,
    paddingVertical: 11,
    borderRadius: 11,
  },
  addButtonText: {
    color: BLUE,
    fontSize: 13,
    fontWeight: '700',
  },
  breakdownCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingHorizontal: 17,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: '#E9EEF5',
  },
  breakdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 17,
    paddingBottom: 12,
  },
  categoryDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
    marginRight: 12,
  },
  breakdownInfo: {
    flex: 1,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#263449',
  },
  categoryCount: {
    fontSize: 11,
    color: '#8994A5',
    marginTop: 4,
  },
  breakdownAmountArea: {
    alignItems: 'flex-end',
  },
  categoryAmount: {
    fontSize: 14,
    fontWeight: '700',
    color: '#263449',
  },
  categoryPercentage: {
    fontSize: 12,
    color: '#8994A5',
    marginTop: 4,
  },
  progressBackground: {
    height: 5,
    backgroundColor: '#F0F2F6',
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 15,
  },
  progressBar: {
    height: '100%',
    borderRadius: 5,
  },
  separator: {
    height: 1,
    backgroundColor: '#F0F2F6',
  },

  // 개별 자산
  assetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
  },
  assetIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
  },
  assetIconText: {
    fontSize: 20,
  },
  assetInfo: {
    flex: 1,
    minWidth: 0,
    marginLeft: 12,
  },
  assetName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#263449',
  },
  assetSubtitle: {
    fontSize: 11,
    color: '#8994A5',
    marginTop: 5,
  },
  assetAmount: {
    fontSize: 13,
    fontWeight: '700',
    color: '#263449',
    marginTop: 5,
  },
  assetActions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 8,
    gap: 6,
  },
  editButton: {
    backgroundColor: '#EAF2FF',
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 8,
  },
  editButtonText: {
    color: BLUE,
    fontSize: 12,
    fontWeight: '700',
  },
  deleteButton: {
    backgroundColor: '#FFF0F0',
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 8,
  },
  deleteButtonText: {
    color: '#E05252',
    fontSize: 12,
    fontWeight: '700',
  },
  assetCount: {
    fontSize: 12,
    color: '#8994A5',
  },

  // 빈 화면
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 30,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E9EEF5',
  },
  emptyIcon: {
    fontSize: 35,
    color: BLUE,
    marginBottom: 13,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#263449',
  },
  emptyDescription: {
    fontSize: 12,
    color: '#8994A5',
    marginTop: 8,
    textAlign: 'center',
  },

  // 로딩
  loadingContainer: {
    paddingVertical: 80,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 12,
    color: '#8994A5',
    marginTop: 12,
  },

  // 자산 추가 / 수정 팝업
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 480,
    height: '85%',
    maxHeight: 720,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    overflow: 'hidden',
  },

  // 삭제 확인 팝업
  deleteModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  deleteModalCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 25,
    alignItems: 'center',
  },
  deleteModalIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#FFF0F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 17,
  },
  deleteModalIconText: {
    fontSize: 27,
    fontWeight: '800',
    color: '#E05252',
  },
  deleteModalTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: '#263449',
  },
  deleteModalDescription: {
    fontSize: 13,
    lineHeight: 21,
    color: '#8994A5',
    textAlign: 'center',
    marginTop: 12,
  },
  deleteErrorText: {
    fontSize: 12,
    lineHeight: 18,
    color: '#E05252',
    textAlign: 'center',
    marginTop: 13,
  },
  deleteModalActions: {
    flexDirection: 'row',
    width: '100%',
    gap: 10,
    marginTop: 25,
  },
  deleteCancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 11,
    backgroundColor: '#F1F3F7',
    alignItems: 'center',
  },
  deleteCancelText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#657184',
  },
  deleteConfirmButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 11,
    backgroundColor: '#E05252',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteConfirmButtonDisabled: {
    opacity: 0.65,
  },
  deleteConfirmText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});