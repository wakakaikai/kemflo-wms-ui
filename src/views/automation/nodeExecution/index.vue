<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item :label="$t('automation.nodeExecution.nodeType')" prop="nodeType">
              <el-select v-model="queryParams.nodeType" :placeholder="$t('automation.nodeExecution.nodeType')" clearable style="width: 160px">
                <el-option :label="$t('automation.nodeExecution.condition')" value="CONDITION" />
                <el-option :label="$t('automation.nodeExecution.queryData')" value="DATA_QUERY" />
                <el-option :label="$t('automation.nodeExecution.addData')" value="DATA_CREATE" />
                <el-option :label="$t('automation.auto.httpCall_50c978')" value="HTTP_CALL" />
                <el-option :label="$t('automation.nodeExecution.readDevice')" value="DEVICE_READ" />
                <el-option :label="$t('automation.nodeExecution.requestApproval')" value="APPROVAL_START" />
              </el-select>
            </el-form-item>
            <el-form-item :label="$t('common.label.status')" prop="status">
              <el-select v-model="queryParams.status" :placeholder="$t('automation.auto.executionStatus_141ab8')" clearable style="width: 140px">
                <el-option :label="$t('common.label.pendingExecution')" value="PENDING" />
                <el-option :label="$t('common.label.running')" value="RUNNING" />
                <el-option :label="$t('automation.common.waiting')" value="WAITING" />
                <el-option :label="$t('common.label.success')" value="SUCCESS" />
                <el-option :label="$t('common.label.failed')" value="FAILED" />
                <el-option :label="$t('automation.nodeExecution.skipped')" value="SKIPPED" />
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
        <el-row :gutter="10" align="middle">
          <el-col :span="12">
            <span class="text-md font-bold">{{ $t('automation.auto.nodeExecutionLog_6bd247') }}</span>
            <span v-if="route.query.instanceNo" class="ml-2 text-gray-400">{{ $t('automation.auto.example_12e51d') }} {{ route.query.instanceNo }}</span>
          </el-col>
          <el-col :span="12" class="text-right">
            <el-button icon="Back" @click="goBack">{{ $t('common.action.back') }}</el-button>
            <right-toolbar v-model:show-search="showSearch" @query-table="getList" />
          </el-col>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="nodeExecutionList" border>
        <el-table-column :label="$t('automation.auto.nodeName_3de90b')" prop="nodeName" min-width="150" />
        <el-table-column :label="$t('automation.nodeExecution.nodeType')" align="center" width="120" prop="nodeType" />
        <el-table-column :label="$t('automation.auto.numberOfExecutions_d7c9b8')" align="center" width="90" prop="executionNo">
          <template #default="scope">
            <span>{{ scope.row.executionNo || 0 }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('automation.common.retryCount')" align="center" width="80" prop="retryCount">
          <template #default="scope">
            <span>{{ scope.row.retryCount || 0 }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.label.status')" align="center" width="100">
          <template #default="scope">
            <dict-tag :options="nodeStatusOptions" :value="scope.row.status" />
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.startTime')" align="center" width="170" prop="startTime">
          <template #default="scope">
            <span>{{ proxy?.parseTime(scope.row.startTime) }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.endTime')" align="center" width="170" prop="endTime">
          <template #default="scope">
            <span>{{ proxy?.parseTime(scope.row.endTime) }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('automation.common.elapsedMs')" align="center" width="100" prop="durationMs" />
        <el-table-column :label="$t('automation.common.errorMessage')" prop="errorMessage" min-width="180" show-overflow-tooltip />
        <el-table-column :label="$t('common.label.createdAt')" align="center" width="170" prop="createTime">
          <template #default="scope">
            <span>{{ proxy?.parseTime(scope.row.createTime) }}</span>
          </template>
        </el-table-column>
        <el-table-column fixed="right" align="center" :label="$t('common.label.operations')" width="160">
          <template #default="scope">
            <el-button link type="primary" icon="View" @click="handleViewIO(scope.row)">{{ $t('automation.nodeExecution.viewIo') }}</el-button>
            <el-button
              v-if="scope.row.status === 'FAILED'"
              link type="primary" icon="Refresh"
              @click="handleRetry(scope.row)"
            >{{ $t('common.label.retry') }}</el-button>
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

    <!-- 查看输入输出对话框 -->
    <el-dialog v-model="ioDialog.visible" :title="$t('automation.auto.nodeInputOutput_e7fa7e')" destroy-on-close append-to-body width="800px">
      <el-tabs type="border-card">
        <el-tab-pane :label="$t('automation.auto.input_e88504')">
          <el-input v-model="ioContent.input" type="textarea" :rows="15" readonly :placeholder="$t('automation.auto.noInputData_ce3625')" />
        </el-tab-pane>
        <el-tab-pane :label="$t('automation.auto.output_ded698')">
          <el-input v-model="ioContent.output" type="textarea" :rows="15" readonly :placeholder="$t('automation.auto.noOutputData_85fe3a')" />
        </el-tab-pane>
      </el-tabs>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="ioDialog.visible = false">{{ $t('common.action.close') }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="AutomationNodeExecution" lang="ts">
import { translateMessage } from '@/utils/i18n';
import { getCurrentInstance, ComponentInternalInstance, reactive, ref, toRefs, computed, onMounted } from 'vue';
import { FormInstance } from 'element-plus';
import { listNodeExecution, retryNodeExecution, getNodeExecutionInput, getNodeExecutionOutput } from '@/api/automation/nodeExecution';
import { AutoNodeExecutionQuery, AutoNodeExecutionVo } from '@/api/automation/nodeExecution/types';
import { useRoute, useRouter } from 'vue-router';
import { AUTO_NODE_STATUS_OPTIONS, resolveDictOptions } from '@/views/automation/options';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const route = useRoute();
const router = useRouter();
const { auto_node_status } = toRefs<any>(proxy?.useDict('auto_node_status'));
const nodeStatusOptions = computed(() => resolveDictOptions(auto_node_status.value, AUTO_NODE_STATUS_OPTIONS));

const nodeExecutionList = ref<AutoNodeExecutionVo[]>([]);
const total = ref(0);
const loading = ref(true);
const showSearch = ref(true);

const ioDialog = reactive<DialogOption>({ visible: false, title: '' });
const ioContent = reactive({ input: '', output: '' });
const queryFormRef = ref<FormInstance>();

const data = reactive<PageData<{}, AutoNodeExecutionQuery>>({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    instanceId: route.query.instanceId as string || undefined,
    nodeType: undefined,
    status: undefined,
  },
  rules: {},
});

const { queryParams } = toRefs(data);

/** 查询节点执行列表 */
const getList = async () => {
  loading.value = true;
  try {
    const res = await listNodeExecution(queryParams.value);
    nodeExecutionList.value = (res as any).rows ?? [];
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

/** 返回 */
const goBack = () => {
  router.push({ path: '/automation/instance' });
};

const formatJson = (raw?: string | null) => {
  if (!raw) return '无数据';
  try {
    return JSON.stringify(JSON.parse(raw), null, 2);
  } catch {
    return raw;
  }
};

/** 查看输入输出 */
const handleViewIO = async (row: AutoNodeExecutionVo) => {
  const [inputRes, outputRes] = await Promise.all([
    getNodeExecutionInput(row.id),
    getNodeExecutionOutput(row.id)
  ]);
  ioContent.input = formatJson(inputRes.data);
  ioContent.output = formatJson(outputRes.data);
  ioDialog.title = '节点: ' + (row.nodeName || row.nodeId || row.id);
  ioDialog.visible = true;
};

/** 重试 */
const handleRetry = async (row: AutoNodeExecutionVo) => {
  await proxy?.$modal.confirm(translateMessage('automation.nodeExecution.confirmRetry', { name: row.nodeName || row.id }));
  await retryNodeExecution(row.id);
  proxy?.$modal.msgSuccess(translateMessage('automation.common.retryTriggered'));
  await getList();
};

onMounted(() => {
  getList();
});
</script>
