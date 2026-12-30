<template>
  <el-dialog :model-value="modelValue" :title="$t('mes.lineLeader.clockIn.centerTitle')" width="1080px" class="workpanel-action-dialog work-center-employee-dialog" append-to-body destroy-on-close :close-on-click-modal="false" @update:model-value="emit('update:modelValue', $event)" @opened="handleOpened">
    <div v-loading="pageLoading" class="work-center-employee-content">
      <div class="work-center-employee-toolbar">
        <span>{{ $t('common.fields.workCenter') }}</span>
        <strong>{{ workCenterLabel }}</strong>
        <span class="time-label">{{ $t('common.fields.clockInTime') }}</span>
        <el-date-picker v-model="actionDateTime" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :clearable="false" :shortcuts="workPanelDateTimeShortcuts" class="action-time-picker" />
        <el-button link type="primary" @click="actionDateTime = now()">{{ $t('mes.lineLeader.clockIn.now') }}</el-button>
        <span class="time-label">{{ $t('common.fields.clockOutTime') }}</span>
        <el-date-picker v-model="offlineDateTime" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :clearable="false" :shortcuts="workPanelDateTimeShortcuts" class="action-time-picker" />
        <el-button link type="primary" @click="offlineDateTime = now()">{{ $t('mes.lineLeader.clockIn.now') }}</el-button>
      </div>

      <div class="work-center-employee-body">
        <section class="online-panel">
          <div class="panel-title">
            <span>
              {{ $t('mes.lineLeader.clockIn.online') }}<em v-if="onlineEmployeeList.length"> ({{ onlineEmployeeList.length }})</em>
            </span>
            <el-button v-if="onlineEmployeeList.length > 1" link type="primary" @click="toggleSelectAllOnline">{{ allOnlineSelected ? $t('mes.lineLeader.clockIn.deselectAllOnline') : $t('mes.lineLeader.clockIn.selectAllOnline') }}</el-button>
          </div>
          <el-input ref="cardInputRef" v-model="employeeCardInput" :placeholder="$t('mes.lineLeader.clockIn.cardHint')" clearable @keyup.enter="handleSwipeOnline">
            <template #prepend>{{ $t('common.fields.employeeNumberAlt') }}</template>
          </el-input>
          <div class="online-employee-list">
            <el-empty v-if="!onlineEmployeeList.length" :description="$t('mes.lineLeader.clockIn.empty')" :image-size="48" />
            <div v-for="item in onlineEmployeeList" :key="item.id" role="button" tabindex="0" class="online-employee-card" :class="{ 'is-selected': isOnlineSelected(item) }" @click="toggleOnlineSelection(item)" @keydown.enter.prevent="toggleOnlineSelection(item)">
              <el-icon>
                <UserFilled />
              </el-icon>
              <div class="online-employee-meta">
                <strong>{{ item.employeeId }}</strong>
                <span>{{ item.employeeName || '-' }}</span>
                <small>{{ formatOnlineTime(item.onLineTime) }}</small>
                <small v-if="item.shopOrder">{{ item.shopOrder }}</small>
              </div>
              <span v-if="isOnlineSelected(item)" class="online-selected-mark">✓</span>
              <button type="button" class="online-card-action" :title="$t('mes.lineLeader.clockIn.choose')" @click.stop="openCommandDialog(item)">⋯</button>
            </div>
          </div>
        </section>

        <section class="favorite-panel">
          <div class="panel-title">
            <span>{{ $t('mes.lineLeader.clockIn.favorites') }}</span>
            <el-button link type="primary" icon="Plus" @click="addFavoriteFromInput">{{ $t('mes.lineLeader.clockIn.addFavorite') }}</el-button>
          </div>
          <el-table :data="employeeFavoriteList" height="360">
            <el-table-column width="48">
              <template #header>
                <el-checkbox
                  :aria-label="$t('mes.lineLeader.clockIn.selectAllOnline')"
                  :model-value="selectableFavoriteIds.length > 0 && selectedFavoriteCount === selectableFavoriteIds.length"
                  :indeterminate="selectedFavoriteCount > 0 && selectedFavoriteCount < selectableFavoriteIds.length"
                  :disabled="!selectableFavoriteIds.length"
                  @change="toggleAllFavorites"
                />
              </template>
              <template #default="{ row }">
                <el-checkbox :model-value="isEmployeeOnline(row.employeeId) || isFavoriteSelected(row)" :disabled="isEmployeeOnline(row.employeeId)" @change="(checked) => handleFavoriteCheckboxChange(row, checked)" />
              </template>
            </el-table-column>
            <el-table-column :label="$t('common.fields.employeeNumberAlt')" prop="employeeId" min-width="110" />
            <el-table-column :label="$t('common.fields.fullName')" prop="employeeName" min-width="90" />
          </el-table>
        </section>
      </div>
    </div>

    <template #footer>
      <el-button class="history-entry" type="primary" plain icon="Clock" :disabled="submitLoading || pageLoading" @click="historyVisible = true">
        {{ $t('mes.lineLeader.clockIn.history') }}
      </el-button>
      <el-button @click="emit('update:modelValue', false)">{{ $t('common.action.close') }}</el-button>
      <el-button type="warning" :disabled="!selectedOnlineBindingIds.length" :loading="submitLoading" @click="handleBatchCancelOnline">
        {{ $t('mes.lineLeader.clockIn.batchCancel') }}<span v-if="selectedOnlineBindingIds.length"> ({{ selectedOnlineBindingIds.length }})</span>
      </el-button>
      <el-button type="danger" :disabled="!selectedOnlineBindingIds.length" :loading="submitLoading" @click="handleBatchOffline">
        {{ $t('mes.lineLeader.clockIn.batchOut') }}<span v-if="selectedOnlineBindingIds.length"> ({{ selectedOnlineBindingIds.length }})</span>
      </el-button>
      <el-button type="primary" :loading="submitLoading" @click="handleOnlineSelected">{{ $t('mes.lineLeader.clockIn.batchIn') }}</el-button>
    </template>
  </el-dialog>

  <EmployeeHistoryDialog
    v-if="historyVisible && modelValue"
    :work-center="resolvedCenter || workCenter"
    :resrce="resrce"
    :today="now().slice(0, 10)"
    @close="historyVisible = false"
    @changed="refreshAfterHistory"
  />

  <el-dialog v-model="commandDialog.visible" :title="commandDialogTitle" width="460px" append-to-body :close-on-click-modal="false">
    <div v-loading="pageLoading">
      <el-radio-group v-model="commandDialog.action" class="command-radio-group">
        <el-radio value="offline">{{ $t('mes.lineLeader.clockIn.out') }}</el-radio>
        <el-radio value="cancel">{{ $t('mes.lineLeader.clockIn.cancel') }}</el-radio>
      </el-radio-group>
      <div v-if="commandDialog.action === 'offline'" class="command-time-row">
        <span>{{ $t('common.fields.clockOutTime') }}</span>
        <el-date-picker v-model="commandDialog.dateTime" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :clearable="false" :shortcuts="workPanelDateTimeShortcuts" />
      </div>
    </div>
    <template #footer>
      <el-button @click="commandDialog.visible = false">{{ $t('common.action.cancel') }}</el-button>
      <el-button type="primary" :loading="submitLoading" @click="confirmEmployeeCommand">{{ $t('common.fields.confirm') }}</el-button>
    </template>
  </el-dialog>

  <el-dialog v-model="conflictDialog.visible" :before-close="closeConflictDialog" :title="$t('mes.lineLeader.clockIn.conflict')" width="900px" append-to-body :close-on-click-modal="false">
    <div v-loading="pageLoading">
      <el-alert type="warning" :closable="false" show-icon class="mb-[12px]" :title="conflictDialog.status?.message || $t('mes.lineLeader.clockIn.conflictHint')" />
      <el-table ref="conflictTableRef" :data="conflictDialog.status?.onlineBindingList || []" @selection-change="handleConflictSelectionChange">
        <el-table-column type="selection" width="48" />
        <el-table-column :label="$t('mes.lineLeader.clockIn.details')" min-width="300">
          <template #default="{ row }">
            {{ formatOnlineBindingDesc(row) }}
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.workCenter')" prop="workCenter" width="100" />
        <el-table-column :label="$t('common.fields.workOrderNumber')" prop="shopOrder" width="130" />
        <el-table-column :label="$t('common.fields.clockInTime')" prop="onLineTime" width="170" />
      </el-table>
    </div>
    <template #footer>
      <el-button @click="closeConflictDialog">{{ $t('common.action.cancel') }}</el-button>
      <el-button type="warning" :loading="submitLoading" @click="confirmConflictOnline('cancel')">{{ $t('mes.lineLeader.clockIn.cancelAndTransfer') }}</el-button>
      <el-button type="primary" :loading="submitLoading" @click="confirmConflictOnline('offline')">{{ $t('mes.lineLeader.clockIn.transfer') }}</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { translateMessage } from '@/utils/i18n';
