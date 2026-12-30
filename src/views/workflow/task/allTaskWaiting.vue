<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form v-show="showSearch" ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item>
              <el-badge :value="userSelectCount" :max="10" class="item">
                <el-button type="primary" @click="openUserSelect">{{ $t('workflow.common.selectApplicant') }}</el-button>
              </el-badge>
            </el-form-item>
            <el-form-item :label="$t('common.fields.taskName')" prop="nodeName">
              <el-input v-model="queryParams.nodeName" :placeholder="$t('common.message.enter', { field: $t('common.fields.taskName') })" @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.workflowDefinitionName')" label-width="100" prop="flowName">
              <el-input v-model="queryParams.flowName" :placeholder="$t('common.message.enter', { field: $t('common.fields.workflowDefinitionName') })" @keyup.enter="handleQuery" />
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
        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5" v-if="tab === 'waiting'">
            <el-button class="todo-action-btn todo-action-btn--primary" type="primary" plain icon="Edit" :disabled="multiple" @click="handleUserOpen()"
              >{{ $t('workflow.auto.changeHandler_fe6c28') }} </el-button>
            <el-button class="todo-action-btn todo-action-btn--warning" type="warning" plain icon="Bell" :disabled="multiple" @click="handleUrgeTaskOpen()"
              >{{ $t('workflow.auto.remind_187ba8') }} </el-button>
          </el-col>
          <right-toolbar v-model:show-search="showSearch" @query-table="handleQuery"></right-toolbar>
        </el-row>
      </template>
      <el-tabs v-model="tab" @tab-click="changeTab">
        <el-tab-pane name="waiting" :label="$t('workflow.task.pendingTasks')"> </el-tab-pane>
        <el-tab-pane name="finish" :label="$t('workflow.auto.completedTasks_2f7267')"> </el-tab-pane>
        <el-table v-loading="loading" border :data="taskList" @selection-change="handleSelectionChange">
          <el-table-column type="selection" width="55" align="center" />
          <el-table-column align="center" type="index" :label="$t('common.fields.sequenceNumber')" width="60"></el-table-column>
          <el-table-column :show-overflow-tooltip="true" prop="businessCode" align="center" :label="$t('common.label.businessCode')"></el-table-column>
          <el-table-column :show-overflow-tooltip="true" prop="businessTitle" align="center" :label="$t('workflow.common.businessTitle')"></el-table-column>
          <el-table-column :show-overflow-tooltip="true" prop="flowName" align="center" width="120" :label="$t('common.fields.workflowDefinitionName')"></el-table-column>
          <el-table-column align="center" prop="flowCode" width="120" :label="$t('common.fields.workflowDefinitionCode')"></el-table-column>
          <el-table-column align="center" prop="categoryName" :label="$t('workflow.common.workflowCategories')"></el-table-column>
          <el-table-column align="center" prop="version" :label="$t('common.fields.versionNumber')" width="90">
            <template #default="scope"> v{{ scope.row.version }}.0</template>
          </el-table-column>
          <el-table-column align="center" prop="nodeName" :show-overflow-tooltip="true" :label="$t('common.fields.taskName')"></el-table-column>
          <el-table-column align="center" prop="createByName" :show-overflow-tooltip="true" :label="$t('workflow.common.applicant')"></el-table-column>
          <el-table-column align="center" :label="$t('workflow.common.assignee')">
            <template #default="scope">
              <template v-if="tab === 'waiting'">
                <template v-if="scope.row.assigneeNames">
                  <el-tag v-for="(name, index) in scope.row.assigneeNames.split(',')" :key="index" type="success">
                    {{ name }}
                  </el-tag>
                </template>
                <template v-else>
                  <el-tag type="success"> {{ $t('workflow.common.none') }}</el-tag>
                </template>
              </template>
              <template v-else>
                <el-tag type="success"> {{ scope.row.approveName }}</el-tag>
              </template>
            </template>
          </el-table-column>
          <el-table-column align="center" :label="$t('workflow.common.workflowStatus')" prop="flowStatus" min-width="70">
            <template #default="scope">
              <dict-tag :options="wf_business_status" :value="scope.row.flowStatus"></dict-tag>
            </template>
          </el-table-column>
          <el-table-column v-if="tab === 'finish'" align="center" :label="$t('common.label.taskStatus')" prop="flowTaskStatus" min-width="70">
            <template #default="scope">
              <dict-tag :options="wf_task_status" :value="scope.row.flowTaskStatus"></dict-tag>
            </template>
          </el-table-column>
          <el-table-column align="center" prop="createTime" :label="$t('common.label.createdAt')" width="160"></el-table-column>
          <el-table-column :label="$t('common.label.operations')" align="center" :width="tab === 'finish' ? '88' : '188'">
            <template #default="scope">
              <el-row :gutter="10" class="mb8">
                <el-col :span="1.5" v-if="tab === 'waiting' || tab === 'finish'">
                  <el-button type="primary" size="small" icon="View" @click="handleView(scope.row)">{{ $t('common.fields.view') }}</el-button>
                </el-col>
                <el-col :span="1.5" v-if="tab === 'waiting'">
                  <el-button type="primary" size="small" icon="Setting" @click="handleMeddle(scope.row)">{{ $t('workflow.common.interveneInWorkflow') }} </el-button>
                </el-col>
              </el-row>
            </template>
          </el-table-column>
        </el-table>
        <pagination
          v-show="total > 0"
          v-model:page="queryParams.pageNum"
          v-model:limit="queryParams.pageSize"
          :total="total"
          @pagination="handleQuery"
        />
      </el-tabs>
    </el-card>
    <!-- 选人组件 -->
    <UserSelect ref="userSelectRef" :multiple="userMultiple" @confirm-call-back="submitCallback"></UserSelect>
    <!-- 流程干预组件 -->
    <processMeddle ref="processMeddleRef" @submitCallback="getWaitingList"></processMeddle>
    <!-- 申请人 -->
    <UserSelect ref="applyUserSelectRef" :multiple="true" :data="selectUserIds" @confirm-call-back="userSelectCallBack"></UserSelect>
    <!-- 流程干预组件 -->
    <messageType ref="messageTypeRef" @submitCallback="handleUserTask"></messageType>
  </div>
