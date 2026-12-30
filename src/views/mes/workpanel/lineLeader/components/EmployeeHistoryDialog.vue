<template>
  <el-dialog v-model="visible" :title="$t('mes.lineLeader.clockIn.history') + ' · ' + workCenter" width="min(1120px, 96vw)" append-to-body :close-on-click-modal="false" :close-on-press-escape="!saving" :show-close="!saving" @closed="emit('close')">
    <el-form inline :disabled="saving" @submit.prevent="search(1)">
      <el-form-item :label="$t('common.fields.clockInTime')">
        <el-date-picker v-model="range" type="datetimerange" value-format="YYYY-MM-DD HH:mm:ss" :default-time="defaultTimes" :start-placeholder="$t('common.fields.startTime')" :end-placeholder="$t('common.fields.endTime')" :clearable="false" />
      </el-form-item>
      <el-form-item :label="$t('common.fields.employeeNumberAlt')">
        <el-input v-model.trim="employeeId" clearable style="width: 150px" />
      </el-form-item>
      <el-form-item>
        <el-button native-type="submit" type="primary" icon="Search" :loading="loading">{{ $t('common.action.search') }}</el-button>
      </el-form-item>
    </el-form>
    <el-alert :title="$t('mes.lineLeader.clockIn.historyHint')" type="info" show-icon :closable="false" class="mb-3" />
    <el-table v-loading="loading || saving" :data="rows" row-key="id" border stripe max-height="48vh" @selection-change="selectRows">
      <el-table-column type="selection" width="46" :selectable="selectable" />
      <el-table-column prop="employeeId" :label="$t('common.fields.employeeNumberAlt')" min-width="112" />
      <el-table-column prop="employeeName" :label="$t('common.fields.fullName')" min-width="112" show-overflow-tooltip />
      <el-table-column prop="onLineTime" :label="$t('common.fields.clockInTime')" width="180" />
      <el-table-column prop="offLineTime" :label="$t('common.fields.clockOutTime')" width="180">
        <template #default="{ row }">{{ row.offLineTime || '—' }}</template>
      </el-table-column>
      <el-table-column prop="resrce" :label="$t('common.fields.workCenter')" min-width="108" show-overflow-tooltip />
      <el-table-column :label="$t('common.label.status')" min-width="120">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : row.status === 2 ? 'info' : 'danger'">
            {{ $t(row.status === 1 ? 'mes.lineLeader.clockIn.in' : row.status === 2 ? 'mes.lineLeader.clockIn.out' : 'mes.lineLeader.clockIn.historyCancelled') }}
          </el-tag>
        </template>
      </el-table-column>
    </el-table>
    <template #footer>
      <div class="history-footer">
        <el-pagination :current-page="page" :page-size="pageSize" :total="total" :disabled="loading || saving" layout="total, prev, pager, next" @current-change="search" />
        <div>
          <el-button :disabled="saving" @click="visible = false">{{ $t('common.action.close') }}</el-button>
          <el-button v-hasPermi="['mes:workCenterEmployeeBinding:edit']" type="warning" :disabled="!selected.length || loading" :loading="saving" @click="cancelSelected"> {{ $t('mes.lineLeader.clockIn.batchCancel') }} ({{ selected.length }}) </el-button>
        </div>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { cancelEmployeeHistory, listEmployeeHistory, type EmployeeHistoryQuery } from '@/api/mes/workpanel';
import type { WorkCenterEmployeeBindingVO } from '@/api/mes/workpanel/types';
import { translateMessage as t } from '@/utils/i18n';

const props = defineProps<{ workCenter?: string; resrce?: string; today: string }>();
const emit = defineEmits<{ close: []; changed: [] }>();
const visible = ref(true);
const range = ref<[string, string]>([props.today + ' 00:00:00', props.today + ' 23:59:59']);
const defaultTimes: [Date, Date] = [new Date(2000, 0, 1), new Date(2000, 0, 1, 23, 59, 59)];
const employeeId = ref('');
const loading = ref(false);
const saving = ref(false);
const rows = ref<WorkCenterEmployeeBindingVO[]>([]);
const selected = ref<WorkCenterEmployeeBindingVO[]>([]);
const page = ref(1);
const pageSize = 20;
const total = ref(0);
let revision = 0;
let loadedQuery: EmployeeHistoryQuery | undefined;

const selectable = (row: WorkCenterEmployeeBindingVO) => row.cancellable === true;
const selectRows = (items: WorkCenterEmployeeBindingVO[]) => {
  selected.value = items.filter(selectable);
};

const clearResults = () => {
  revision++;
  loadedQuery = undefined;
  rows.value = [];
  selected.value = [];
  loading.value = false;
};

watch(
  [range, employeeId, () => props.workCenter, () => props.resrce],
  () => {
    clearResults();
    page.value = 1;
    total.value = 0;
  },
  { deep: true }
);

const search = async (pageNum: number) => {
  if (!range.value?.[0] || !range.value[1] || range.value[0] > range.value[1]) {
    ElMessage.warning(t('mes.lineLeader.clockIn.historyRange'));
    return;
  }
  clearResults();
  const current = revision;
  const query = {
    workCenter: props.workCenter,
    resrce: props.resrce,
    startTime: range.value[0],
    endTime: range.value[1],
    employeeId: employeeId.value.toUpperCase(),
    pageNum,
    pageSize
  };
  loading.value = true;
  try {
    const result = await listEmployeeHistory(query);
    if (revision !== current) return;
    if (!Array.isArray(result.rows)) {
      ElMessage.error(result.msg || t('common.message.failed'));
      return;
    }
    loadedQuery = query;
    rows.value = result.rows;
    total.value = result.total;
    page.value = pageNum;
  } catch {
    // 请求拦截器已展示失败原因，旧查询结果不可继续操作。
    if (revision === current) total.value = 0;
  } finally {
    if (revision === current) loading.value = false;
  }
};

const cancelSelected = async () => {
  if (saving.value || loading.value || !loadedQuery || !selected.value.length) return;
  const query = loadedQuery;
  const bindingIdList = selected.value.map((row) => row.id);
  const confirmed = await ElMessageBox.confirm(t('mes.lineLeader.clockIn.historyConfirm', { center: query.workCenter || '', count: bindingIdList.length }), t('mes.lineLeader.clockIn.batchCancel'), { type: 'warning', confirmButtonText: t('common.action.confirm'), cancelButtonText: t('common.action.cancel') }).then(
    () => true,
    () => false
  );
  if (!confirmed || query !== loadedQuery || !visible.value) return;
  saving.value = true;
  try {
    const result = await cancelEmployeeHistory({ ...query, bindingIdList });
    if (Number(result.data) !== bindingIdList.length) {
      ElMessage.error(result.msg || t('common.message.failed'));
      return;
    }
    ElMessage.success(t('mes.lineLeader.clockIn.historySuccess', { count: result.data }));
    emit('changed');
  } catch {
    // 记录状态可能已经改变，失败后同样重新查询。
  } finally {
    saving.value = false;
    await search(page.value);
  }
};

onMounted(() => search(1));
</script>

<style scoped>
.history-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}
</style>