import { UserFilled } from '@element-plus/icons-vue';
import EmployeeHistoryDialog from './EmployeeHistoryDialog.vue';
import { ElMessage } from 'element-plus';
import { checkEmployeeOnlineStatus, employeeBatchCancelOnline, employeeBatchOffline, employeeBatchOnline, employeeCancelOnline, employeeOffline, employeeOnline, listEmployeeFavorite, listWorkPanelOnlineBindings, saveEmployeeFavorite } from '@/api/mes/workpanel';
import { resolveWorkCenter } from '@/api/mes/workCenter';
import type { WorkCenterEmployeeBindingVO, WorkPanelEmployeeBatchCancelOnlineForm, WorkPanelEmployeeBatchOfflineForm, WorkPanelEmployeeBatchOnlineForm, WorkPanelEmployeeFavoriteVO, WorkPanelEmployeeForm, WorkPanelEmployeeOnlineStatusVO } from '@/api/mes/workpanel/types';
import { workPanelDateTimeShortcuts } from '@/views/mes/workpanel/utils/workPanelDateTimeShortcuts';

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
const conflictTableRef = ref();
const submitLoading = ref(false);
const historyVisible = ref(false);
const refreshAfterHistory = async () => {
  emit('changed');
  await loadDialogData();
};
const loadingCount = ref(0);
const pageLoading = computed(() => loadingCount.value > 0);
const withPageLoading = async <T,>(request: () => Promise<T>): Promise<T> => {
  loadingCount.value += 1;
  try {
    return await request();
  } finally {
    loadingCount.value -= 1;
  }
};
const employeeCardInput = ref('');
const actionDateTime = ref('');
const offlineDateTime = ref('');
const onlineEmployeeList = ref<WorkCenterEmployeeBindingVO[]>([]);
const employeeFavoriteList = ref<EmployeeFavorite[]>([]);
const selectedOnlineBindingIds = ref<Array<string | number>>([]);
const selectedFavoriteIds = ref<string[]>([]);
const selectedConflictBindingIds = ref<Array<string | number>>([]);
const pendingOnlineQueue = ref<WorkPanelEmployeeForm[]>([]);
const pendingConflicts = ref<WorkPanelEmployeeOnlineStatusVO[]>([]);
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
  if (!binding) return translateMessage('mes.lineLeader.clockIn.choose');
  return translateMessage('mes.lineLeader.clockIn.command', { id: binding.employeeId, name: binding.employeeName || '-', time: binding.onLineTime || '-' });
});
const allOnlineSelected = computed(() => onlineEmployeeList.value.length > 0 && selectedOnlineBindingIds.value.length === onlineEmployeeList.value.length);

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
  return binding.shopOrder ? translateMessage('mes.lineLeader.clockIn.onOrder', { ...params, order: binding.shopOrder }) : translateMessage('mes.lineLeader.clockIn.onCenter', params);
};