</template>

<script setup lang="ts">
import { translateMessage } from '@/utils/i18n';
import { pageByAllTaskWait, pageByAllTaskFinish, updateAssignee, urgeTask } from '@/api/workflow/task';
import UserSelect from '@/components/UserSelect';
import { TaskQuery } from '@/api/workflow/task/types';
import workflowCommon from '@/api/workflow/workflowCommon';
import { RouterJumpVo } from '@/api/workflow/workflowCommon/types';
import processMeddle from '@/components/Process/processMeddle';
import messageType from '@/components/Process/MessageType';
import { UserVO } from '@/api/system/user/types';
import { TabsPaneContext } from 'element-plus';
//选人组件
const userSelectRef = ref<InstanceType<typeof UserSelect>>();
//流程干预组件
const processMeddleRef = ref<InstanceType<typeof processMeddle>>();
//选人组件
const applyUserSelectRef = ref<InstanceType<typeof UserSelect>>();
//消息组件
const messageTypeRef = ref<InstanceType<typeof messageType>>();
const queryFormRef = ref<ElFormInstance>();
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { wf_business_status } = toRefs<any>(proxy?.useDict('wf_business_status'));
const { wf_task_status } = toRefs<any>(proxy?.useDict('wf_task_status'));
// 遮罩层
const loading = ref(true);
// 选中数组
const ids = ref<Array<any>>([]);
// 非单个禁用
const single = ref(true);
// 非多个禁用
const multiple = ref(true);
const userMultiple = ref(false);
// 显示搜索条件
const showSearch = ref(true);
// 总条数
const total = ref(0);
// 模型定义表格数据
const taskList = ref([]);
const buttonType = ref('');
//申请人id
const selectUserIds = ref<Array<number | string>>([]);
//申请人选择数量
const userSelectCount = ref(0);
// 查询参数
const queryParams = ref<TaskQuery>({
  pageNum: 1,
  pageSize: 10,
  nodeName: undefined,
  flowName: undefined,
  flowCode: undefined,
  createByIds: []
});
const tab = ref('waiting');

/** 搜索按钮操作 */
const handleQuery = () => {
  if ('waiting' === tab.value) {
    getWaitingList();
  } else {
    getFinishList();
  }
};
/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value?.resetFields();
  queryParams.value.pageNum = 1;
  queryParams.value.pageSize = 10;
  queryParams.value.createByIds = [];
  userSelectCount.value = 0;
  selectUserIds.value = [];
  handleQuery();
};
// 多选框选中数据
const handleSelectionChange = (selection: any) => {
  ids.value = selection.map((item: any) => item.id);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
};
const changeTab = async (data: TabsPaneContext) => {
  taskList.value = [];
  queryParams.value.pageNum = 1;
  if ('waiting' === data.paneName) {
    getWaitingList();
  } else {
    getFinishList();
  }
};
//分页
const getWaitingList = () => {
  loading.value = true;
  pageByAllTaskWait(queryParams.value).then((resp) => {
    taskList.value = resp.rows;
    total.value = resp.total;
    loading.value = false;
  });
};
const getFinishList = () => {
  loading.value = true;
  pageByAllTaskFinish(queryParams.value).then((resp) => {
    taskList.value = resp.rows;
    total.value = resp.total;
    loading.value = false;
  });
};
// 打开催办
const handleUrgeTaskOpen = () => {
  messageTypeRef.value.open();
};
//打开修改选人
const handleUserOpen = () => {
  userSelectRef.value.open();
};

