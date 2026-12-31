<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item :label="$t('wms.materialIssueDetail.issueDocumentId')" prop="issueId">
              <el-input v-model="queryParams.issueId" :placeholder="$t('common.message.enter', { field: $t('wms.materialIssueDetail.issueDocumentId') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('wms.common.issueDocumentNo')" prop="issueNo">
              <el-input v-model="queryParams.issueNo" :placeholder="$t('common.message.enter', { field: $t('wms.common.issueDocumentNo') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.workOrderNumber')" prop="workOrderNo">
              <el-input v-model="queryParams.workOrderNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.workOrderNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.materialCode')" prop="materialCode">
              <el-input v-model="queryParams.materialCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialCode') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.batchNumber')" prop="batchCode">
              <el-input v-model="queryParams.batchCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.batchNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.locationCode')" prop="locationCode">
              <el-input v-model="queryParams.locationCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.locationCode') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.requiredQuantity')" prop="requiredQuantity">
              <el-input v-model="queryParams.requiredQuantity" :placeholder="$t('common.message.enter', { field: $t('common.fields.requiredQuantity') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('wms.common.actualIssuedQuantity')" prop="issuedQuantity">
              <el-input v-model="queryParams.issuedQuantity" :placeholder="$t('common.message.enter', { field: $t('wms.common.actualIssuedQuantity') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.unit')" prop="unit">
              <el-input v-model="queryParams.unit" :placeholder="$t('common.message.enter', { field: $t('common.fields.unit') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('wms.common.materialIssueTime')" prop="issueTime">
              <el-date-picker clearable
                v-model="queryParams.issueTime"
                type="date"
                value-format="YYYY-MM-DD"
                :placeholder="$t('common.message.choose', { field: $t('wms.common.materialIssueTime') })"
              />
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
          <el-col :span="1.5">
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['wms:materialIssueDetail:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['wms:materialIssueDetail:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['wms:materialIssueDetail:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['wms:materialIssueDetail:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="materialIssueDetailList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column :label="$t('common.fields.uniqueId')" align="center" prop="id" v-if="true" />
        <el-table-column :label="$t('wms.materialIssueDetail.issueDocumentId')" align="center" prop="issueId" />
        <el-table-column :label="$t('wms.common.issueDocumentNo')" align="center" prop="issueNo" />
        <el-table-column :label="$t('common.fields.workOrderNumber')" align="center" prop="workOrderNo" />
        <el-table-column :label="$t('common.fields.materialCode')" align="center" prop="materialCode" />
        <el-table-column :label="$t('common.fields.batchNumber')" align="center" prop="batchCode" />
        <el-table-column :label="$t('common.fields.locationCode')" align="center" prop="locationCode" />
        <el-table-column :label="$t('common.fields.requiredQuantity')" align="center" prop="requiredQuantity" />
        <el-table-column :label="$t('wms.common.actualIssuedQuantity')" align="center" prop="issuedQuantity" />
        <el-table-column :label="$t('common.fields.unit')" align="center" prop="unit" />
        <el-table-column :label="$t('wms.auto.materialIssueStatusPending_0c278b')" align="center" prop="issueStatus" />
        <el-table-column :label="$t('wms.common.materialIssueTime')" align="center" prop="issueTime" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.issueTime, '{y}-{m}-{d}') }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.label.remark')" align="center" prop="remark" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['wms:materialIssueDetail:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['wms:materialIssueDetail:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改发料明细对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="materialIssueDetailFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item :label="$t('wms.materialIssueDetail.issueDocumentId')" prop="issueId">
          <el-input v-model="form.issueId" :placeholder="$t('common.message.enter', { field: $t('wms.materialIssueDetail.issueDocumentId') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.common.issueDocumentNo')" prop="issueNo">
          <el-input v-model="form.issueNo" :placeholder="$t('common.message.enter', { field: $t('wms.common.issueDocumentNo') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.workOrderNumber')" prop="workOrderNo">
          <el-input v-model="form.workOrderNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.workOrderNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.materialCode')" prop="materialCode">
          <el-input v-model="form.materialCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialCode') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.batchNumber')" prop="batchCode">
          <el-input v-model="form.batchCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.batchNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.locationCode')" prop="locationCode">
          <el-input v-model="form.locationCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.locationCode') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.requiredQuantity')" prop="requiredQuantity">
          <el-input v-model="form.requiredQuantity" :placeholder="$t('common.message.enter', { field: $t('common.fields.requiredQuantity') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.common.actualIssuedQuantity')" prop="issuedQuantity">
          <el-input v-model="form.issuedQuantity" :placeholder="$t('common.message.enter', { field: $t('wms.common.actualIssuedQuantity') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.unit')" prop="unit">
          <el-input v-model="form.unit" :placeholder="$t('common.message.enter', { field: $t('common.fields.unit') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.common.materialIssueTime')" prop="issueTime">
          <el-date-picker clearable
            v-model="form.issueTime"
            type="datetime"
            value-format="YYYY-MM-DD HH:mm:ss"
            :placeholder="$t('common.message.choose', { field: $t('wms.common.materialIssueTime') })">
          </el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('common.label.remark')" prop="remark">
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
  </div>
</template>

<script setup name="MaterialIssueDetail" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, validationMessage, translateDialogTitle } from '@/utils/i18n';
import { listMaterialIssueDetail, getMaterialIssueDetail, delMaterialIssueDetail, addMaterialIssueDetail, updateMaterialIssueDetail } from '@/api/wms/materialIssueDetail';
import { MaterialIssueDetailVO, MaterialIssueDetailQuery, MaterialIssueDetailForm } from '@/api/wms/materialIssueDetail/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const materialIssueDetailList = ref<MaterialIssueDetailVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const materialIssueDetailFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: MaterialIssueDetailForm = {
  id: undefined,
  issueId: undefined,
  issueNo: undefined,
  workOrderNo: undefined,
  materialCode: undefined,
  batchCode: undefined,
  locationCode: undefined,
  requiredQuantity: undefined,
  issuedQuantity: undefined,
  unit: undefined,
  issueStatus: undefined,
  issueTime: undefined,
  remark: undefined,
}
const data = reactive<PageData<MaterialIssueDetailForm, MaterialIssueDetailQuery>>({
  form: {...initFormData},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    issueId: undefined,
    issueNo: undefined,
    workOrderNo: undefined,
    materialCode: undefined,
    batchCode: undefined,
    locationCode: undefined,
    requiredQuantity: undefined,
    issuedQuantity: undefined,
    unit: undefined,
    issueStatus: undefined,
    issueTime: undefined,
    params: {
    }
  },
  rules: {
    id: [
      { required: true, message: requiredFieldMessage('uniqueId'), trigger: "blur" }
    ],
    issueId: [
      { required: true, message: validationMessage('common.validation.issueDocumentIdRequired'), trigger: "blur" }
    ],
    issueNo: [
      { required: true, message: validationMessage('common.validation.issueNumberRequired'), trigger: "blur" }
    ],
    workOrderNo: [
      { required: true, message: requiredFieldMessage('workOrderNumber'), trigger: "blur" }
    ],
    materialCode: [
      { required: true, message: requiredFieldMessage('materialCode'), trigger: "blur" }
    ],
    batchCode: [
      { required: true, message: requiredFieldMessage('batchNumber'), trigger: "blur" }
    ],
    locationCode: [
      { required: true, message: requiredFieldMessage('locationCode'), trigger: "blur" }
    ],
    requiredQuantity: [
      { required: true, message: requiredFieldMessage('requiredQuantity'), trigger: "blur" }
    ],
    issuedQuantity: [
      { required: true, message: validationMessage('common.validation.actualIssueQuantityRequired'), trigger: "blur" }
    ],
    unit: [
      { required: true, message: requiredFieldMessage('unit'), trigger: "blur" }
    ],
    issueStatus: [
      { required: true, message: validationMessage('common.validation.issueStatusRequiredPendingIssued'), trigger: "change" }
    ],
    issueTime: [
      { required: true, message: validationMessage('common.validation.issueTimeRequired'), trigger: "blur" }
    ],
    remark: [
      { required: true, message: requiredFieldMessage('remark'), trigger: "blur" }
    ],
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询发料明细列表 */
const getList = async () => {
  loading.value = true;
  const res = await listMaterialIssueDetail(queryParams.value);
  materialIssueDetailList.value = res.rows;
  total.value = res.total;
  loading.value = false;
}

/** 取消按钮 */
const cancel = () => {
  reset();
  dialog.visible = false;
}

/** 表单重置 */
const reset = () => {
  form.value = {...initFormData};
  materialIssueDetailFormRef.value?.resetFields();
}

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value?.resetFields();
  handleQuery();
}

/** 多选框选中数据 */
const handleSelectionChange = (selection: MaterialIssueDetailVO[]) => {
  ids.value = selection.map(item => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
}

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = "添加发料明细";
}

/** 修改按钮操作 */
const handleUpdate = async (row?: MaterialIssueDetailVO) => {
  reset();
  const _id = row?.id || ids.value[0]
  const res = await getMaterialIssueDetail(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = "修改发料明细";
}

/** 提交按钮 */
const submitForm = () => {
  materialIssueDetailFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateMaterialIssueDetail(form.value).finally(() =>  buttonLoading.value = false);
      } else {
        await addMaterialIssueDetail(form.value).finally(() =>  buttonLoading.value = false);
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
}

/** 删除按钮操作 */
const handleDelete = async (row?: MaterialIssueDetailVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('materialIssueLine', _ids)).finally(() => loading.value = false);
  await delMaterialIssueDetail(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
}

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download('wms/materialIssueDetail/export', {
    ...queryParams.value
  }, `materialIssueDetail_${getExportTimestamp()}.xlsx`)
}

onMounted(() => {
  getList();
});
</script>
