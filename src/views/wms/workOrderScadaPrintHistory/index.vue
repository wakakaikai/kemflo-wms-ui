<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item :label="$t('common.fields.workOrderNumber')" prop="workOrderNo">
              <el-input v-model="queryParams.workOrderNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.workOrderNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.operation')" prop="process">
              <el-input v-model="queryParams.process" :placeholder="$t('common.message.enter', { field: $t('common.fields.operation') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>

            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleQuery">{{ $t('common.action.search') }}</el-button>
              <el-button icon="Refresh" @click="resetQuery">{{ $t('common.action.reset') }}</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </div>
    </transition>

    <el-card shadow="never">
      <template #header>
        <el-row :gutter="10" class="mb8">
          <!--          <el-col :span="1.5">
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['wms:workOrderScadaPrintHistory:add']">新增</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['wms:workOrderScadaPrintHistory:edit']">修改</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['wms:workOrderScadaPrintHistory:remove']">删除</el-button>
          </el-col>-->
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['wms:workOrderScadaPrintHistory:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" :columns="columns" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="workOrderScadaPrintHistoryList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column v-if="columns[0].visible" :label="$t('common.fields.workOrderNumber')" align="center" prop="workOrderNo" fixed="left" />
        <el-table-column v-if="columns[1].visible" :label="$t('common.fields.operation')" align="center" prop="process" fixed="left" />
        <el-table-column v-if="columns[2].visible" :label="$t('common.fields.printTime')" align="center" prop="dateTime" />
        <el-table-column v-if="columns[3].visible" :label="$t('common.fields.productItemNumber')" align="center" prop="item" />
        <el-table-column v-if="columns[4].visible" :label="$t('common.fields.productDescription')" align="center" prop="itemDesc" show-overflow-tooltip />
        <el-table-column v-if="columns[5].visible" :label="$t('common.fields.plannedQuantity')" align="center" prop="plannedQty" />
        <el-table-column v-if="columns[6].visible" :label="$t('wms.auto.numberOfKanbanCards_354112')" align="center" prop="scadaQty" />
        <el-table-column v-if="columns[7].visible" :label="$t('common.fields.unit')" align="center" prop="unit" />
        <el-table-column v-if="columns[8].visible" :label="$t('wms.common.salesOrderNo')" align="center" prop="salesOrderNo" />
        <el-table-column v-if="columns[9].visible" :label="$t('wms.auto.deliveryDate_5d176c')" align="center" prop="soDeliveryDate" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.soDeliveryDate, '{y}-{m}-{d}') }}</span>
          </template>
        </el-table-column>
        <el-table-column v-if="columns[10].visible" :label="$t('common.fields.operationDescription')" align="center" prop="processShortDesc" />
        <el-table-column v-if="columns[11].visible" :label="$t('common.fields.workCenter')" align="center" prop="workCenter" />
        <el-table-column v-if="columns[12].visible" :label="$t('wms.auto.previousProcessWorkOrder_b608f8')" align="center" prop="previousStepOrderNo" />
        <el-table-column v-if="columns[13].visible" :label="$t('wms.auto.previousProcessWorkCenter_2adb42')" align="center" prop="previousStepWorkCenter" />
        <el-table-column v-if="columns[14].visible" :label="$t('wms.auto.completionTimeOfThe_bec302')" align="center" prop="previousStepCompleteTime" width="180" />
        <el-table-column v-if="columns[15].visible" :label="$t('wms.auto.nextProcessWorkOrder_b2bf33')" align="center" prop="nextStepOrderNo" />
        <el-table-column v-if="columns[16].visible" :label="$t('wms.auto.nextProcessWorkCenter_bc8d63')" align="center" prop="nextStepWorkCenter" />
        <el-table-column v-if="columns[17].visible" :label="$t('wms.auto.startTimeOfThe_57aaf3')" align="center" prop="nextStepStartTime" width="180" />
        <el-table-column v-if="columns[18].visible" :label="$t('common.label.standardHeadcount')" align="center" prop="standardPerson" />
        <el-table-column v-if="columns[19].visible" :label="$t('common.fields.standardCapacity')" align="center" prop="standardCapacity" />
        <el-table-column v-if="columns[20].visible" :label="$t('common.fields.plannedProductionStartDate')" align="center" prop="plannedStartDate" width="180" />
        <el-table-column v-if="columns[21].visible" :label="$t('common.fields.plannedCompletionDate')" align="center" prop="plannedEndDate" width="180" />
        <el-table-column v-if="columns[22].visible" :label="$t('common.label.createdAt')" align="center" prop="createTime" />
        <el-table-column v-if="columns[23].visible" :label="$t('common.fields.createdBy')" align="center" prop="createByName" />
        <el-table-column v-if="columns[24].visible" :label="$t('common.label.updatedAt')" align="center" prop="updateTime" />
        <el-table-column v-if="columns[25].visible" :label="$t('common.fields.updatedBy')" align="center" prop="updateByName" />
        <!--        <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip content="修改" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['wms:workOrderScadaPrintHistory:edit']"></el-button>
            </el-tooltip>
            <el-tooltip content="删除" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['wms:workOrderScadaPrintHistory:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>-->
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改工单看板卡打印历史对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="workOrderScadaPrintHistoryFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item :label="$t('common.fields.workOrderNumber')" prop="workOrderNo">
          <el-input v-model="form.workOrderNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.workOrderNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.productItemNumber')" prop="item">
          <el-input v-model="form.item" :placeholder="$t('common.message.enter', { field: $t('common.fields.productItemNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.productDescription')" prop="itemDesc">
          <el-input v-model="form.itemDesc" :placeholder="$t('common.message.enter', { field: $t('common.fields.productDescription') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.plannedQuantity')" prop="plannedQty">
          <el-input v-model="form.plannedQty" :placeholder="$t('common.message.enter', { field: $t('common.fields.plannedQuantity') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.auto.numberOfKanbanCards_354112')" prop="scadaQty">
          <el-input v-model="form.scadaQty" :placeholder="$t('wms.auto.pleaseEnterTheNumber_78dadf')" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.unit')" prop="unit">
          <el-input v-model="form.unit" :placeholder="$t('common.message.enter', { field: $t('common.fields.unit') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.common.salesOrderNo')" prop="salesOrderNo">
          <el-input v-model="form.salesOrderNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.salesOrderNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.auto.deliveryDate_5d176c')" prop="soDeliveryDate">
          <el-date-picker clearable v-model="form.soDeliveryDate" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('wms.auto.pleaseSelectTheDelivery_3e6adb')"> </el-date-picker>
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
        <el-form-item :label="$t('wms.auto.previousProcessWorkOrder_b608f8')" prop="previousStepOrderNo">
          <el-input v-model="form.previousStepOrderNo" :placeholder="$t('wms.auto.pleaseEnterThePrevious_8091f8')" />
        </el-form-item>
        <el-form-item :label="$t('wms.auto.previousProcessWorkCenter_2adb42')" prop="previousStepWorkCenter">
          <el-input v-model="form.previousStepWorkCenter" :placeholder="$t('wms.auto.pleaseEnterThePrevious_fe553f')" />
        </el-form-item>
        <el-form-item :label="$t('wms.auto.completionTimeOfThe_bec302')" prop="previousStepCompleteTime">
          <el-date-picker clearable v-model="form.previousStepCompleteTime" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('wms.auto.pleaseSelectTheCompletion_353c8f')"> </el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('wms.auto.nextProcessWorkOrder_b2bf33')" prop="nextStepOrderNo">
          <el-input v-model="form.nextStepOrderNo" :placeholder="$t('wms.auto.pleaseEnterTheNext_7ac478')" />
        </el-form-item>
        <el-form-item :label="$t('wms.auto.nextProcessWorkCenter_bc8d63')" prop="nextStepWorkCenter">
          <el-input v-model="form.nextStepWorkCenter" :placeholder="$t('wms.auto.pleaseEnterTheNext_0601d8')" />
        </el-form-item>
        <el-form-item :label="$t('wms.auto.startTimeOfThe_57aaf3')" prop="nextStepStartTime">
          <el-date-picker clearable v-model="form.nextStepStartTime" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('wms.auto.pleaseSelectTheStart_03918d')"> </el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('common.label.standardHeadcount')" prop="standardPerson">
          <el-input v-model="form.standardPerson" :placeholder="$t('common.message.enter', { field: $t('common.label.standardHeadcount') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.standardCapacity')" prop="standardCapacity">
          <el-input v-model="form.standardCapacity" :placeholder="$t('common.message.enter', { field: $t('common.fields.standardCapacity') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.plannedProductionStartDate')" prop="plannedStartDate">
          <el-date-picker clearable v-model="form.plannedStartDate" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('common.message.choose', { field: $t('common.fields.plannedProductionStartDate') })"> </el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('common.fields.plannedCompletionDate')" prop="plannedEndDate">
          <el-date-picker clearable v-model="form.plannedEndDate" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('common.message.choose', { field: $t('common.fields.plannedCompletionDate') })"> </el-date-picker>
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

<script setup name="WorkOrderScadaPrintHistory" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import {
  listWorkOrderScadaPrintHistory,
  getWorkOrderScadaPrintHistory,
  delWorkOrderScadaPrintHistory,
  addWorkOrderScadaPrintHistory,
  updateWorkOrderScadaPrintHistory
} from '@/api/wms/workOrderScadaPrintHistory';
import { WorkOrderScadaPrintHistoryVO, WorkOrderScadaPrintHistoryQuery, WorkOrderScadaPrintHistoryForm } from '@/api/wms/workOrderScadaPrintHistory/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const workOrderScadaPrintHistoryList = ref<WorkOrderScadaPrintHistoryVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const workOrderScadaPrintHistoryFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: WorkOrderScadaPrintHistoryForm = {
  id: undefined,
  workOrderNo: undefined,
  item: undefined,
  itemDesc: undefined,
  plannedQty: undefined,
  scadaQty: undefined,
  unit: undefined,
  salesOrderNo: undefined,
  soDeliveryDate: undefined,
  process: undefined,
  processShortDesc: undefined,
  workCenter: undefined,
  previousStepOrderNo: undefined,
  previousStepWorkCenter: undefined,
  previousStepCompleteTime: undefined,
  nextStepOrderNo: undefined,
  nextStepWorkCenter: undefined,
  nextStepStartTime: undefined,
  standardPerson: undefined,
  standardCapacity: undefined,
  plannedStartDate: undefined,
  plannedEndDate: undefined
};
const data = reactive<PageData<WorkOrderScadaPrintHistoryForm, WorkOrderScadaPrintHistoryQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    workOrderNo: undefined,
    item: undefined,
    itemDesc: undefined,
    plannedQty: undefined,
    scadaQty: undefined,
    unit: undefined,
    salesOrderNo: undefined,
    soDeliveryDate: undefined,
    process: undefined,
    processShortDesc: undefined,
    workCenter: undefined,
    previousStepOrderNo: undefined,
    previousStepWorkCenter: undefined,
    previousStepCompleteTime: undefined,
    nextStepOrderNo: undefined,
    nextStepWorkCenter: undefined,
    nextStepStartTime: undefined,
    standardPerson: undefined,
    standardCapacity: undefined,
    plannedStartDate: undefined,
    plannedEndDate: undefined,
    params: {}
  },
  rules: {
    id: [{ required: true, message: requiredFieldMessage('uniqueId'), trigger: 'blur' }],
    workOrderNo: [{ required: true, message: requiredFieldMessage('workOrderNumber'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

// 创建响应式数组对象
const columns = ref<FieldOption[]>([
  { key: 0, label: translateMessage('common.fields.workOrderNumber'), visible: true, children: [] },
  { key: 1, label: translateMessage('common.entity.operation'), visible: true, children: [] },
  { key: 2, label: translateMessage('common.fields.printTime'), visible: true, children: [] },
  { key: 3, label: translateMessage('common.fields.productItemNumber'), visible: true, children: [] },
  { key: 4, label: translateMessage('common.fields.productDescription'), visible: true, children: [] },
  { key: 5, label: translateMessage('common.fields.plannedQuantity'), visible: true, children: [] },
  { key: 6, label: translateMessage('wms.auto.numberOfKanbanCards_354112'), visible: false, children: [] },
  { key: 7, label: translateMessage('common.fields.unit'), visible: false, children: [] },
  { key: 8, label: translateMessage('wms.common.salesOrderNo'), visible: true, children: [] },
  { key: 9, label: translateMessage('wms.auto.deliveryDate_5d176c'), visible: true, children: [] },
  { key: 10, label: translateMessage('common.fields.operationDescription'), visible: true, children: [] },
  { key: 11, label: translateMessage('common.entity.workCenter'), visible: true, children: [] },
  { key: 12, label: translateMessage('wms.auto.previousProcessWorkOrder_b608f8'), visible: true, children: [] },
  { key: 13, label: translateMessage('wms.auto.previousProcessWorkCenter_2adb42'), visible: true, children: [] },
  { key: 14, label: translateMessage('wms.auto.completionTimeOfThe_bec302'), visible: true, children: [] },
  { key: 15, label: translateMessage('wms.auto.nextProcessWorkOrder_b2bf33'), visible: true, children: [] },
  { key: 16, label: translateMessage('wms.auto.nextProcessWorkCenter_bc8d63'), visible: true, children: [] },
  { key: 17, label: translateMessage('wms.auto.startTimeOfThe_57aaf3'), visible: true, children: [] },
  { key: 18, label: translateMessage('common.label.standardHeadcount'), visible: true, children: [] },
  { key: 19, label: translateMessage('common.fields.standardCapacity'), visible: true, children: [] },
  { key: 20, label: translateMessage('common.fields.plannedProductionStartDate'), visible: true, children: [] },
  { key: 21, label: translateMessage('common.fields.plannedCompletionDate'), visible: true, children: [] },
  { key: 22, label: translateMessage('common.label.createdAt'), visible: false, children: [] },
  { key: 23, label: translateMessage('common.fields.createdBy'), visible: false, children: [] },
  { key: 24, label: translateMessage('common.label.updatedAt'), visible: false, children: [] },
  { key: 25, label: translateMessage('common.fields.updatedBy'), visible: false, children: [] }
]);

/** 查询工单看板卡打印历史列表 */
const getList = async () => {
  loading.value = true;
  const res = await listWorkOrderScadaPrintHistory(queryParams.value);
  workOrderScadaPrintHistoryList.value = res.rows;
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
  workOrderScadaPrintHistoryFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: WorkOrderScadaPrintHistoryVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加工单看板卡打印历史';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: WorkOrderScadaPrintHistoryVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getWorkOrderScadaPrintHistory(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改工单看板卡打印历史';
};

/** 提交按钮 */
const submitForm = () => {
  workOrderScadaPrintHistoryFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateWorkOrderScadaPrintHistory(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addWorkOrderScadaPrintHistory(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: WorkOrderScadaPrintHistoryVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('kanbanPrintHistory', _ids)).finally(() => (loading.value = false));
  await delWorkOrderScadaPrintHistory(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'wms/workOrderScadaPrintHistory/export',
    {
      ...queryParams.value
    },
    `workOrderScadaPrintHistory_${getExportTimestamp()}.xlsx`
  );
};

onMounted(() => {
  getList();
});
</script>
