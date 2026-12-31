<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item :label="$t('automation.auto.eventType_5b2d75')" prop="eventType">
              <el-input v-model="queryParams.eventType" :placeholder="$t('automation.auto.pleaseEnterEventType_1be945')" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('automation.auto.businessType_2268f2')" prop="businessType">
              <el-input v-model="queryParams.businessType" :placeholder="$t('automation.auto.pleaseEnterBusinessType_50b4f3')" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.label.status')" prop="status">
              <el-select v-model="queryParams.status" :placeholder="$t('automation.auto.consumptionStatus_54168e')" clearable style="width: 140px">
                <el-option :label="$t('automation.eventOutbox.pendingConsumption')" value="PENDING" />
                <el-option :label="$t('automation.eventOutbox.consuming')" value="CONSUMING" />
                <el-option :label="$t('automation.eventOutbox.consumed')" value="CONSUMED" />
                <el-option :label="$t('common.label.failed')" value="FAILED" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleQuery">{{ $t('common.action.search') }}</el-button>
              <el-button icon="Refresh" @click="resetQuery">{{ $t('common.action.reset') }}</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </div>
    </transition>

    <el-card shadow="hover">
      <template #header>
        <el-row :gutter="10">
          <el-col :span="1.5">
            <el-button type="primary" plain icon="Refresh" @click="handleBatchRedeliver">{{ $t('automation.eventOutbox.resendSelected') }}</el-button>
          </el-col>
          <right-toolbar v-model:show-search="showSearch" @query-table="getList" />
        </el-row>
      </template>

      <el-table v-loading="loading" :data="eventOutboxList" border @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="50" align="center" />
        <el-table-column :label="$t('common.fields.eventId')" prop="eventId" min-width="160" />
        <el-table-column :label="$t('automation.auto.eventType_5b2d75')" prop="eventType" min-width="140" />
        <el-table-column :label="$t('automation.auto.businessType_2268f2')" align="center" width="120" prop="businessType" />
        <el-table-column :label="$t('common.fields.businessId')" prop="businessId" min-width="140" show-overflow-tooltip />
        <el-table-column :label="$t('common.label.status')" align="center" width="100">
          <template #default="scope">
            <dict-tag :options="outboxStatusOptions" :value="scope.row.status" />
          </template>
        </el-table-column>
        <el-table-column :label="$t('automation.common.retryCount')" align="center" width="80" prop="retryCount" />
        <el-table-column :label="$t('automation.auto.tryAgainNextTime_9084d1')" align="center" width="170" prop="nextRetryTime">
          <template #default="scope">
            <span>{{ proxy?.parseTime(scope.row.nextRetryTime) }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('automation.auto.consumptionTime_528726')" align="center" width="170" prop="consumeTime">
          <template #default="scope">
            <span>{{ proxy?.parseTime(scope.row.consumeTime) }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.label.createdAt')" align="center" width="170" prop="createTime">
          <template #default="scope">
            <span>{{ proxy?.parseTime(scope.row.createTime) }}</span>
          </template>
        </el-table-column>
        <el-table-column fixed="right" align="center" :label="$t('common.label.operations')" width="120">
          <template #default="scope">
            <el-button
              v-if="scope.row.status === 'FAILED' || scope.row.status === 'PENDING'"
              link type="primary" icon="Refresh"
              @click="handleRedeliver(scope.row)"
            >{{ $t('automation.eventOutbox.resend') }}</el-button>
          </template>
        </el-table-column>
      </el-table>

      <pagination
        v-show="total > 0"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        :total="total"
        @pagination="getList"
      />
    </el-card>
  </div>
</template>

<script setup name="AutomationEventOutbox" lang="ts">
import { translateMessage } from '@/utils/i18n';
import { getCurrentInstance, ComponentInternalInstance, reactive, ref, toRefs, computed, onMounted } from 'vue';
import { FormInstance } from 'element-plus';
import { listEventOutbox, redeliverEventOutbox } from '@/api/automation/eventOutbox';
import { AutoEventOutboxQuery, AutoEventOutboxVo } from '@/api/automation/eventOutbox/types';
import { AUTO_OUTBOX_STATUS_OPTIONS, resolveDictOptions } from '@/views/automation/options';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { auto_outbox_status } = toRefs<any>(proxy?.useDict('auto_outbox_status'));
const outboxStatusOptions = computed(() => resolveDictOptions(auto_outbox_status.value, AUTO_OUTBOX_STATUS_OPTIONS));

const eventOutboxList = ref<AutoEventOutboxVo[]>([]);
const total = ref(0);
const loading = ref(true);
const showSearch = ref(true);
const selectedIds = ref<(number | string)[]>([]);

const queryFormRef = ref<FormInstance>();

const data = reactive<PageData<{}, AutoEventOutboxQuery>>({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    eventType: undefined,
    businessType: undefined,
    status: undefined,
  },
  rules: {},
});

const { queryParams } = toRefs(data);

/** 查询事件记录列表 */
const getList = async () => {
  loading.value = true;
  try {
    const res = await listEventOutbox(queryParams.value);
    eventOutboxList.value = (res as any).rows ?? [];
    total.value = (res as any).total ?? 0;
  } finally { loading.value = false; }
};

/** 搜索 */
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
};

/** 重置 */
const resetQuery = () => {
  queryFormRef.value?.resetFields();
  handleQuery();
};

/** 多选 */
const handleSelectionChange = (selection: AutoEventOutboxVo[]) => {
  selectedIds.value = selection.map(s => s.id);
};

/** 重新投递 */
const handleRedeliver = async (row: AutoEventOutboxVo) => {
  await proxy?.$modal.confirm(translateMessage('automation.eventOutbox.redeliverThisEvent'));
  await redeliverEventOutbox(row.id);
  proxy?.$modal.msgSuccess(translateMessage('automation.eventOutbox.redeliveryTriggered'));
  await getList();
};

/** 批量重新投递 */
const handleBatchRedeliver = async () => {
  if (selectedIds.value.length === 0) {
    proxy?.$modal.msgWarning(translateMessage('automation.eventOutbox.selectEventsToRedeliver'));
    return;
  }
  await proxy?.$modal.confirm(translateMessage('automation.eventOutbox.confirmBatchRedeliver', { count: selectedIds.value.length }));
  for (const id of selectedIds.value) {
    await redeliverEventOutbox(id);
  }
  proxy?.$modal.msgSuccess(translateMessage('automation.eventOutbox.batchReDeliverySuccessful'));
  await getList();
};

onMounted(() => {
  getList();
});
</script>
