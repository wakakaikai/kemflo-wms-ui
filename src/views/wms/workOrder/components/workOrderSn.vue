<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item :label="$t('common.fields.barcode')" prop="sn">
              <el-input v-model="queryParams.sn" :placeholder="$t('common.message.enter', { field: $t('common.fields.barcode') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('wms.common.productionLine')" prop="productLine">
              <el-input v-model="queryParams.productLine" :placeholder="$t('common.message.enter', { field: $t('wms.common.productionLine') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.productionDate')" prop="productDate">
              <el-date-picker clearable v-model="queryParams.productDate" type="date" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('common.message.choose', { field: $t('common.fields.productionDate') })" />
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
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['wms:workOrderSn:add']">新增</el-button>
          </el-col>-->
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['wms:workOrderSn:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['wms:workOrderSn:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['wms:workOrderSn:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['wms:workOrderSn:print']" color="#626aef" plain icon="Printer" @click="handlePrintDialog" :disabled="multiple">{{ $t('wms.common.reprint') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" :columns="columns"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="workOrderSnList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column v-if="columns[0].visible" :label="$t('common.fields.companyName')" align="left" prop="companyName" show-overflow-tooltip />
        <el-table-column v-if="columns[1].visible" :label="$t('common.fields.palletNumberAlt')" align="center" prop="palletCode" />
        <el-table-column v-if="columns[2].visible" :label="$t('wms.auto.packingNumber_4b5255')" align="center" prop="packingCode" />
        <el-table-column v-if="columns[3].visible" :label="$t('common.fields.workOrderNumber')" align="center" prop="workOrderNo" min-width="130" />
        <el-table-column v-if="columns[4].visible" :label="$t('common.fields.labelCode')" align="center" prop="sn" min-width="130" />
        <el-table-column v-if="columns[5].visible" :label="$t('common.fields.version')" align="center" prop="version">
          <template #default="scope">
            <el-tag v-if="scope.row.version" type="success">V{{ scope.row.version }}</el-tag>
            <el-tag v-else>--</el-tag>
          </template>
        </el-table-column>
        <el-table-column v-if="columns[6].visible" :label="$t('common.fields.quantity')" align="center" prop="qty" />
        <el-table-column v-if="columns[7].visible" :label="$t('common.label.productNumber')" align="center" prop="item" min-width="150" />
        <el-table-column v-if="columns[8].visible" :label="$t('common.fields.productDescription')" align="left" prop="itemDesc" show-overflow-tooltip min-width="300" />
        <el-table-column v-if="columns[9].visible" :label="$t('wms.common.productionLine')" align="center" prop="productLine" />
        <el-table-column v-if="columns[10].visible" :label="$t('common.fields.productionDate')" align="center" prop="productDate" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.productDate, '{y}-{m}-{d}') }}</span>
          </template>
        </el-table-column>
        <el-table-column v-if="columns[11].visible" :label="$t('common.label.createdAt')" align="center" prop="createTime" />
        <el-table-column v-if="columns[12].visible" :label="$t('common.fields.createdBy')" align="center" prop="createByName" />
        <el-table-column v-if="columns[13].visible" :label="$t('common.label.updatedAt')" align="center" prop="updateTime" />
        <el-table-column v-if="columns[14].visible" :label="$t('common.fields.updatedBy')" align="center" prop="updateByName" />
        <el-table-column v-if="columns[15].visible" :label="$t('common.label.remark')" align="center" prop="remark" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['wms:workOrderSn:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['wms:workOrderSn:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>

    <!-- 添加或修改工单条码对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="workOrderSnFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item :label="$t('common.fields.companyName')" prop="companyName">
          <span>{{ form.companyName }}</span>
        </el-form-item>
        <el-form-item :label="$t('common.fields.workOrderNumber')" prop="workOrderNo">
          <span>{{ form.workOrderNo }}</span>
        </el-form-item>
        <el-form-item :label="$t('common.fields.labelCode')" prop="sn">
          <span>{{ form.sn }}</span>
        </el-form-item>
        <el-form-item :label="$t('common.fields.quantity')" prop="qty">
          <el-input-number v-model="form.qty" :precision="3" :max="form.plannedQty" :placeholder="$t('common.message.enter', { field: $t('common.fields.quantity') })" />
        </el-form-item>
        <el-form-item :label="$t('common.label.remark')" prop="remark">
          <span>{{ $t('wms.auto.fullBoxesPcsPartial_fbeb53') }}</span>
          <el-input v-model="form.remark" :placeholder="$t('common.message.enter', { field: $t('common.fields.remark') })" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button :loading="buttonLoading" type="primary" @click="submitForm">{{ $t('common.action.confirm') }}</el-button>
          <el-button @click="cancel">{{ $t('common.action.cancel') }}</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 补打印确认对话框 -->
    <WorkOrderSnReprintDialog v-model="printDialogVisible" :selected-records="selectedRecords" />
  </div>
</template>

<script setup name="WorkOrderSn" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { listWorkOrderSn, getWorkOrderSn, delWorkOrderSn, addWorkOrderSn, updateWorkOrderSn } from '@/api/wms/workOrderSn';
import { WorkOrderSnVO, WorkOrderSnQuery, WorkOrderSnForm } from '@/api/wms/workOrderSn/types';
import WorkOrderSnReprintDialog from '@/views/wms/workOrderSn/components/workOrderSnReprintDialog.vue';
import { parseTime } from '@/utils/ruoyi';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const workOrderSnList = ref<WorkOrderSnVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const workOrderSnFormRef = ref<ElFormInstance>();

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

const printDialogVisible = ref(false);
const selectedRecords = ref<WorkOrderSnVO[]>([]);

const initFormData: WorkOrderSnForm = {
  id: undefined,
  companyName: undefined,
  workOrderNo: undefined,
  sn: undefined,
  qty: undefined,
  sequence: undefined,
  productLine: undefined,
  productDate: undefined,
  status: undefined,
  remark: undefined
};
const data = reactive<PageData<WorkOrderSnForm, WorkOrderSnQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    companyName: undefined,
    workOrderNo: undefined,
    sn: undefined,
    qty: undefined,
    sequence: undefined,
    productLine: undefined,
    productDate: undefined,
    status: undefined,
    params: {}
  },
  rules: {
    id: [{ required: true, message: requiredFieldMessage('uniqueId'), trigger: 'blur' }],
    qty: [{ required: true, message: requiredFieldMessage('quantity'), trigger: 'blur' }]
  }
});

