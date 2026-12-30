<template>
  <div class="mes-shop-order-report-detail">
    <el-page-header icon="ArrowLeft" @back="emit('back')">
      <template #content>
        <span class="detail-title">{{ $t('common.fields.workOrderNumber') }} {{ shopOrder || '—' }}</span>
        <span class="detail-meta">{{ $t('report.mesShopOrderReportData.reportId') }}{{ reportId }}</span>
        <span v-if="workCenter" class="detail-meta">{{ $t('report.mesShopOrderReportData.workCenter') }}{{ workCenter }}</span>
      </template>
    </el-page-header>

    <el-tabs v-model="activeTab" class="detail-tabs">
      <el-tab-pane name="employee">
        <template #label>
          <span>{{ $t('report.mesShopOrderReportData.employeeClockInDetails') }}</span>
          <el-badge v-if="employeeList.length" :value="employeeList.length" :max="999" class="tab-badge" />
        </template>
        <el-table v-loading="loading" :data="employeeList" border fit height="calc(100vh - 280px)" :empty-text="$t('common.label.noData')">
          <el-table-column :label="$t('common.fields.employeeNumberAlt')" align="center" prop="employeeId" min-width="120" />
          <el-table-column :label="$t('common.fields.employeeName')" align="center" prop="employeeName" min-width="120" />
          <el-table-column :label="$t('common.fields.clockInTime')" align="center" prop="onLineTime" min-width="170">
            <template #default="scope">{{ parseTime(scope.row.onLineTime) }}</template>
          </el-table-column>
          <el-table-column :label="$t('common.fields.clockOutTime')" align="center" prop="offLineTime" min-width="170">
            <template #default="scope">{{ parseTime(scope.row.offLineTime) }}</template>
          </el-table-column>
          <el-table-column :label="$t('common.fields.attendanceDuration')" align="right" prop="duration" min-width="120" />
          <el-table-column :label="$t('common.fields.validityPeriod')" align="right" prop="effectiveDuration" min-width="120" />
          <el-table-column :label="$t('common.fields.operationDuration')" align="right" prop="operationDuration" min-width="120" />
        </el-table>
      </el-tab-pane>

      <el-tab-pane name="abnormal">
        <template #label>
          <span>{{ $t('report.mesShopOrderReportData.reportingExceptions') }}</span>
          <el-badge v-if="abnormalList.length" :value="abnormalList.length" :max="999" class="tab-badge" />
        </template>
        <el-table v-loading="loading" :data="abnormalList" border fit height="calc(100vh - 280px)" :empty-text="$t('common.label.noData')">
          <el-table-column :label="$t('report.common.downtimeStart')" align="center" prop="shutdownStartTime" min-width="170">
            <template #default="scope">{{ parseTime(scope.row.shutdownStartTime) }}</template>
          </el-table-column>
          <el-table-column :label="$t('report.common.downtimeEnd')" align="center" prop="shutdownEndTime" min-width="170">
            <template #default="scope">{{ parseTime(scope.row.shutdownEndTime) }}</template>
          </el-table-column>
          <el-table-column :label="$t('common.label.downtimeReason')" align="center" prop="shutdownReason" min-width="120">
            <template #default="scope">
              <dict-tag :options="mes_shutdown_reason" :value="scope.row.shutdownReason" />
            </template>
          </el-table-column>
          <el-table-column :label="$t('common.label.downtime')" align="right" prop="shutdownDuration" min-width="120" />
          <el-table-column :label="$t('common.label.netDowntime')" align="right" prop="effectiveShutdownDuration" min-width="120" />
        </el-table>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import type { ShopOrderReportAbnormalTimeVO, ShopOrderReportEmployeeVO } from '@/api/report/mesShopOrderReportData';
import { listMesShopOrderReportDataAbnormalTime, listMesShopOrderReportDataEmployee } from '@/api/report/mesShopOrderReportData';

const props = defineProps<{
  reportId: string | number;
  shopOrder?: string;
  workCenter?: string;
}>();

const emit = defineEmits<{ back: [] }>();

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { mes_shutdown_reason } = toRefs<any>(proxy?.useDict('mes_shutdown_reason'));

const activeTab = ref('employee');
const loading = ref(false);
const employeeList = ref<ShopOrderReportEmployeeVO[]>([]);
const abnormalList = ref<ShopOrderReportAbnormalTimeVO[]>([]);

const loadDetail = async () => {
  if (!props.reportId) {
    return;
  }
  loading.value = true;
  try {
    const [employeeRes, abnormalRes] = await Promise.all([listMesShopOrderReportDataEmployee({ reportId: props.reportId }), listMesShopOrderReportDataAbnormalTime({ reportId: props.reportId })]);
    employeeList.value = employeeRes.data || [];
    abnormalList.value = abnormalRes.data || [];
  } finally {
    loading.value = false;
  }
};

watch(
  () => props.reportId,
  () => {
    activeTab.value = 'employee';
    loadDetail();
  },
  { immediate: true }
);
</script>

<style scoped lang="scss">
.mes-shop-order-report-detail {
  padding: 0 4px;

  .detail-title {
    font-weight: 600;
    font-size: 16px;
    margin-right: 16px;
  }

  .detail-meta {
    margin-right: 16px;
    font-size: 13px;
    color: var(--el-text-color-secondary);
  }

  .detail-tabs {
    margin-top: 12px;
  }

  .tab-badge {
    margin-left: 6px;
  }
}
</style>
