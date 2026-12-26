<template>
  <el-dialog :model-value="modelValue" :title="$t('clockIn.centerTitle')" width="980px" class="workpanel-action-dialog work-center-employee-dialog" append-to-body destroy-on-close :close-on-click-modal="false" @update:model-value="emit('update:modelValue', $event)" @opened="handleOpened">
    <div class="work-center-employee-toolbar">
      <span>{{ $t('fields.workCenter') }}</span>
      <strong>{{ workCenterLabel }}</strong>
      <span class="time-label">{{ $t('fields.clockInTime') }}</span>
      <el-date-picker v-model="actionDateTime" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :clearable="false" class="action-time-picker" />
      <el-button link type="primary" @click="actionDateTime = now()">{{ $t('clockIn.now') }}</el-button>
    </div>

    <div class="work-center-employee-body">
      <section class="online-panel">
        <div class="panel-title">{{ $t('clockIn.online') }}</div>
        <el-input ref="cardInputRef" v-model="employeeCardInput" :placeholder="$t('clockIn.cardHint')" clearable @keyup.enter="handleSwipeOnline">
          <template #prepend>{{ $t('fields.employeeNumberAlt') }}</template>
        </el-input>
        <div class="online-employee-list">
          <el-empty v-if="!onlineEmployeeList.length" :description="$t('clockIn.empty')" :image-size="48" />
          <button v-for="item in onlineEmployeeList" :key="item.id" type="button" class="online-employee-card" @click="openCommandDialog(item)">
            <el-icon>
              <UserFilled />
            </el-icon>
            <div class="online-employee-meta">
              <strong>{{ item.employeeId }}</strong>
              <span>{{ item.employeeName || '-' }}</span>
              <small>{{ formatOnlineTime(item.onLineTime) }}</small>
              <small v-if="item.shopOrder">{{ item.shopOrder }}</small>
            </div>
          </button>
        </div>
      </section>

      <section class="favorite-panel">
        <div class="panel-title">
          <span>{{ $t('clockIn.favorites') }}</span>
          <el-button link type="primary" icon="Plus" @click="addFavoriteFromInput">{{ $t('clockIn.addFavorite') }}</el-button>
        </div>
        <el-table ref="favoriteTableRef" :data="employeeFavoriteList" height="360" @selection-change="handleFavoriteSelectionChange">
          <el-table-column type="selection" width="48" />
          <el-table-column :label="$t('fields.employeeNumberAlt')" prop="employeeId" min-width="110" />
          <el-table-column :label="$t('fields.fullName')" prop="employeeName" min-width="90" />
        </el-table>
      </section>
    </div>

    <template #footer>
      <el-button @click="emit('update:modelValue', false)">{{ $t('common.close') }}</el-button>
      <el-button type="primary" :loading="submitLoading" @click="handleOnlineSelected">{{ $t('clockIn.in') }}</el-button>
    </template>
  </el-dialog>

  <el-dialog v-model="commandDialog.visible" :title="commandDialogTitle" width="460px" append-to-body :close-on-click-modal="false">
    <el-radio-group v-model="commandDialog.action" class="command-radio-group">
      <el-radio value="offline">{{ $t('clockIn.out') }}</el-radio>
      <el-radio value="cancel">{{ $t('clockIn.cancel') }}</el-radio>
    </el-radio-group>
    <div v-if="commandDialog.action === 'offline'" class="command-time-row">
      <span>{{ $t('fields.clockOutTime') }}</span>
      <el-date-picker v-model="commandDialog.dateTime" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :clearable="false" />
    </div>
    <template #footer>
      <el-button @click="commandDialog.visible = false">{{ $t('common.cancel') }}</el-button>
      <el-button type="primary" :loading="submitLoading" @click="confirmEmployeeCommand">{{ $t('fields.confirm') }}</el-button>
    </template>
  </el-dialog>

  <el-dialog v-model="conflictDialog.visible" :before-close="closeConflictDialog" :title="$t('clockIn.conflict')" width="760px" append-to-body :close-on-click-modal="false">
    <el-alert type="warning" :closable="false" show-icon class="mb-[12px]" :title="conflictDialog.status?.message || $t('clockIn.conflictHint')" />
    <el-table ref="conflictTableRef" :data="conflictDialog.status?.onlineBindingList || []" max-height="320" @selection-change="handleConflictSelectionChange">
      <el-table-column type="selection" width="48" />
      <el-table-column :label="$t('clockIn.details')" min-width="420">
        <template #default="{ row }">
          {{ formatOnlineBindingDesc(row) }}
        </template>
      </el-table-column>
      <el-table-column :label="$t('fields.workCenter')" prop="workCenter" width="120" />
      <el-table-column :label="$t('fields.workOrderNumber')" prop="shopOrder" width="140" />
      <el-table-column :label="$t('fields.clockInTime')" prop="onLineTime" min-width="170" />
    </el-table>
    <template #footer>
      <el-button @click="closeConflictDialog">{{ $t('common.cancel') }}</el-button>
      <el-button type="primary" :loading="submitLoading" @click="confirmConflictOnline">{{ $t('clockIn.transfer') }}</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { translateMessage } from '@/utils/i18n';
