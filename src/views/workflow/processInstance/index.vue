<template>
  <div class="p-2">
    <el-row :gutter="20">
      <!-- 流程分类树 -->
      <el-col :lg="4" :xs="24" style="">
        <el-card shadow="hover">
          <el-input v-model="categoryName" :placeholder="$t('workflow.auto.pleaseEnterTheProcess_88416e')" prefix-icon="Search" clearable />
          <el-tree
            ref="categoryTreeRef"
            class="mt-2"
            node-key="id"
            :data="categoryOptions"
            :props="{ label: 'label', children: 'children' } as any"
            :expand-on-click-node="false"
            :filter-node-method="filterNode"
            highlight-current
            default-expand-all
            @node-click="handleNodeClick"
          ></el-tree>
        </el-card>
      </el-col>
      <el-col :lg="20" :xs="24">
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
                <el-form-item :label="$t('common.fields.workflowDefinitionCode')" label-width="100" prop="flowCode">
                  <el-input v-model="queryParams.flowCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.workflowDefinitionCode') })" @keyup.enter="handleQuery" />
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
              <el-col :span="1.5">
                <el-button v-hasPermi="['workflow:instance:remove']" type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete">{{ $t('common.action.delete') }}</el-button>
              </el-col>
              <right-toolbar v-model:show-search="showSearch" @query-table="handleQuery"></right-toolbar>
            </el-row>
          </template>
          <el-tabs v-model="tab" @tab-click="changeTab">
            <el-tab-pane name="running" :label="$t('common.label.running')"></el-tab-pane>
            <el-tab-pane name="finish" :label="$t('common.message.completed')"></el-tab-pane>
            <el-table v-loading="loading" border :data="processInstanceList" @selection-change="handleSelectionChange">
              <el-table-column type="selection" width="55" align="center" />
              <el-table-column align="center" type="index" :label="$t('common.fields.sequenceNumber')" width="60"></el-table-column>
              <el-table-column :show-overflow-tooltip="true" prop="businessCode" align="center" :label="$t('common.label.businessCode')"></el-table-column>
              <el-table-column :show-overflow-tooltip="true" prop="businessTitle" align="center" :label="$t('workflow.common.businessTitle')"></el-table-column>
              <el-table-column :show-overflow-tooltip="true" align="center" width="120" :label="$t('common.fields.workflowDefinitionName')">
                <template #default="scope">
                  <span>{{ scope.row.flowName }}v{{ scope.row.version }}</span>
                </template>
              </el-table-column>
              <el-table-column align="center" prop="flowCode" width="120" :label="$t('common.fields.workflowDefinitionCode')"></el-table-column>
              <el-table-column align="center" prop="categoryName" :label="$t('workflow.common.workflowCategories')"></el-table-column>
              <el-table-column align="center" prop="nodeName" :label="$t('common.fields.taskName')"></el-table-column>
              <el-table-column align="center" prop="createByName" :show-overflow-tooltip="true" :label="$t('workflow.common.applicant')"></el-table-column>
              <el-table-column align="center" prop="version" :label="$t('common.fields.versionNumber')" width="90">
                <template #default="scope"> v{{ scope.row.version }}.0</template>
              </el-table-column>
              <el-table-column v-if="tab === 'running'" v-hasPermi="['workflow:instance:active']" align="center" prop="isSuspended" :label="$t('common.label.status')" min-width="70">
                <template #default="scope">
                  <el-tag v-if="!scope.row.isSuspended" type="success">{{ $t('workflow.common.activate') }}</el-tag>
                  <el-tag v-else type="danger">{{ $t('workflow.common.suspend') }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column align="center" :label="$t('workflow.common.workflowStatus')" min-width="80">
                <template #default="scope">
                  <dict-tag :options="wf_business_status" :value="scope.row.flowStatus"></dict-tag>
                </template>
              </el-table-column>
              <el-table-column align="center" prop="createTime" :label="$t('workflow.auto.startTime_201a1c')" width="160"></el-table-column>
              <el-table-column v-if="tab === 'finish'" align="center" prop="updateTime" :label="$t('common.fields.endTime')" width="160"></el-table-column>
              <el-table-column :label="$t('common.label.operations')" align="center" :width="165" fixed="right">
                <template #default="scope">
                  <el-row v-if="tab === 'running'" :gutter="10" class="mb8">
                    <el-col :span="1.5">
                      <el-popover :ref="`popoverRef${scope.$index}`" trigger="click" placement="left" :width="300">
                        <el-input v-model="deleteReason" resize="none" :rows="3" type="textarea" :placeholder="$t('workflow.auto.pleaseEnterTheReason_88c89d')" />
                        <div style="text-align: right; margin: 5px 0px 0px 0px">
                          <el-button size="small" text @click="cancelPopover(scope.$index)">{{ $t('common.action.cancel') }}</el-button>
                          <el-button size="small" type="primary" @click="handleInvalid(scope.row)">{{ $t('common.fields.confirm') }}</el-button>
                        </div>
                        <template #reference>
                          <el-button type="danger" size="small" icon="CircleClose">{{ $t('workflow.processInstance.void') }}</el-button>
                        </template>
                      </el-popover>
                    </el-col>
                    <el-col :span="1.5">
                      <el-button v-hasPermi="['workflow:instance:remove']" type="danger" size="small" icon="Delete" @click="handleDelete(scope.row)">{{ $t('common.action.delete') }}</el-button>
                    </el-col>
                  </el-row>
                  <el-row :gutter="10" class="mb8">
                    <el-col :span="1.5">
                      <el-button v-hasPermi="['workflow:instance:query']" type="primary" size="small" icon="View" @click="handleView(scope.row)">{{ $t('common.fields.view') }}</el-button>
                    </el-col>
                    <el-col :span="1.5">
                      <el-button v-hasPermi="['workflow:instance:variableQuery']" type="primary" size="small" icon="Document" @click="handleInstanceVariable(scope.row)"> {{ $t('workflow.processInstance.variable') }} </el-button>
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
      </el-col>
    </el-row>
    <el-dialog v-if="processDefinitionDialog.visible" v-model="processDefinitionDialog.visible" :title="processDefinitionDialog.title" width="70%">
      <el-table v-loading="loading" :data="processDefinitionHistoryList">
        <el-table-column fixed align="center" type="index" :label="$t('common.fields.sequenceNumber')" width="60"></el-table-column>
        <el-table-column fixed align="center" prop="name" :label="$t('common.fields.workflowDefinitionName')"></el-table-column>
        <el-table-column fixed align="center" prop="nodeName" :label="$t('common.fields.taskName')"></el-table-column>
        <el-table-column align="center" prop="key" :label="$t('workflow.auto.identificationKey_d96636')"></el-table-column>
        <el-table-column align="center" prop="version" :label="$t('common.fields.versionNumber')" width="90">
          <template #default="scope"> v{{ scope.row.version }}.0</template>
        </el-table-column>
        <el-table-column v-hasPermi="['workflow:instance:active']" align="center" prop="suspensionState" :label="$t('common.label.status')" min-width="70">
          <template #default="scope">
            <el-tag v-if="scope.row.suspensionState == 1" type="success">{{ $t('workflow.common.activate') }}</el-tag>
            <el-tag v-else type="danger">{{ $t('workflow.common.suspend') }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column align="center" prop="deploymentTime" :label="$t('workflow.auto.deploymentTime_18a6de')" :show-overflow-tooltip="true"></el-table-column>
      </el-table>
    </el-dialog>
    <!-- 流程变量开始 -->
    <el-dialog v-model="variableVisible" v-if="variableVisible" draggable :title="$t('workflow.auto.processVariables_5e16f3')" width="60%" :close-on-click-modal="false">
      <el-card v-loading="variableLoading">
        <template #header>
          <div class="clearfix">
            <span
              >{{ $t('workflow.auto.processDefinitionName_7db73a') }}<el-tag>{{ processDefinitionName }}</el-tag></span
            >
          </div>
        </template>
        <div class="max-h-500px overflow-y-auto">
          <VueJsonPretty :data="formatToJsonObject(variables)" />
        </div>
      </el-card>
      <el-card v-loading="variableLoading">
        <el-form ref="ruleFormRef" :model="form" :inline="true" :rules="rules" label-width="120px">
          <el-form-item :label="$t('workflow.auto.variableKey_0cf2ce')" prop="key">
            <el-input v-model="form.key" :placeholder="$t('workflow.auto.pleaseEnterTheVariable_fca5b0')" />
          </el-form-item>
          <el-form-item :label="$t('common.label.variableValue')" prop="value">
            <el-input v-model="form.value" :placeholder="$t('common.validation.enterVariableValue')" />
          </el-form-item>
          <el-form-item>
            <el-button v-hasPermi="['workflow:instance:variable']" type="primary" @click="handleVariable(ruleFormRef)">{{ $t('common.fields.confirm') }}</el-button>
          </el-form-item>
        </el-form>
      </el-card>
    </el-dialog>
    <!-- 流程变量结束 -->

    <!-- 申请人 -->
    <UserSelect ref="userSelectRef" :multiple="true" :data="selectUserIds" @confirm-call-back="userSelectCallBack"></UserSelect>
  </div>
</template>

<script setup lang="ts">
import { translateMessage, validationMessage } from '@/utils/i18n';
import {
  pageByRunning,
  pageByFinish,
  deleteByInstanceIds,
  deleteHisByInstanceIds,
  instanceVariable,
  invalid,
  updateVariable
} from '@/api/workflow/instance';
import { categoryTree } from '@/api/workflow/category';
import { CategoryTreeVO } from '@/api/workflow/category/types';
import { FlowInstanceQuery, FlowInstanceVO } from '@/api/workflow/instance/types';
import workflowCommon from '@/api/workflow/workflowCommon';
import { RouterJumpVo } from '@/api/workflow/workflowCommon/types';
import VueJsonPretty from 'vue-json-pretty';
import 'vue-json-pretty/lib/styles.css';
import UserSelect from '@/components/UserSelect/index.vue';
import { ElForm, FormInstance } from 'element-plus';
//审批记录组件
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { wf_business_status } = toRefs<any>(proxy?.useDict('wf_business_status'));
const queryFormRef = ref<ElFormInstance>();
const categoryTreeRef = ref<ElTreeInstance>();
import { ref } from 'vue';
import { UserVO } from '@/api/system/user/types';
const form = ref<Record<string, any>>({
  instanceId: undefined,
  key: undefined,
  value: undefined
});
const ruleFormRef = ref<FormInstance>();
const userSelectRef = ref<InstanceType<typeof UserSelect>>();
// 遮罩层
const loading = ref(true);
// 选中数组
const ids = ref<Array<any>>([]);
// 选中实例id数组
const instanceIds = ref<Array<number | string>>([]);
// 非单个禁用
const single = ref(true);
// 非多个禁用
const multiple = ref(true);
// 显示搜索条件
const showSearch = ref(true);
// 总条数
const total = ref(0);
// 实例id
const instanceId = ref(undefined);

// 流程变量是否显示
const variableVisible = ref(false);
const variableLoading = ref(true);
const variables = ref<string>('');
//流程定义名称
const processDefinitionName = ref();
// 模型定义表格数据
const processInstanceList = ref<FlowInstanceVO[]>([]);
const processDefinitionHistoryList = ref<Array<any>>([]);
const categoryOptions = ref<CategoryOption[]>([]);
const categoryName = ref('');

const processDefinitionDialog = reactive<DialogOption>({
  visible: false,
  title: translateMessage('common.label.workflowDefinitions')
});

type CategoryOption = {
  id: string;
  categoryName: string;
  children?: CategoryOption[];
};

const tab = ref('running');
// 作废原因
const deleteReason = ref('');

//申请人id
const selectUserIds = ref<Array<number | string>>([]);
//申请人选择数量
const userSelectCount = ref(0);
// 查询参数
const queryParams = ref<FlowInstanceQuery>({
  pageNum: 1,
  pageSize: 10,
  nodeName: undefined,
  flowName: undefined,
  flowCode: undefined,
  createByIds: [],
  category: undefined
});

/** 节点单击事件 */
const handleNodeClick = (data: CategoryTreeVO) => {
  queryParams.value.category = data.id;
  if (data.id === '0') {
    queryParams.value.category = '';
  }
  handleQuery();
};
/** 通过条件过滤节点  */
const filterNode = (value: string, data: any) => {
  if (!value) return true;
  return data.categoryName.indexOf(value) !== -1;
};
/** 根据名称筛选部门树 */
watchEffect(
  () => {
    categoryTreeRef.value.filter(categoryName.value);
  },
  {
    flush: 'post' // watchEffect会在DOM挂载或者更新之前就会触发，此属性控制在DOM元素更新后运行
  }
);

/** 查询流程分类下拉树结构 */
const getTreeselect = async () => {
  const res = await categoryTree();
  categoryOptions.value = res.data;
};

/** 搜索按钮操作 */
const handleQuery = () => {
  if ('running' === tab.value) {
    getProcessInstanceRunningList();
  } else {
    getProcessInstanceFinishList();
  }
};
/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value?.resetFields();
  queryParams.value.category = '';
  queryParams.value.pageNum = 1;
  queryParams.value.pageSize = 10;
  queryParams.value.createByIds = [];
  userSelectCount.value = 0;
  handleQuery();
};
// 多选框选中数据
const handleSelectionChange = (selection: FlowInstanceVO[]) => {
  ids.value = selection.map((item: any) => item.id);
  instanceIds.value = selection.map((item: FlowInstanceVO) => item.id);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
};
//分页
const getProcessInstanceRunningList = () => {
  loading.value = true;
  pageByRunning(queryParams.value).then((resp) => {
    processInstanceList.value = resp.rows;
    total.value = resp.total;
    loading.value = false;
  });
};
//分页
const getProcessInstanceFinishList = () => {
  loading.value = true;
  pageByFinish(queryParams.value).then((resp) => {
    processInstanceList.value = resp.rows;
    total.value = resp.total;
    loading.value = false;
  });
};

/** 删除按钮操作 */
const handleDelete = async (row: FlowInstanceVO) => {
  const instanceIdList = row.id || instanceIds.value;
  await proxy?.$modal.confirm(translateMessage('workflow.common.confirmDeletion'));
  loading.value = true;
  if ('running' === tab.value) {
    await deleteByInstanceIds(instanceIdList).finally(() => (loading.value = false));
    getProcessInstanceRunningList();
  } else {
    await deleteHisByInstanceIds(instanceIdList).finally(() => (loading.value = false));
    getProcessInstanceFinishList();
  }
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
};
const changeTab = async (data: string) => {
  processInstanceList.value = [];
  queryParams.value.pageNum = 1;
  if ('running' === data.paneName) {
    getProcessInstanceRunningList();
  } else {
    getProcessInstanceFinishList();
  }
};
/** 作废按钮操作 */
const handleInvalid = async (row: FlowInstanceVO) => {
  await proxy?.$modal.confirm(translateMessage('workflow.processInstance.voidThisDocument'));
  loading.value = true;
  if ('running' === tab.value) {
    const param = {
      id: row.id,
      comment: deleteReason.value
    };
    await invalid(param).finally(() => (loading.value = false));
    getProcessInstanceRunningList();
    proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
  }
};
const cancelPopover = async (index: any) => {
  (proxy?.$refs[`popoverRef${index}`] as any).hide(); //关闭弹窗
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

//查询流程变量
const handleInstanceVariable = async (row: FlowInstanceVO) => {
  instanceId.value = row.id;
  variableLoading.value = true;
  variableVisible.value = true;
  processDefinitionName.value = row.flowName;
  const data = await instanceVariable(row.id);
  variables.value = data.data.variable;
  variableLoading.value = false;
  form.value.instanceId = undefined;
  form.value.key = undefined;
  form.value.value = undefined;
};

/**
 * json转为对象
 * @param data 原始数据
 */
function formatToJsonObject(data: string) {
  try {
    return JSON.parse(data);
  } catch (error) {
    return data;
  }
}

//打开申请人选择
const openUserSelect = () => {
  userSelectRef.value.open();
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
const rules = reactive<Record<string, any>>({
  key: [
    {
      required: true,
      message: validationMessage('common.validation.enterKey'),
      trigger: 'blur'
    }
  ],
  value: [
    {
      required: true,
      message: validationMessage('common.validation.enterVariableValue'),
      trigger: 'blur'
    }
  ]
});

const handleVariable = async (formEl: FormInstance | undefined) => {
  await formEl.validate(async (valid, fields) => {
    if (valid) {
      form.value.instanceId = instanceId.value;
      await proxy?.$modal.confirm(translateMessage('workflow.common.submitNow'));
      await updateVariable(form.value);
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      const data = await instanceVariable(instanceId.value);
      variables.value = data.data.variable;
    }
  });
};

onMounted(() => {
  getProcessInstanceRunningList();
  getTreeselect();
});
</script>