// 列显隐信息
const columns = ref<FieldOption[]>([
  { key: 0, label: translateMessage('common.fields.companyName'), visible: false, children: [] },
  { key: 1, label: translateMessage('common.fields.palletNumberAlt'), visible: false, children: [] },
  { key: 2, label: translateMessage('wms.auto.packingNumber_4b5255'), visible: false, children: [] },
  { key: 3, label: translateMessage('common.fields.workOrderNumber'), visible: true, children: [] },
  { key: 4, label: translateMessage('common.fields.labelCode'), visible: true, children: [] },
  { key: 5, label: translateMessage('common.fields.version'), visible: true, children: [] },
  { key: 6, label: translateMessage('common.fields.quantity'), visible: true, children: [] },
  { key: 7, label: translateMessage('common.label.productNumber'), visible: true, children: [] },
  { key: 8, label: translateMessage('common.fields.productDescription'), visible: true, children: [] },
  { key: 9, label: translateMessage('wms.common.productionLine'), visible: true, children: [] },
  { key: 10, label: translateMessage('common.fields.productionDate'), visible: true, children: [] },
  { key: 11, label: translateMessage('common.label.createdAt'), visible: false, children: [] },
  { key: 12, label: translateMessage('common.fields.createdBy'), visible: false, children: [] },
  { key: 13, label: translateMessage('common.label.updatedAt'), visible: false, children: [] },
  { key: 14, label: translateMessage('common.fields.updatedBy'), visible: false, children: [] },
  { key: 15, label: translateMessage('common.fields.remark'), visible: true, children: [] }
]);

const { queryParams, form, rules } = toRefs(data);

/** 查询工单条码列表 */
const getList = async () => {
  loading.value = true;
  queryParams.value.workOrderNo = props.workOrderNo;
  const res = await listWorkOrderSn(queryParams.value);
  workOrderSnList.value = res.rows;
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
  workOrderSnFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: WorkOrderSnVO[]) => {
  ids.value = selection.map((item) => item.id);
  selectedRecords.value = selection;
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加工单条码';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: WorkOrderSnVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getWorkOrderSn(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改工单条码';
};

/** 提交按钮 */
const submitForm = () => {
  workOrderSnFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateWorkOrderSn(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addWorkOrderSn(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: WorkOrderSnVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('workOrderBarcode', _ids)).finally(() => (loading.value = false));
  await delWorkOrderSn(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'wms/workOrderSn/export',
    {
      ...queryParams.value
    },
    `workOrderSn_${getExportTimestamp()}.xlsx`
  );
};

// 显示打印对话框
const handlePrintDialog = () => {
  if (selectedRecords.value.length === 0) {
    proxy?.$modal.msgWarning(translateMessage('wms.common.selectAtLeastOneRecordToPrint'));
    return;
  }
  printDialogVisible.value = true;
};

onMounted(() => {
  getList();
});
</script>