import { UserFilled } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import { checkEmployeeOnlineStatus, employeeCancelOnline, employeeOffline, employeeOnline, getWorkPanelData, listEmployeeFavorite, saveEmployeeFavorite } from '@/api/mes/workpanel';
import type { WorkCenterEmployeeBindingVO, WorkPanelEmployeeFavoriteVO, WorkPanelEmployeeForm, WorkPanelEmployeeOnlineStatusVO } from '@/api/mes/workpanel/types';

type EmployeeFavorite = {
  id?: string | number;
  employeeId: string;
  employeeName: string;
};

const props = defineProps<{
  modelValue: boolean;
  workCenter?: string;
  resrce?: string;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  changed: [];
}>();

const cardInputRef = ref();
const favoriteTableRef = ref();
const conflictTableRef = ref();
const submitLoading = ref(false);
const employeeCardInput = ref('');
const actionDateTime = ref('');
const onlineEmployeeList = ref<WorkCenterEmployeeBindingVO[]>([]);
const employeeFavoriteList = ref<EmployeeFavorite[]>([]);
const selectedFavoriteRows = ref<EmployeeFavorite[]>([]);
const selectedConflictBindingIds = ref<Array<string | number>>([]);
const pendingOnlineQueue = ref<WorkPanelEmployeeForm[]>([]);
const onlineSuccessCount = ref(0);

const commandDialog = reactive<{
  visible: boolean;
  action: 'offline' | 'cancel';
  dateTime: string;
  binding?: WorkCenterEmployeeBindingVO;
}>({
  visible: false,
  action: 'offline',
  dateTime: ''
});

const conflictDialog = reactive<{
  visible: boolean;
  status?: WorkPanelEmployeeOnlineStatusVO;
  payload?: WorkPanelEmployeeForm;
}>({
  visible: false
});

const resolvedCenter = ref('');
const workCenterLabel = computed(() => resolvedCenter.value || (props.resrce ? '-' : props.workCenter || '-'));
const commandDialogTitle = computed(() => {
  const binding = commandDialog.binding;
  if (!binding) return translateMessage('clockIn.choose');
  return translateMessage('clockIn.command', { id: binding.employeeId, name: binding.employeeName || '-', time: binding.onLineTime || '-' });
});

const now = () => {
  const date = new Date();
  const pad = (value: number) => `${value}`.padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
};

const normalizeEmployeeId = (value?: string) => (value || '').trim().toUpperCase();

const formatOnlineTime = (value?: string) => {
  if (!value) return '-';
  return value.length >= 19 ? value.slice(0, 19) : value;
};

const formatOnlineBindingDesc = (binding: WorkCenterEmployeeBindingVO) => {
  const employeeId = binding.employeeId || '';
  const params = { id: employeeId, time: binding.onLineTime || '-', center: binding.workCenter || '-' };
  return binding.shopOrder
    ? translateMessage('clockIn.onOrder', { ...params, order: binding.shopOrder })
    : translateMessage('clockIn.onCenter', params);
};

const buildPayload = (employeeId: string, employeeName?: string, extra?: Partial<WorkPanelEmployeeForm>): WorkPanelEmployeeForm => ({
  workCenter: props.workCenter,
  resrce: props.resrce,
  employeeId: normalizeEmployeeId(employeeId),
  employeeName: employeeName || '',
  dateTime: actionDateTime.value || now(),
  ...extra
});

const mapEmployeeFavorite = (item: WorkPanelEmployeeFavoriteVO): EmployeeFavorite => ({
  id: item.id,
  employeeId: item.content,
  employeeName: item.description || ''
});

const isEmployeeOnline = (employeeId: string) => onlineEmployeeList.value.some((item) => normalizeEmployeeId(item.employeeId) === normalizeEmployeeId(employeeId));

const syncFavoriteSelection = () => {
  nextTick(() => {
    favoriteTableRef.value?.clearSelection?.();
    employeeFavoriteList.value.forEach((row) => {
      if (isEmployeeOnline(row.employeeId)) {
        favoriteTableRef.value?.toggleRowSelection?.(row, true);
      }
    });
  });
};

const loadDialogData = async () => {
  const [panelRes, favoriteRes] = await Promise.all([
    getWorkPanelData({
      workCenter: props.workCenter,
      resrce: props.resrce
    }),
    listEmployeeFavorite(1)
  ]);
  resolvedCenter.value = panelRes.data?.workCenter || '';
  onlineEmployeeList.value = panelRes.data?.onlineEmployeeList || [];
  employeeFavoriteList.value = (favoriteRes.data || []).map(mapEmployeeFavorite);
  syncFavoriteSelection();
};

