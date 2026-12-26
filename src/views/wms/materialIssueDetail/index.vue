<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item label="发料单ID" prop="issueId">
              <el-input v-model="queryParams.issueId" placeholder="请输入发料单ID" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('pages.issueDocumentNo')" prop="issueNo">
              <el-input v-model="queryParams.issueNo" :placeholder="$t('common.enter', { field: $t('pages.issueDocumentNo') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('fields.workOrderNumber')" prop="workOrderNo">
              <el-input v-model="queryParams.workOrderNo" :placeholder="$t('common.enter', { field: $t('fields.workOrderNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('fields.materialCode')" prop="materialCode">
              <el-input v-model="queryParams.materialCode" :placeholder="$t('common.enter', { field: $t('fields.materialCode') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('fields.batchNumber')" prop="batchCode">
              <el-input v-model="queryParams.batchCode" :placeholder="$t('common.enter', { field: $t('fields.batchNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('fields.locationCode')" prop="locationCode">
              <el-input v-model="queryParams.locationCode" :placeholder="$t('common.enter', { field: $t('fields.locationCode') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('fields.requiredQuantity')" prop="requiredQuantity">
              <el-input v-model="queryParams.requiredQuantity" :placeholder="$t('common.enter', { field: $t('fields.requiredQuantity') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('pages.actualIssuedQuantity')" prop="issuedQuantity">
              <el-input v-model="queryParams.issuedQuantity" :placeholder="$t('common.enter', { field: $t('pages.actualIssuedQuantity') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('fields.unit')" prop="unit">
              <el-input v-model="queryParams.unit" :placeholder="$t('common.enter', { field: $t('fields.unit') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="发料时间" prop="issueTime">
              <el-date-picker clearable
                v-model="queryParams.issueTime"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="请选择发料时间"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleQuery">{{ $t('common.search') }}</el-button>
              <el-button icon="Refresh" @click="resetQuery">{{ $t('common.reset') }}</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </div>
    </transition>

    <el-card shadow="never">
      <template #header>
        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5">
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['wms:materialIssueDetail:add']">{{ $t('common.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['wms:materialIssueDetail:edit']">{{ $t('common.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['wms:materialIssueDetail:remove']">{{ $t('common.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['wms:materialIssueDetail:export']">{{ $t('common.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="materialIssueDetailList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column :label="$t('fields.uniqueId')" align="center" prop="id" v-if="true" />
        <el-table-column label="发料单ID" align="center" prop="issueId" />
        <el-table-column :label="$t('pages.issueDocumentNo')" align="center" prop="issueNo" />
        <el-table-column :label="$t('fields.workOrderNumber')" align="center" prop="workOrderNo" />
        <el-table-column :label="$t('fields.materialCode')" align="center" prop="materialCode" />
        <el-table-column :label="$t('fields.batchNumber')" align="center" prop="batchCode" />
        <el-table-column :label="$t('fields.locationCode')" align="center" prop="locationCode" />
        <el-table-column :label="$t('fields.requiredQuantity')" align="center" prop="requiredQuantity" />
        <el-table-column :label="$t('pages.actualIssuedQuantity')" align="center" prop="issuedQuantity" />
        <el-table-column :label="$t('fields.unit')" align="center" prop="unit" />
        <el-table-column label="发料状态(PENDING-待发料, ISSUED-已发料)" align="center" prop="issueStatus" />
        <el-table-column label="发料时间" align="center" prop="issueTime" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.issueTime, '{y}-{m}-{d}') }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.remark')" align="center" prop="remark" />
        <el-table-column :label="$t('common.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['wms:materialIssueDetail:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.delete')" placement="top">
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
        <el-form-item label="发料单ID" prop="issueId">
          <el-input v-model="form.issueId" placeholder="请输入发料单ID" />
        </el-form-item>
        <el-form-item :label="$t('pages.issueDocumentNo')" prop="issueNo">
          <el-input v-model="form.issueNo" :placeholder="$t('common.enter', { field: $t('pages.issueDocumentNo') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.workOrderNumber')" prop="workOrderNo">
          <el-input v-model="form.workOrderNo" :placeholder="$t('common.enter', { field: $t('fields.workOrderNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.materialCode')" prop="materialCode">
          <el-input v-model="form.materialCode" :placeholder="$t('common.enter', { field: $t('fields.materialCode') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.batchNumber')" prop="batchCode">
          <el-input v-model="form.batchCode" :placeholder="$t('common.enter', { field: $t('fields.batchNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.locationCode')" prop="locationCode">
          <el-input v-model="form.locationCode" :placeholder="$t('common.enter', { field: $t('fields.locationCode') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.requiredQuantity')" prop="requiredQuantity">
          <el-input v-model="form.requiredQuantity" :placeholder="$t('common.enter', { field: $t('fields.requiredQuantity') })" />
        </el-form-item>
        <el-form-item :label="$t('pages.actualIssuedQuantity')" prop="issuedQuantity">
          <el-input v-model="form.issuedQuantity" :placeholder="$t('common.enter', { field: $t('pages.actualIssuedQuantity') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.unit')" prop="unit">
          <el-input v-model="form.unit" :placeholder="$t('common.enter', { field: $t('fields.unit') })" />
        </el-form-item>
        <el-form-item label="发料时间" prop="issueTime">
          <el-date-picker clearable
            v-model="form.issueTime"
            type="datetime"
            value-format="YYYY-MM-DD HH:mm:ss"
            placeholder="请选择发料时间">
          </el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('common.remark')" prop="remark">
          <el-input v-model="form.remark" :placeholder="$t('common.enter', { field: $t('fields.remark') })" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button :loading="buttonLoading" type="primary" @click="submitForm">{{ $t('common.confirm') }}</el-button>
          <el-button @click="cancel">{{ $t('common.cancel') }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="MaterialIssueDetail" lang="ts">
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
      { required: true, message: validationMessage('validation.issueDocumentIdRequired'), trigger: "blur" }
    ],
    issueNo: [
      { required: true, message: validationMessage('validation.issueNumberRequired'), trigger: "blur" }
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
      { required: true, message: validationMessage('validation.actualIssueQuantityRequired'), trigger: "blur" }
    ],
    unit: [
      { required: true, message: requiredFieldMessage('unit'), trigger: "blur" }
    ],
    issueStatus: [
      { required: true, message: validationMessage('validation.issueStatusRequiredPendingIssued'), trigger: "change" }
    ],
    issueTime: [
      { required: true, message: validationMessage('validation.issueTimeRequired'), trigger: "blur" }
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
      proxy?.$modal.msgSuccess(translateMessage('common.success'));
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
  proxy?.$modal.msgSuccess(translateMessage('common.deleted'));
  await getList();
}

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download('wms/materialIssueDetail/export', {
    ...queryParams.value
  }, `materialIssueDetail_${new Date().getTime()}.xlsx`)
}

onMounted(() => {
  getList();
});
</script>