//打开修改选人
const handleUserTask = async (data) => {
  await proxy?.$modal.confirm(translateMessage('workflow.common.submitNow'));
  data.taskIdList = ids.value;
  await urgeTask(data);
  messageTypeRef.value.close();
  proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
  handleQuery();
};
//修改办理人
const submitCallback = async (data) => {
  if (data && data.length > 0) {
    await proxy?.$modal.confirm(translateMessage('workflow.common.submitNow'));
    loading.value = true;
    await updateAssignee(ids.value, data[0].userId);
    handleQuery();
    proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
  } else {
    proxy?.$modal.msgWarning(translateMessage('workflow.common.selectAUser'));
  }
};
/** 查看按钮操作 */
const handleView = (row) => {
  const routerJumpVo = reactive<RouterJumpVo>({
    businessId: row.businessId,
    taskId: row.id,
    type: 'view',
    formCustom: row.formCustom,
    formPath: row.formPath
  });
  workflowCommon.routerJump(routerJumpVo, proxy);
};
const handleMeddle = (row) => {
  processMeddleRef.value.open(row.id);
};
//打开申请人选择
const openUserSelect = () => {
  applyUserSelectRef.value.open();
};
//确认选择申请人
const userSelectCallBack = (data: UserVO[]) => {
  userSelectCount.value = 0;
  selectUserIds.value = [];
  queryParams.value.createByIds = [];

  if (data && data.length > 0) {
    userSelectCount.value = data.length;
    selectUserIds.value = data.map((item) => item.userId);
    queryParams.value.createByIds = selectUserIds.value;
  }
};
onMounted(() => {
  getWaitingList();
});
</script>

<style lang="scss" scoped>
.todo-action-btn {
  height: 32px;
  padding: 0 14px;
  border-radius: var(--app-radius-md);
  font-weight: 600;
  --el-button-bg-color: var(--el-fill-color-lighter);
  --el-button-border-color: var(--el-border-color-light);
  --el-button-text-color: var(--el-text-color-regular);
  --el-button-hover-bg-color: var(--el-fill-color-light);
  --el-button-hover-border-color: var(--el-border-color);
}

.todo-action-btn--primary {
  --el-button-text-color: var(--el-color-primary);
  --el-button-border-color: var(--el-color-primary-light-5);
  --el-button-bg-color: var(--el-color-primary-light-9);
  --el-button-hover-bg-color: var(--el-color-primary-light-8);
  --el-button-hover-border-color: var(--el-color-primary-light-5);
}

.todo-action-btn--warning {
  --el-button-text-color: var(--el-color-warning);
  --el-button-border-color: var(--el-color-warning-light-5);
  --el-button-bg-color: var(--el-color-warning-light-9);
  --el-button-hover-bg-color: var(--el-color-warning-light-8);
  --el-button-hover-border-color: var(--el-color-warning-light-5);
}

:global(html.dark) {
  .todo-action-btn {
    --el-button-bg-color: rgba(148, 163, 184, 0.12);
    --el-button-border-color: rgba(148, 163, 184, 0.3);
    --el-button-text-color: var(--el-text-color-regular);
    --el-button-hover-bg-color: rgba(148, 163, 184, 0.2);
    --el-button-hover-border-color: rgba(148, 163, 184, 0.45);
  }

  .todo-action-btn--primary {
    --el-button-bg-color: rgba(99, 113, 150, 0.14);
    --el-button-border-color: rgba(99, 113, 150, 0.45);
    --el-button-text-color: #c4cfdd;
    --el-button-hover-bg-color: rgba(99, 113, 150, 0.22);
    --el-button-hover-border-color: rgba(99, 113, 150, 0.65);
  }

  .todo-action-btn--warning {
    --el-button-bg-color: rgba(214, 149, 59, 0.16);
    --el-button-border-color: rgba(214, 149, 59, 0.55);
    --el-button-text-color: #ffe6bb;
    --el-button-hover-bg-color: rgba(214, 149, 59, 0.24);
    --el-button-hover-border-color: rgba(214, 149, 59, 0.75);
  }
}
</style>