const focusCardInput = () => {
  nextTick(() => cardInputRef.value?.focus?.());
};

const handleOpened = async () => {
  resolvedCenter.value = '';
  onlineEmployeeList.value = [];
  selectedFavoriteRows.value = [];
  employeeFavoriteList.value = [];
  actionDateTime.value = now();
  employeeCardInput.value = '';
  pendingOnlineQueue.value = [];
  onlineSuccessCount.value = 0;
  await loadDialogData();
  focusCardInput();
};

const handleFavoriteSelectionChange = (rows: EmployeeFavorite[]) => {
  selectedFavoriteRows.value = rows;
};

const isEmployeeFavorited = (employeeId: string) => employeeFavoriteList.value.some((item) => normalizeEmployeeId(item.employeeId) === normalizeEmployeeId(employeeId));

const addFavorite = async (employee: EmployeeFavorite) => {
  const employeeId = normalizeEmployeeId(employee.employeeId);
  if (!employeeId) return;
  if (isEmployeeFavorited(employeeId)) {
    ElMessage.warning(translateMessage('clockIn.favorited', { id: employeeId }));
    return;
  }
  await saveEmployeeFavorite({
    type: 1,
    content: employeeId,
    description: employee.employeeName || ''
  });
  await loadDialogData();
};

const addFavoriteFromInput = async () => {
  const employeeId = normalizeEmployeeId(employeeCardInput.value);
  if (!employeeId) {
    ElMessage.warning(translateMessage('feedback.enterEmployeeNumberFirst'));
    return;
  }
  if (isEmployeeFavorited(employeeId)) {
    ElMessage.warning(translateMessage('clockIn.favorited', { id: employeeId }));
    return;
  }
  try {
    await addFavorite({ employeeId, employeeName: '' });
    ElMessage.success(translateMessage('feedback.addedToFavorites'));
  } catch {
    /* 请求层已提示 */
  }
};

const finishAction = async (message: string) => {
  ElMessage.success(message);
  employeeCardInput.value = '';
  conflictDialog.visible = false;
  commandDialog.visible = false;
  emit('changed');
  await loadDialogData();
  focusCardInput();
};

const performOnline = async (payload: WorkPanelEmployeeForm) => {
  await employeeOnline(payload);
  if (isEmployeeFavorited(payload.employeeId)) {
    return;
  }
  try {
    await saveEmployeeFavorite({
      type: 1,
      content: payload.employeeId,
      description: payload.employeeName || ''
    });
  } catch {
    /* 收藏失败不阻断上线 */
  }
};

const openConflictDialog = (status: WorkPanelEmployeeOnlineStatusVO, payload: WorkPanelEmployeeForm) => {
  conflictDialog.status = status;
  conflictDialog.payload = payload;
  selectedConflictBindingIds.value = [];
  conflictDialog.visible = true;
  nextTick(() => conflictTableRef.value?.clearSelection?.());
};

const finishOnlineQueue = async () => {
  const successCount = onlineSuccessCount.value;
  onlineSuccessCount.value = 0;
  if (successCount > 0) {
    await finishAction(translateMessage('clockIn.batchSuccess', { count: successCount }));
    return;
  }
  await loadDialogData();
  focusCardInput();
};

const processOnlineQueue = async () => {
  while (pendingOnlineQueue.value.length) {
    const payload = pendingOnlineQueue.value[0];
    const checkRes = await checkEmployeeOnlineStatus(payload);
    const status = checkRes.data;
    payload.employeeName = status.employeeName || payload.employeeName;

    if (status.onlineStatus === 1 || status.onlineStatus === 2) {
      ElMessage.warning(status.message || translateMessage('clockIn.already', { id: payload.employeeId }));
      pendingOnlineQueue.value.shift();
      continue;
    }
    if (status.onlineStatus === 3 || status.onlineStatus === 4) {
      openConflictDialog(status, payload);
      return;
    }
    await performOnline(payload);
    pendingOnlineQueue.value.shift();
    onlineSuccessCount.value += 1;
  }
  await finishOnlineQueue();
};

const startOnlineQueue = async (payloads: WorkPanelEmployeeForm[]) => {
  if (submitLoading.value || conflictDialog.visible) return;
  if (!payloads.length) {
    ElMessage.warning(translateMessage('feedback.selectEmployeesToClockIn'));
    return;
  }
  pendingOnlineQueue.value = payloads;
  onlineSuccessCount.value = 0;
  submitLoading.value = true;
  try {
    await processOnlineQueue();
  } catch {
    // 请求层已提示失败，刷新此前已经成功的员工。
    pendingOnlineQueue.value = [];
    if (onlineSuccessCount.value) await finishOnlineQueue();
  } finally {
    submitLoading.value = false;
  }
};