const buildPayload = (employeeId: string, employeeName?: string, extra?: Partial<WorkPanelEmployeeForm>): WorkPanelEmployeeForm => ({
  workCenter: resolvedCenter.value || props.workCenter,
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
const isOnlineSelected = (item: WorkCenterEmployeeBindingVO) => selectedOnlineBindingIds.value.includes(item.id);
const isFavoriteSelected = (row: EmployeeFavorite) => selectedFavoriteIds.value.includes(normalizeEmployeeId(row.employeeId));

const selectableFavoriteIds = computed(() => {
  const ids = employeeFavoriteList.value.map((row) => normalizeEmployeeId(row.employeeId));
  return [...new Set(ids.filter((id) => id && !isEmployeeOnline(id)))];
});
const selectedFavoriteCount = computed(() => selectableFavoriteIds.value.filter((id) => selectedFavoriteIds.value.includes(id)).length);

const toggleAllFavorites = (checked: unknown) => {
  selectedFavoriteIds.value = checked ? [...selectableFavoriteIds.value] : [];
};

const syncSelection = () => {
  const onlineIds = new Set(onlineEmployeeList.value.map((item) => item.id));
  selectedOnlineBindingIds.value = selectedOnlineBindingIds.value.filter((id) => onlineIds.has(id));
  const favoriteIds = new Set(employeeFavoriteList.value.map((item) => normalizeEmployeeId(item.employeeId)));
  selectedFavoriteIds.value = selectedFavoriteIds.value.filter((id) => favoriteIds.has(id) && !isEmployeeOnline(id));
};

const loadDialogData = async () => {
  const { workCenter, resrce } = props;
  const [center, onlineRes, favoriteRes] = await withPageLoading(() =>
    Promise.all([
      resolvedCenter.value || (resrce ? resolveWorkCenter({ workCenter, resrce }).then(({ data }) => data) : workCenter),
      listWorkPanelOnlineBindings({ workCenter, resrce }),
      listEmployeeFavorite(1)
    ])
  );
  if (resrce !== props.resrce || (!resrce && workCenter !== props.workCenter)) return;
  resolvedCenter.value = center || '';
  onlineEmployeeList.value = onlineRes.data || [];
  employeeFavoriteList.value = (favoriteRes.data || []).map(mapEmployeeFavorite);
  syncSelection();
};

const focusCardInput = () => {
  nextTick(() => cardInputRef.value?.focus?.());
};

const handleOpened = async () => {
  resolvedCenter.value = '';
  onlineEmployeeList.value = [];
  selectedOnlineBindingIds.value = [];
  selectedFavoriteIds.value = [];
  employeeFavoriteList.value = [];
  // 只在首次打开时初始化时间；刷新员工列表或重新打开弹框时保留用户已选择的时间。
  // 之前每次 opened 都重置为当前时间，导致用户选择的上线/下线时间被覆盖。
  if (!actionDateTime.value) actionDateTime.value = now();
  if (!offlineDateTime.value) offlineDateTime.value = now();
  employeeCardInput.value = '';
  pendingOnlineQueue.value = [];
  pendingConflicts.value = [];
  onlineSuccessCount.value = 0;
  await loadDialogData();
  focusCardInput();
};

const handleFavoriteCheckboxChange = (row: EmployeeFavorite, checked: unknown) => {
  const employeeId = normalizeEmployeeId(row.employeeId);
  if (isEmployeeOnline(employeeId)) return;
  const exists = selectedFavoriteIds.value.includes(employeeId);
  if (checked && !exists) {
    selectedFavoriteIds.value.push(employeeId);
  } else if (!checked && exists) {
    selectedFavoriteIds.value = selectedFavoriteIds.value.filter((id) => id !== employeeId);
  }
};

const toggleOnlineSelection = (item: WorkCenterEmployeeBindingVO) => {
  if (submitLoading.value) return;
  const index = selectedOnlineBindingIds.value.indexOf(item.id);
  if (index >= 0) {
    selectedOnlineBindingIds.value.splice(index, 1);
  } else {
    selectedOnlineBindingIds.value.push(item.id);
  }
};

const toggleSelectAllOnline = () => {
  if (submitLoading.value) return;
  selectedOnlineBindingIds.value = allOnlineSelected.value ? [] : onlineEmployeeList.value.map((item) => item.id);
};

const isEmployeeFavorited = (employeeId: string) => employeeFavoriteList.value.some((item) => normalizeEmployeeId(item.employeeId) === normalizeEmployeeId(employeeId));

const addFavorite = async (employee: EmployeeFavorite) => {
  const employeeId = normalizeEmployeeId(employee.employeeId);
  if (!employeeId) return;
  if (isEmployeeFavorited(employeeId)) {
    ElMessage.warning(translateMessage('mes.lineLeader.clockIn.favorited', { id: employeeId }));
    return;
  }
  await withPageLoading(() =>
    saveEmployeeFavorite({
      type: 1,
      content: employeeId,
      description: employee.employeeName || ''
    })
  );
  await loadDialogData();
};

const addFavoriteFromInput = async () => {
  const employeeId = normalizeEmployeeId(employeeCardInput.value);
  if (!employeeId) {
    ElMessage.warning(translateMessage('mes.lineLeader.enterEmployeeNumberFirst'));
    return;
  }
  if (isEmployeeFavorited(employeeId)) {
    ElMessage.warning(translateMessage('mes.lineLeader.clockIn.favorited', { id: employeeId }));
    return;
  }
  try {
    await addFavorite({ employeeId, employeeName: '' });
    ElMessage.success(translateMessage('mes.lineLeader.addedToFavorites'));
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
  await withPageLoading(() => employeeOnline(payload));
  if (isEmployeeFavorited(payload.employeeId)) {
    return;
  }
  try {
    await withPageLoading(() =>
      saveEmployeeFavorite({
        type: 1,
        content: payload.employeeId,
        description: payload.employeeName || ''
      })
    );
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
  pendingOnlineQueue.value = [];
  pendingConflicts.value = [];
  if (successCount > 0) {
    await finishAction(translateMessage('mes.lineLeader.clockIn.batchSuccess', { count: successCount }));
    return;
  }
  await loadDialogData();
  focusCardInput();
};

const openNextConflict = () => {
  while (pendingConflicts.value.length) {
    const status = pendingConflicts.value[0];
    const payload = pendingOnlineQueue.value.find((item) => normalizeEmployeeId(item.employeeId) === normalizeEmployeeId(status.employeeId));
    if (!payload) {
      pendingConflicts.value.shift();
      continue;
    }
    openConflictDialog(status, payload);
    return;
  }
  void finishOnlineQueue();
};

const processOnlineQueue = async () => {
  while (pendingOnlineQueue.value.length) {
    const payload = pendingOnlineQueue.value[0];
    const checkRes = await withPageLoading(() => checkEmployeeOnlineStatus(payload));
    const status = checkRes.data;
    payload.employeeName = status.employeeName || payload.employeeName;

    if (status.onlineStatus === 1 || status.onlineStatus === 2) {
      ElMessage.warning(status.message || translateMessage('mes.lineLeader.clockIn.already', { id: payload.employeeId }));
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
    ElMessage.warning(translateMessage('mes.lineLeader.selectEmployeesToClockIn'));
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

const startBatchOnline = async (payloads: WorkPanelEmployeeForm[]) => {
  if (submitLoading.value || conflictDialog.visible) return;
  if (!payloads.length) {
    ElMessage.warning(translateMessage('mes.lineLeader.selectEmployeesToClockIn'));
    return;
  }
  const payload: WorkPanelEmployeeBatchOnlineForm = {
    workCenter: resolvedCenter.value || props.workCenter,
    resrce: props.resrce,
    employeeIdList: payloads.map((item) => item.employeeId),
    dateTime: actionDateTime.value || now()
  };
  submitLoading.value = true;
  try {
    const res = await withPageLoading(() => employeeBatchOnline(payload));
    const bindings = res.data?.bindings || [];
    onlineSuccessCount.value = bindings.length;
    for (const binding of bindings) {
      if (!isEmployeeFavorited(binding.employeeId)) {
        try {
          await withPageLoading(() =>
            saveEmployeeFavorite({
              type: 1,
              content: binding.employeeId,
              description: binding.employeeName || ''
            })
          );
        } catch {
          /* 收藏失败不阻断批量上线 */
        }
      }
    }
    const messages = res.data?.messages || [];
    messages.forEach((message) => ElMessage.warning(message));
    const conflicts = res.data?.conflicts || [];
    if (conflicts.length) {
      pendingOnlineQueue.value = payloads.filter((item) => conflicts.some((status) => normalizeEmployeeId(status.employeeId) === item.employeeId));
      pendingConflicts.value = conflicts;
      openNextConflict();
      return;
    }
    await finishOnlineQueue();
  } catch {
    pendingOnlineQueue.value = [];
    pendingConflicts.value = [];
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
  const employeeIds = selectedFavoriteIds.value.filter((id) => !isEmployeeOnline(id));
  const payloads = employeeIds.map((id) => {
    const favorite = employeeFavoriteList.value.find((item) => normalizeEmployeeId(item.employeeId) === id);
    return buildPayload(id, favorite?.employeeName);
  });
  await startBatchOnline(payloads);
};

const handleConflictSelectionChange = (rows: WorkCenterEmployeeBindingVO[]) => {
  selectedConflictBindingIds.value = rows.map((item) => item.id);
};

const closeConflictDialog = async () => {
  if (submitLoading.value) return;
  conflictDialog.visible = false;
  await finishOnlineQueue();
};

const confirmConflictOnline = async (mode: 'offline' | 'cancel' = 'offline') => {
  if (submitLoading.value || !conflictDialog.payload) return;
  if (!selectedConflictBindingIds.value.length) {
    ElMessage.warning(translateMessage(mode === 'cancel' ? 'mes.lineLeader.clockIn.selectRecordsToCancel' : 'mes.lineLeader.selectRecordsToClockOut'));
    return;
  }
  submitLoading.value = true;
  try {
    await performOnline({
      ...conflictDialog.payload,
      bindingIdList: [...selectedConflictBindingIds.value],
      cancelBeforeOnline: mode === 'cancel'
    });
    pendingOnlineQueue.value = pendingOnlineQueue.value.filter((item) => normalizeEmployeeId(item.employeeId) !== normalizeEmployeeId(conflictDialog.payload!.employeeId));
    pendingConflicts.value.shift();
    onlineSuccessCount.value += 1;
    conflictDialog.visible = false;
    openNextConflict();
  } catch {
    // 请求层已提示失败，刷新此前已经成功的员工。
    pendingOnlineQueue.value = [];
    pendingConflicts.value = [];
    if (onlineSuccessCount.value) await finishOnlineQueue();
  } finally {
    submitLoading.value = false;
  }
};

const openCommandDialog = (binding: WorkCenterEmployeeBindingVO) => {
  if (submitLoading.value) return;
  commandDialog.binding = binding;
  commandDialog.action = 'offline';
  commandDialog.dateTime = offlineDateTime.value || now();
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
      await withPageLoading(() => employeeCancelOnline(payload));
      await finishAction(translateMessage('mes.lineLeader.clockIn.cancelled', { id: binding.employeeId }));
      return;
    }
    await withPageLoading(() => employeeOffline(payload));
    await finishAction(translateMessage('mes.lineLeader.clockIn.outSuccess', { id: binding.employeeId }));
  } finally {
    submitLoading.value = false;
  }
};

const getSelectedOnlineIds = () => {
  // 保留 /mes/workCenterEmployeeBinding/online-list 返回的列表项 id 原值。
  // 绑定 ID 为雪花 ID，转换成 JS Number 会丢失精度，导致 bindingIdList 变成错误的 ID。
  const ids = [...selectedOnlineBindingIds.value];
  if (!ids.length) {
    ElMessage.warning(translateMessage('mes.lineLeader.clockIn.selectOnlineToBatchOut'));
    return [];
  }
  return ids;
};

const handleBatchCancelOnline = async () => {
  if (submitLoading.value) return;
  const ids = getSelectedOnlineIds();
  if (!ids.length) return;
  const payload: WorkPanelEmployeeBatchCancelOnlineForm = {
    workCenter: resolvedCenter.value || props.workCenter,
    resrce: props.resrce,
    bindingIdList: ids
  };
  submitLoading.value = true;
  try {
    await withPageLoading(() => employeeBatchCancelOnline(payload));
    selectedOnlineBindingIds.value = [];
    await finishAction(translateMessage('mes.lineLeader.clockIn.batchCancelSuccess', { count: ids.length }));
  } finally {
    submitLoading.value = false;
  }
};

const handleBatchOffline = async () => {
  if (submitLoading.value) return;
  const ids = getSelectedOnlineIds();
  if (!ids.length) return;
  const payload: WorkPanelEmployeeBatchOfflineForm = {
    workCenter: resolvedCenter.value || props.workCenter,
    resrce: props.resrce,
    bindingIdList: ids,
    dateTime: offlineDateTime.value || now()
  };
  submitLoading.value = true;
  try {
    await withPageLoading(() => employeeBatchOffline(payload));
    selectedOnlineBindingIds.value = [];
    await finishAction(translateMessage('mes.lineLeader.clockIn.batchOutSuccess', { count: ids.length }));
  } finally {
    submitLoading.value = false;
  }
};

watch(
  () => props.modelValue,
  (visible) => {
    if (!visible) {
      historyVisible.value = false;
      commandDialog.visible = false;
      conflictDialog.visible = false;
      pendingOnlineQueue.value = [];
      pendingConflicts.value = [];
    }
  }
);
</script>

<style scoped>
.history-entry {
  float: left;
  margin-right: auto;
}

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

.panel-title em {
  font-style: normal;
  font-weight: 400;
}

.panel-title :deep(.el-button) {
  font-size: 14px;
  font-weight: 400;
  line-height: 1.5;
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
  position: relative;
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

.online-employee-card.is-selected {
  border-color: #93c5fd;
  background: #eff6ff;
  color: #1d4ed8;
  box-shadow: 0 0 0 1px #93c5fd inset;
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

.online-selected-mark {
  position: absolute;
  right: 8px;
  bottom: 6px;
  font-size: 12px;
  font-weight: 700;
}

.online-card-action {
  position: absolute;
  top: 4px;
  right: 6px;
  padding: 0 4px;
  border: 0;
  background: transparent;
  color: inherit;
  font-size: 14px;
  line-height: 1.4;
  cursor: pointer;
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
