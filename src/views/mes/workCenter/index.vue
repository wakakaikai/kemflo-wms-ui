<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" label-width="auto" :inline="true">
            <el-form-item :label="$t('common.fields.workCenter')" prop="workCenter">
              <el-input v-model="queryParams.workCenter" :placeholder="$t('common.message.enter', { field: $t('common.fields.workCenter') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.description')" prop="description">
              <el-input v-model="queryParams.description" :placeholder="$t('common.message.enter', { field: $t('common.fields.description') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.workCenterCategory')" prop="wcCategory">
              <el-input v-model="queryParams.wcCategory" :placeholder="$t('common.message.enter', { field: $t('common.fields.workCenterCategory') })" clearable @keyup.enter="handleQuery" />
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
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['mes:workCenter:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['mes:workCenter:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['mes:workCenter:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['mes:workCenter:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="workCenterList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column :label="$t('common.fields.workCenter')" align="center" prop="workCenter" />
        <el-table-column :label="$t('common.fields.description')" align="center" prop="description" />
        <el-table-column :label="$t('common.label.status')" align="center" prop="status" />
        <el-table-column :label="$t('common.fields.workCenterCategory')" align="center" prop="wcCategory" />
        <el-table-column :label="$t('mes.workCenter.lowestLevelWorkCenter')" align="center" prop="isLastWorkCenter" />
        <el-table-column :label="$t('common.fields.erpWorkCenter')" align="center" prop="isErpWorkCenter" />
        <el-table-column :label="$t('common.label.remark')" align="center" prop="remark" />
        <el-table-column :label="$t('common.fields.createdBy')" align="center" prop="creator" />
        <el-table-column :label="$t('common.label.createdAt')" align="center" prop="createTime" width="180" />
        <el-table-column :label="$t('common.fields.updatedBy')" align="center" prop="updater" />
        <el-table-column :label="$t('common.label.updatedAt')" align="center" prop="modifyTime" width="180" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['mes:workCenter:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['mes:workCenter:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改工作中心档案对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="workCenterFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item :label="$t('common.fields.dataRowIndex')" prop="handle">
          <el-input v-model="form.handle" :placeholder="$t('common.message.enter', { field: $t('common.fields.dataRowIndex') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.workCenter')" prop="workCenter">
          <el-input v-model="form.workCenter" :placeholder="$t('common.message.enter', { field: $t('common.fields.workCenter') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.description')" prop="description">
          <el-input v-model="form.description" :placeholder="$t('common.message.enter', { field: $t('common.fields.description') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.workCenterCategory')" prop="wcCategory">
          <el-input v-model="form.wcCategory" :placeholder="$t('common.message.enter', { field: $t('common.fields.workCenterCategory') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.routing')" prop="routerBo">
          <el-input v-model="form.routerBo" :placeholder="$t('common.message.enter', { field: $t('common.fields.routing') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.leafWorkCenterFlagTrue')" prop="isLastWorkCenter">
          <el-input v-model="form.isLastWorkCenter" :placeholder="$t('common.message.enter', { field: $t('common.fields.leafWorkCenterFlagTrue') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.erpWorkCenterFlagTrue')" prop="isErpWorkCenter">
          <el-input v-model="form.isErpWorkCenter" :placeholder="$t('common.message.enter', { field: $t('common.fields.erpWorkCenterFlagTrue') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.erpWorkCenter')" prop="erpWorkCenter">
          <el-input v-model="form.erpWorkCenter" :placeholder="$t('common.message.enter', { field: $t('common.fields.erpWorkCenter') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.productionSupplyArea')" prop="productionSupplyArea">
          <el-input v-model="form.productionSupplyArea" :placeholder="$t('common.message.enter', { field: $t('common.fields.productionSupplyArea') })" />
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

<script setup name="WorkCenter" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { listWorkCenter, getWorkCenter, delWorkCenter, addWorkCenter, updateWorkCenter } from '@/api/mes/workCenter';
import { WorkCenterVO, WorkCenterQuery, WorkCenterForm } from '@/api/mes/workCenter/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const workCenterList = ref<WorkCenterVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const workCenterFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: WorkCenterForm = {
  id: undefined,
  handle: undefined,
  workCenter: undefined,
  description: undefined,
  status: undefined,
  wcCategory: undefined,
  routerBo: undefined,
  isLastWorkCenter: undefined,
  isErpWorkCenter: undefined,
  erpWorkCenter: undefined,
  productionSupplyArea: undefined,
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
  belongOrgId: undefined,
  tenantOrgId: undefined
};
const data = reactive<PageData<WorkCenterForm, WorkCenterQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    handle: undefined,
    workCenter: undefined,
    description: undefined,
    status: undefined,
    wcCategory: undefined,
    routerBo: undefined,
    isLastWorkCenter: undefined,
    isErpWorkCenter: undefined,
    erpWorkCenter: undefined,
    productionSupplyArea: undefined,
    createUserId: undefined,
    creator: undefined,
    modifyUserId: undefined,
    updater: undefined,
    modifyTime: undefined,
    deleteFlag: undefined,
    tenantOrgId: undefined,
    params: {}
  },
  rules: {
    id: [{ required: true, message: requiredFieldMessage('uniqueRecordId'), trigger: 'blur' }],
    handle: [{ required: true, message: requiredFieldMessage('dataRowIndex'), trigger: 'blur' }],
    workCenter: [{ required: true, message: requiredFieldMessage('workCenter'), trigger: 'blur' }],
    description: [{ required: true, message: requiredFieldMessage('description'), trigger: 'blur' }],
    status: [{ required: true, message: requiredFieldMessage('status'), trigger: 'change' }],
    wcCategory: [{ required: true, message: requiredFieldMessage('workCenterCategory'), trigger: 'blur' }],
    isLastWorkCenter: [{ required: true, message: requiredFieldMessage('leafWorkCenterFlagTrue'), trigger: 'blur' }],
    isErpWorkCenter: [{ required: true, message: requiredFieldMessage('erpWorkCenterFlagTrue'), trigger: 'blur' }],
    erpWorkCenter: [{ required: true, message: requiredFieldMessage('erpWorkCenter'), trigger: 'blur' }],
    remark: [{ required: true, message: requiredFieldMessage('remark'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询工作中心档案列表 */
const getList = async () => {
  loading.value = true;
  const res = await listWorkCenter(queryParams.value);
  workCenterList.value = res.rows;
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
  workCenterFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: WorkCenterVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加工作中心档案';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: WorkCenterVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getWorkCenter(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改工作中心档案';
};

/** 提交按钮 */
const submitForm = () => {
  workCenterFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateWorkCenter(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addWorkCenter(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: WorkCenterVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('workCenterRecord', _ids)).finally(() => (loading.value = false));
  await delWorkCenter(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'wms/workCenter/export',
    {
      ...queryParams.value
    },
    `workCenter_${getExportTimestamp()}.xlsx`
  );
};

onMounted(() => {
  getList();
});
</script>