const handleSwipeOnline = async () => {
  const employeeId = normalizeEmployeeId(employeeCardInput.value);
  if (!employeeId) return;
  employeeCardInput.value = employeeId;
  const favorite = employeeFavoriteList.value.find((item) => normalizeEmployeeId(item.employeeId) === employeeId);
  await startOnlineQueue([buildPayload(employeeId, favorite?.employeeName)]);
};

const handleOnlineSelected = async () => {
  const employeeId = normalizeEmployeeId(employeeCardInput.value);
  if (employeeId) {
    await handleSwipeOnline();
    return;
  }
  const payloads = selectedFavoriteRows.value.filter((item) => !isEmployeeOnline(item.employeeId)).map((item) => buildPayload(item.employeeId, item.employeeName));
  await startOnlineQueue(payloads);
};

const handleConflictSelectionChange = (rows: WorkCenterEmployeeBindingVO[]) => {
  selectedConflictBindingIds.value = rows.map((item) => item.id);
};

const closeConflictDialog = async () => {
  if (submitLoading.value) return;
  conflictDialog.visible = false;
  pendingOnlineQueue.value = [];
  await finishOnlineQueue();
};

const confirmConflictOnline = async () => {
  if (submitLoading.value || !conflictDialog.payload) return;
  if (!selectedConflictBindingIds.value.length) {
    ElMessage.warning(translateMessage('feedback.selectRecordsToClockOut'));
    return;
  }
  submitLoading.value = true;
  try {
    await performOnline({
      ...conflictDialog.payload,
      bindingIdList: [...selectedConflictBindingIds.value]
    });
    pendingOnlineQueue.value.shift();
    onlineSuccessCount.value += 1;
    conflictDialog.visible = false;
    await processOnlineQueue();
  } catch {
    // 请求层已提示失败，刷新此前已经成功的员工。
    pendingOnlineQueue.value = [];
    if (onlineSuccessCount.value) await finishOnlineQueue();
  } finally {
    submitLoading.value = false;
  }
};

const openCommandDialog = (binding: WorkCenterEmployeeBindingVO) => {
  if (submitLoading.value) return;
  commandDialog.binding = binding;
  commandDialog.action = 'offline';
  commandDialog.dateTime = now();
  commandDialog.visible = true;
};

const confirmEmployeeCommand = async () => {
  const binding = commandDialog.binding;
  if (submitLoading.value || !binding) return;
  submitLoading.value = true;
  try {
    const payload = buildPayload(binding.employeeId, binding.employeeName, {
      dateTime: commandDialog.dateTime || now(),
      bindingIdList: [binding.id]
    });
    if (commandDialog.action === 'cancel') {
      await employeeCancelOnline(payload);
      await finishAction(translateMessage('clockIn.cancelled', { id: binding.employeeId }));
      return;
    }
    await employeeOffline(payload);
    await finishAction(translateMessage('clockIn.outSuccess', { id: binding.employeeId }));
  } finally {
    submitLoading.value = false;
  }
};

watch(
  () => props.modelValue,
  (visible) => {
    if (!visible) {
      commandDialog.visible = false;
      conflictDialog.visible = false;
      pendingOnlineQueue.value = [];
    }
  }
);
</script>

<style scoped>
.work-center-employee-toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  margin-bottom: 12px;
  color: #64748b;
}

.work-center-employee-toolbar strong {
  color: #111827;
}

.time-label {
  margin-left: 8px;
}

.action-time-picker {
  width: 220px;
}

.work-center-employee-body {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(280px, 0.9fr);
  gap: 12px;
  min-height: 420px;
}

.online-panel,
.favorite-panel {
  min-width: 0;
  padding: 12px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #fff;
}

.panel-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
  color: #334155;
  font-weight: 600;
}

.online-employee-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
  gap: 10px;
  margin-top: 12px;
  min-height: 260px;
  align-content: start;
}

.online-employee-card {
  display: flex;
  gap: 8px;
  min-width: 0;
  padding: 10px 8px;
  border: 1px solid #dcfce7;
  border-radius: 8px;
  background: #f0fdf4;
  color: #15803d;
  text-align: left;
  cursor: pointer;
}

.online-employee-meta {
  min-width: 0;
}

.online-employee-meta strong,
.online-employee-meta span,
.online-employee-meta small {
  display: block;
  overflow: visible;
  white-space: nowrap;
}

.command-radio-group {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
}

.command-time-row {
  display: flex;
  gap: 10px;
  align-items: center;
  margin-top: 16px;
}

@media (max-width: 900px) {
  .work-center-employee-body {
    grid-template-columns: 1fr;
  }
}
</style>
