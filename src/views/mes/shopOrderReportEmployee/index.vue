<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item :label="$t('common.fields.productionReportId')" prop="reportId">
              <el-input v-model="queryParams.reportId" :placeholder="$t('common.message.enter', { field: $t('common.fields.productionReportId') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.workCenter')" prop="workCenter">
              <el-input v-model="queryParams.workCenter" :placeholder="$t('common.message.enter', { field: $t('common.fields.workCenter') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.workOrderNumber')" prop="shopOrder">
              <el-input v-model="queryParams.shopOrder" :placeholder="$t('common.message.enter', { field: $t('common.fields.workOrderNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.employeeNumberAlt')" prop="employeeId">
              <el-input v-model="queryParams.employeeId" :placeholder="$t('common.message.enter', { field: $t('common.fields.employeeNumberAlt') })" clearable @keyup.enter="handleQuery" />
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
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['mes:shopOrderReportEmployee:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['mes:shopOrderReportEmployee:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['mes:shopOrderReportEmployee:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['mes:shopOrderReportEmployee:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="shopOrderReportEmployeeList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column :label="$t('common.fields.productionReportId')" align="center" prop="reportId" />
        <el-table-column :label="$t('common.fields.workCenter')" align="center" prop="workCenter" />
        <el-table-column :label="$t('common.fields.workOrderNumber')" align="center" prop="shopOrder" />
        <el-table-column :label="$t('common.fields.employeeNumberAlt')" align="center" prop="employeeId" />
        <el-table-column :label="$t('common.fields.employeeName')" align="center" prop="employeeName" />
        <el-table-column :label="$t('common.fields.clockInTime')" align="center" prop="onLineTime" width="180" />
        <el-table-column :label="$t('common.fields.clockOutTime')" align="center" prop="offLineTime" width="180" />
        <el-table-column :label="$t('common.fields.attendanceDuration')" align="center" prop="duration" />
        <el-table-column :label="$t('common.fields.validityPeriod')" align="center" prop="effectiveDuration" />
        <el-table-column :label="$t('common.fields.operationDuration')" align="center" prop="operationDuration" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['mes:shopOrderReportEmployee:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['mes:shopOrderReportEmployee:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改工单报工员工在线明细对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="shopOrderReportEmployeeFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item :label="$t('common.fields.productionReportId')" prop="reportId">
          <el-input v-model="form.reportId" :placeholder="$t('common.message.enter', { field: $t('common.fields.productionReportId') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.workCenter')" prop="workCenter">
          <el-input v-model="form.workCenter" :placeholder="$t('common.message.enter', { field: $t('common.fields.workCenter') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.workOrderNumber')" prop="shopOrder">
          <el-input v-model="form.shopOrder" :placeholder="$t('common.message.enter', { field: $t('common.fields.workOrderNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.employeeNumberAlt')" prop="employeeId">
          <el-input v-model="form.employeeId" :placeholder="$t('common.message.enter', { field: $t('common.fields.employeeNumberAlt') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.employeeName')" prop="employeeName">
          <el-input v-model="form.employeeName" :placeholder="$t('common.message.enter', { field: $t('common.fields.employeeName') })" />
        </el-form-item>

        <el-form-item :label="$t('common.fields.employeeClockInId')" prop="employeeBindingId">
          <el-input v-model="form.employeeBindingId" :placeholder="$t('common.message.enter', { field: $t('common.fields.employeeClockInId') })" />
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

<script setup name="ShopOrderReportEmployee" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { listShopOrderReportEmployee, getShopOrderReportEmployee, delShopOrderReportEmployee, addShopOrderReportEmployee, updateShopOrderReportEmployee } from '@/api/mes/shopOrderReportEmployee';
import { ShopOrderReportEmployeeVO, ShopOrderReportEmployeeQuery, ShopOrderReportEmployeeForm } from '@/api/mes/shopOrderReportEmployee/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const shopOrderReportEmployeeList = ref<ShopOrderReportEmployeeVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const shopOrderReportEmployeeFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: ShopOrderReportEmployeeForm = {
  id: undefined,
  reportId: undefined,
  workCenter: undefined,
  shopOrder: undefined,
  employeeId: undefined,
  employeeName: undefined,
  onLineTime: undefined,
  offLineTime: undefined,
  employeeBindingId: undefined,
  duration: undefined,
  effectiveDuration: undefined,
  belongOrgId: undefined,
  tenantOrgId: undefined,
  remark: undefined,
  createUserId: undefined,
  creator: undefined,
  modifyUserId: undefined,
  updater: undefined,
  modifyTime: undefined,
  deleteFlag: undefined,
  auditDataVersion: undefined,
  secBuId: undefined,
  secUserId: undefined,
  secOuId: undefined,
  operationDuration: undefined
};
const data = reactive<PageData<ShopOrderReportEmployeeForm, ShopOrderReportEmployeeQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    reportId: undefined,
    workCenter: undefined,
    shopOrder: undefined,
    employeeId: undefined,
    employeeName: undefined,
    onLineTime: undefined,
    offLineTime: undefined,
    employeeBindingId: undefined,
    duration: undefined,
    effectiveDuration: undefined,
    belongOrgId: undefined,
    tenantOrgId: undefined,
    createUserId: undefined,
    creator: undefined,
    modifyUserId: undefined,
    updater: undefined,
    modifyTime: undefined,
    deleteFlag: undefined,
    auditDataVersion: undefined,
    secBuId: undefined,
    secUserId: undefined,
    secOuId: undefined,
    operationDuration: undefined,
    params: {}
  },
  rules: {
    id: [{ required: true, message: requiredFieldMessage('uniqueRecordId'), trigger: 'blur' }],
    reportId: [{ required: true, message: requiredFieldMessage('productionReportId'), trigger: 'blur' }],
    workCenter: [{ required: true, message: requiredFieldMessage('workCenter'), trigger: 'blur' }],
    shopOrder: [{ required: true, message: requiredFieldMessage('workOrderNumber'), trigger: 'blur' }],
    employeeId: [{ required: true, message: requiredFieldMessage('employeeNumberAlt'), trigger: 'blur' }],
    employeeName: [{ required: true, message: requiredFieldMessage('employeeName'), trigger: 'blur' }],
    onLineTime: [{ required: true, message: requiredFieldMessage('clockInTime'), trigger: 'blur' }],
    offLineTime: [{ required: true, message: requiredFieldMessage('clockOutTime'), trigger: 'blur' }],
    employeeBindingId: [{ required: true, message: requiredFieldMessage('employeeClockInId'), trigger: 'blur' }],
    duration: [{ required: true, message: requiredFieldMessage('attendanceDuration'), trigger: 'blur' }],
    effectiveDuration: [{ required: true, message: requiredFieldMessage('validityPeriod'), trigger: 'blur' }],
    belongOrgId: [{ required: true, message: requiredFieldMessage('organizationId'), trigger: 'blur' }],
    tenantOrgId: [{ required: true, message: requiredFieldMessage('tenantOrganizationId'), trigger: 'blur' }],
    remark: [{ required: true, message: requiredFieldMessage('remark'), trigger: 'blur' }],
    createUserId: [{ required: true, message: requiredFieldMessage('creatorId'), trigger: 'blur' }],
    creator: [{ required: true, message: requiredFieldMessage('recordCreator'), trigger: 'blur' }],
    modifyUserId: [{ required: true, message: requiredFieldMessage('lastEditorId'), trigger: 'blur' }],
    updater: [{ required: true, message: requiredFieldMessage('lastEditor'), trigger: 'blur' }],
    modifyTime: [{ required: true, message: requiredFieldMessage('lastUpdateTime'), trigger: 'blur' }],
    deleteFlag: [{ required: true, message: requiredFieldMessage('deletionFlagField'), trigger: 'blur' }],
    auditDataVersion: [{ required: true, message: requiredFieldMessage('lockVersion'), trigger: 'blur' }],
    secBuId: [{ required: true, message: requiredFieldMessage('ownerOrganizationId'), trigger: 'blur' }],
    secUserId: [{ required: true, message: requiredFieldMessage('ownerEmployeeId'), trigger: 'blur' }],
    secOuId: [{ required: true, message: requiredFieldMessage('ownerCompanyId'), trigger: 'blur' }],
    operationDuration: [{ required: true, message: requiredFieldMessage('operationDuration'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询工单报工员工在线明细列表 */
const getList = async () => {
  loading.value = true;
  const res = await listShopOrderReportEmployee(queryParams.value);
  shopOrderReportEmployeeList.value = res.rows;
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
  shopOrderReportEmployeeFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: ShopOrderReportEmployeeVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加工单报工员工在线明细';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: ShopOrderReportEmployeeVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getShopOrderReportEmployee(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改工单报工员工在线明细';
};

/** 提交按钮 */
const submitForm = () => {
  shopOrderReportEmployeeFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateShopOrderReportEmployee(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addShopOrderReportEmployee(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: ShopOrderReportEmployeeVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('productionAttendanceLine', _ids)).finally(() => (loading.value = false));
  await delShopOrderReportEmployee(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'mes/shopOrderReportEmployee/export',
    {
      ...queryParams.value
    },
    `shopOrderReportEmployee_${getExportTimestamp()}.xlsx`
  );
};

onMounted(() => {
  getList();
});
</script>
