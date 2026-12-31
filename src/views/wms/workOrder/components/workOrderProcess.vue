<template>
  <div class="p-2">
    <el-card shadow="never">
      <template #header>
        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5">
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['wms:workOrderProcess:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['wms:workOrderProcess:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['wms:workOrderProcess:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['wms:workOrderProcess:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" :columns="columns" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="workOrderProcessList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column v-if="columns[0].visible" :label="$t('common.fields.workOrderNumber')" align="center" prop="workOrderNo" fixed="left" min-width="130" />
        <el-table-column v-if="columns[1].visible" :label="$t('common.fields.operation')" align="center" prop="process" fixed="left" />
        <el-table-column v-if="columns[2].visible" :label="$t('common.fields.operationDescription')" align="center" prop="processShortDesc" show-overflow-tooltip fixed="left" min-width="120" />
        <el-table-column v-if="columns[3].visible" :label="$t('wms.common.controlCode')" align="center" prop="controlCode" />
        <el-table-column v-if="columns[4].visible" :label="$t('common.fields.routing')" align="center" prop="router" />
        <el-table-column v-if="columns[5].visible" :label="$t('common.fields.workCenter')" align="center" prop="workCenter" />
        <el-table-column v-if="columns[6].visible" :label="$t('common.fields.plannedProductionStartDate')" align="center" prop="plannedStartDate" width="180" />
        <el-table-column v-if="columns[7].visible" :label="$t('common.fields.plannedCompletionDate')" align="center" prop="plannedEndDate" width="180" />
        <el-table-column v-if="columns[8].visible" :label="$t('wms.auto.actualStartDate_fd7841')" align="center" prop="actualStartDate" width="180" />
        <el-table-column v-if="columns[9].visible" :label="$t('wms.auto.actualCompletionDate_87eca8')" align="center" prop="actualEndDate" width="180" />
        <el-table-column v-if="columns[10].visible" :label="$t('wms.auto.processStatus_d89108')" align="center" prop="processStatus" show-overflow-tooltip />
        <el-table-column v-if="columns[11].visible" :label="$t('wms.common.baseQuantity')" align="center" prop="baseQty" min-width="100" />
        <el-table-column v-if="columns[12].visible" :label="$t('wms.common.employeeCount')" align="center" prop="personNumber" />
        <el-table-column v-if="columns[13].visible" :label="$t('wms.common.machineTime')" align="center" prop="machineTime" />
        <el-table-column v-if="columns[14].visible" :label="$t('common.fields.unit')" align="center" prop="machineTimeUnit" />
        <el-table-column v-if="columns[15].visible" :label="$t('wms.common.laborTime')" align="center" prop="personTime" />
        <el-table-column v-if="columns[16].visible" :label="$t('common.fields.unit')" align="center" prop="personTimeUnit" />
        <el-table-column v-if="columns[17].visible" :label="$t('wms.common.schedulingOnly')" align="center" prop="schedulingTime" />
        <el-table-column v-if="columns[18].visible" :label="$t('common.fields.unit')" align="center" prop="schedulingTimeUnit" />
        <el-table-column v-if="columns[19].visible" :label="$t('common.fields.modulus')" align="center" prop="moduleQty" />
        <el-table-column v-if="columns[20].visible" :label="$t('common.fields.unit')" align="center" prop="moduleUnit" />
        <el-table-column v-if="columns[21].visible" :label="$t('common.fields.standardCapacity')" align="center" prop="standardCapacity" />
        <el-table-column v-if="columns[22].visible" :label="$t('common.label.standardHeadcount')" align="center" prop="personNumber" />
        <el-table-column v-if="columns[23].visible" :label="$t('common.label.createdAt')" align="center" prop="createTime" />
        <el-table-column v-if="columns[24].visible" :label="$t('common.fields.createdBy')" align="center" prop="createByName" />
        <el-table-column v-if="columns[25].visible" :label="$t('common.label.updatedAt')" align="center" prop="updateTime" />
        <el-table-column v-if="columns[26].visible" :label="$t('common.fields.updatedBy')" align="center" prop="updateByName" />
        <el-table-column v-if="columns[27].visible" :label="$t('common.label.remark')" align="center" prop="remark" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['wms:workOrderProcess:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['wms:workOrderProcess:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改工单工序对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="workOrderProcessFormRef" :model="form" :rules="rules" label-width="auto">
        <el-form-item :label="$t('common.fields.workOrderNumber')" prop="workOrderNo">
          <el-input v-model="form.workOrderNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.workOrderNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.routing')" prop="router">
          <el-input v-model="form.router" :placeholder="$t('common.message.enter', { field: $t('common.fields.routing') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.operation')" prop="process">
          <el-input v-model="form.process" :placeholder="$t('common.message.enter', { field: $t('common.fields.operation') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.operationDescription')" prop="processShortDesc">
          <el-input v-model="form.processShortDesc" :placeholder="$t('common.message.enter', { field: $t('common.fields.operationDescription') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.workCenter')" prop="workCenter">
          <el-input v-model="form.workCenter" :placeholder="$t('common.message.enter', { field: $t('common.fields.workCenter') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.common.baseQuantity')" prop="baseQty">
          <el-input v-model="form.baseQty" :placeholder="$t('common.message.enter', { field: $t('wms.common.baseQuantity') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.common.employeeCount')" prop="personNumber">
          <el-input v-model="form.personNumber" :placeholder="$t('common.message.enter', { field: $t('wms.common.employeeCount') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.common.machineTime')" prop="machineTime">
          <el-input v-model="form.machineTime" :placeholder="$t('common.message.enter', { field: $t('wms.common.machineTime') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.common.machineTimeUnit')" prop="machineTimeUnit">
          <el-input v-model="form.machineTimeUnit" :placeholder="$t('common.message.enter', { field: $t('wms.common.machineTimeUnit') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.common.laborTime')" prop="personTime">
          <el-input v-model="form.personTime" :placeholder="$t('common.message.enter', { field: $t('wms.common.laborTime') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.common.laborTimeUnit')" prop="personTimeUnit">
          <el-input v-model="form.personTimeUnit" :placeholder="$t('common.message.enter', { field: $t('wms.common.laborTimeUnit') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.common.schedulingOnly')" prop="schedulingTime">
          <el-input v-model="form.schedulingTime" :placeholder="$t('common.message.enter', { field: $t('wms.common.schedulingOnly') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.common.schedulingOnlyUnit')" prop="schedulingTimeUnit">
          <el-input v-model="form.schedulingTimeUnit" :placeholder="$t('common.message.enter', { field: $t('wms.common.schedulingOnlyUnit') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.modulus')" prop="moduleQty">
          <el-input v-model="form.moduleQty" :placeholder="$t('common.message.enter', { field: $t('common.fields.modulus') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.common.unitsPerMoldCycle')" prop="moduleUnit">
          <el-input v-model="form.moduleUnit" :placeholder="$t('common.message.enter', { field: $t('wms.common.unitsPerMoldCycle') })" />
        </el-form-item>
        <el-form-item :label="$t('common.label.remark')" prop="remark">
          <el-input v-model="form.remark" type="textarea" :placeholder="$t('common.label.enterText')" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button :loading="buttonLoading" type="primary" @click="submitForm">{{ $t('common.action.confirm') }}</el-button>
          <el-button @click="cancel">{{ $t('common.action.cancel') }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="WorkOrderProcess" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { listWorkOrderProcess, getWorkOrderProcess, delWorkOrderProcess, addWorkOrderProcess, updateWorkOrderProcess } from '@/api/wms/workOrderProcess';
import { WorkOrderProcessVO, WorkOrderProcessQuery, WorkOrderProcessForm } from '@/api/wms/workOrderProcess/types';
import { parseTime } from '@/utils/ruoyi';
import { ref } from 'vue';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const workOrderProcessList = ref<WorkOrderProcessVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const workOrderProcessFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const props = defineProps({
  workOrderNo: {
    type: String,
    required: true
  }
});

const initFormData: WorkOrderProcessForm = {
  id: undefined,
  workOrderNo: undefined,
  router: undefined,
  process: undefined,
  processShortDesc: undefined,
  workCenter: undefined,
  processStatus: undefined,
  baseQty: undefined,
  personNumber: undefined,
  machineTime: undefined,
  machineTimeUnit: undefined,
  personTime: undefined,
  personTimeUnit: undefined,
  schedulingTime: undefined,
  schedulingTimeUnit: undefined,
  moduleQty: undefined,
  moduleUnit: undefined,
  remark: undefined
};
const data = reactive<PageData<WorkOrderProcessForm, WorkOrderProcessQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    workOrderNo: undefined,
    router: undefined,
    process: undefined,
    processShortDesc: undefined,
    workCenter: undefined,
    processStatus: undefined,
    baseQty: undefined,
    personNumber: undefined,
    machineTime: undefined,
    machineTimeUnit: undefined,
    personTime: undefined,
    personTimeUnit: undefined,
    schedulingTime: undefined,
    schedulingTimeUnit: undefined,
    moduleQty: undefined,
    moduleUnit: undefined,
    params: {}
  },
  rules: {
    id: [{ required: true, message: requiredFieldMessage('uniqueId'), trigger: 'blur' }],
    workOrderNo: [{ required: true, message: requiredFieldMessage('workOrderNumber'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

const columns = ref<FieldOption[]>([
  { key: 1, label: translateMessage('common.fields.workOrderNumber'), visible: true },
  { key: 2, label: translateMessage('common.entity.operation'), visible: true },
  { key: 3, label: translateMessage('common.fields.operationDescription'), visible: true },
  { key: 4, label: translateMessage('wms.common.controlCode'), visible: true },
  { key: 5, label: translateMessage('common.fields.routing'), visible: true },
  { key: 6, label: translateMessage('common.entity.workCenter'), visible: true },
  { key: 7, label: translateMessage('common.fields.plannedProductionStartDate'), visible: true },
  { key: 8, label: translateMessage('common.fields.plannedCompletionDate'), visible: true },
  { key: 9, label: translateMessage('wms.auto.actualStartDate_fd7841'), visible: true },
  { key: 10, label: translateMessage('wms.auto.actualCompletionDate_87eca8'), visible: true },
  { key: 11, label: translateMessage('wms.auto.processStatus_d89108'), visible: false },
  { key: 12, label: translateMessage('wms.common.baseQuantity'), visible: true },
  { key: 13, label: translateMessage('wms.common.employeeCount'), visible: true },
  { key: 14, label: translateMessage('wms.common.machineTime'), visible: true },
  { key: 15, label: translateMessage('wms.common.machineTimeUnit'), visible: false },
  { key: 16, label: translateMessage('wms.common.laborTime'), visible: true },
  { key: 17, label: translateMessage('wms.common.laborTimeUnit'), visible: false },
  { key: 18, label: translateMessage('wms.common.schedulingOnly'), visible: true },
  { key: 19, label: translateMessage('wms.common.schedulingOnlyUnit'), visible: false },
  { key: 20, label: translateMessage('common.fields.modulus'), visible: true },
  { key: 21, label: translateMessage('wms.common.unitsPerMoldCycle'), visible: false },
  { key: 22, label: translateMessage('common.fields.standardCapacity'), visible: true },
  { key: 23, label: translateMessage('common.label.standardHeadcount'), visible: true },
  { key: 24, label: translateMessage('common.label.createdAt'), visible: false },
  { key: 25, label: translateMessage('common.fields.createdBy'), visible: false },
  { key: 26, label: translateMessage('common.label.updatedAt'), visible: false },
  { key: 27, label: translateMessage('common.fields.updatedBy'), visible: false },
  { key: 28, label: translateMessage('common.fields.remark'), visible: false }
]);

/** 查询工单工序列表 */
const getList = async () => {
  loading.value = true;
  queryParams.value.workOrderNo = props.workOrderNo;
  const res = await listWorkOrderProcess(queryParams.value);
  workOrderProcessList.value = res.rows;
  total.value = res.total;
  loading.value = false;
};

/** 取消按钮 */
const cancel = () => {
  reset();
  dialog.visible = false;
};

/** 表单重置 */
const reset = () => {
  form.value = { ...initFormData };
  workOrderProcessFormRef.value?.resetFields();
};

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
};

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value?.resetFields();
  handleQuery();
};

/** 多选框选中数据 */
const handleSelectionChange = (selection: WorkOrderProcessVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加工单工序';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: WorkOrderProcessVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getWorkOrderProcess(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改工单工序';
};

/** 提交按钮 */
const submitForm = () => {
  workOrderProcessFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateWorkOrderProcess(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addWorkOrderProcess(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: WorkOrderProcessVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('workOrderOperation', _ids)).finally(() => (loading.value = false));
  await delWorkOrderProcess(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'wms/workOrderProcess/export',
    {
      ...queryParams.value
    },
    `workOrderProcess_${getExportTimestamp()}.xlsx`
  );
};

onMounted(() => {
  getList();
});
</script>
