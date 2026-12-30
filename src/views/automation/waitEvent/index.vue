<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item :label="$t('automation.waitEvent.waitType')" prop="waitType">
              <el-select v-model="queryParams.waitType" :placeholder="$t('automation.waitEvent.waitType')" clearable style="width: 160px">
                <el-option :label="$t('common.label.approval')" value="APPROVAL" />
                <el-option :label="$t('automation.waitEvent.deviceResponse')" value="DEVICE_RESPONSE" />
                <el-option :label="$t('layout.navbar.message')" value="MESSAGE" />
                <el-option :label="$t('automation.waitEvent.scheduled')" value="SCHEDULE" />
              </el-select>
            </el-form-item>
            <el-form-item :label="$t('common.label.status')" prop="status">
              <el-select v-model="queryParams.status" :placeholder="$t('automation.auto.waitingState_aa0360')" clearable style="width: 140px">
                <el-option :label="$t('automation.common.waiting')" value="WAITING" />
                <el-option :label="$t('automation.waitEvent.resumed')" value="RESUMED" />
                <el-option :label="$t('automation.waitEvent.timedOut')" value="TIMEOUT" />
                <el-option :label="$t('common.message.cancelled')" value="CANCELLED" />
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
        <right-toolbar v-model:show-search="showSearch" @query-table="getList" />
      </template>

      <el-table v-loading="loading" :data="waitEventList" border>
        <el-table-column :label="$t('common.fields.instanceId')" prop="instanceId" min-width="100" />
        <el-table-column :label="$t('automation.waitEvent.waitType')" align="center" width="120" prop="waitType" />
        <el-table-column :label="$t('automation.auto.waitKey_acb154')" prop="waitKey" min-width="180" show-overflow-tooltip />
        <el-table-column :label="$t('common.label.status')" align="center" width="100">
          <template #default="scope">
            <dict-tag :options="waitStatusOptions" :value="scope.row.status" />
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.label.expirationTime')" align="center" width="170" prop="expireTime">
          <template #default="scope">
            <span>{{ proxy?.parseTime(scope.row.expireTime) }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.label.createdAt')" align="center" width="170" prop="createTime">
          <template #default="scope">
            <span>{{ proxy?.parseTime(scope.row.createTime) }}</span>
          </template>
        </el-table-column>
        <el-table-column fixed="right" align="center" :label="$t('common.label.operations')" width="180">
          <template #default="scope">
            <el-button
              v-if="scope.row.status === 'WAITING'"
              link type="success" icon="CircleCheck"
              @click="handleComplete(scope.row)"
            >{{ $t('common.fields.finish') }}</el-button>
            <el-button
              v-if="scope.row.status === 'WAITING'"
              link type="danger" icon="CircleClose"
              @click="handleCancel(scope.row)"
            >{{ $t('common.action.cancel') }}</el-button>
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

<script setup name="AutomationWaitEvent" lang="ts">
import { translateMessage } from '@/utils/i18n';
import { getCurrentInstance, ComponentInternalInstance, reactive, ref, toRefs, computed, onMounted } from 'vue';
import { FormInstance } from 'element-plus';
import { listWaitEvent, completeWaitEvent, cancelWaitEvent } from '@/api/automation/waitEvent';
import { AutoWaitEventQuery, AutoWaitEventVo } from '@/api/automation/waitEvent/types';
import { AUTO_WAIT_STATUS_OPTIONS, resolveDictOptions } from '@/views/automation/options';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { auto_wait_status } = toRefs<any>(proxy?.useDict('auto_wait_status'));
const waitStatusOptions = computed(() => resolveDictOptions(auto_wait_status.value, AUTO_WAIT_STATUS_OPTIONS));

const waitEventList = ref<AutoWaitEventVo[]>([]);
const total = ref(0);
const loading = ref(true);
const showSearch = ref(true);

const queryFormRef = ref<FormInstance>();

const data = reactive<PageData<{}, AutoWaitEventQuery>>({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    waitType: undefined,
    status: undefined,
  },
  rules: {},
});

const { queryParams } = toRefs(data);

/** 查询等待事件列表 */
const getList = async () => {
  loading.value = true;
  try {
    const res = await listWaitEvent(queryParams.value);
    waitEventList.value = (res as any).rows ?? [];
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

/** 完成 */
const handleComplete = async (row: AutoWaitEventVo) => {
  await proxy?.$modal.confirm(translateMessage('automation.waitEvent.completeThisWaitingEvent'));
  await completeWaitEvent(row.id);
  proxy?.$modal.msgSuccess(translateMessage('common.message.completed'));
  await getList();
};

/** 取消 */
const handleCancel = async (row: AutoWaitEventVo) => {
  await proxy?.$modal.confirm(translateMessage('automation.waitEvent.cancelThisWaitingEvent'));
  await cancelWaitEvent(row.id);
  proxy?.$modal.msgSuccess(translateMessage('common.message.cancelled'));
  await getList();
};

onMounted(() => {
  getList();
});
</script>
