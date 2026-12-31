<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item :label="$t('common.fields.billOfMaterials')" prop="bom">
              <el-input v-model="queryParams.bom" :placeholder="$t('common.message.enter', { field: $t('common.fields.billOfMaterials') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.resourceDescription')" prop="description">
              <el-input v-model="queryParams.description" :placeholder="$t('common.message.enter', { field: $t('common.fields.resourceDescription') })" clearable @keyup.enter="handleQuery" />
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
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['mes:bom:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['mes:bom:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['mes:bom:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['mes:bom:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="bomList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column :label="$t('common.fields.uniqueRecordId')" align="center" prop="id" v-if="true" />
        <el-table-column :label="$t('common.fields.dataRowIndex')" align="center" prop="handle" />
        <el-table-column :label="$t('common.fields.billOfMaterials')" align="center" prop="bom" />
        <el-table-column :label="$t('common.fields.bomType')" align="center" prop="bomType" />
        <el-table-column :label="$t('common.fields.resourceDescription')" align="center" prop="description" />
        <el-table-column :label="$t('common.label.status')" align="center" prop="status" />
        <el-table-column :label="$t('common.fields.version')" align="center" prop="revision" />
        <el-table-column :label="$t('common.fields.currentVersion')" align="center" prop="currentRevision" />
        <el-table-column :label="$t('common.fields.validFrom')" align="center" prop="validFrom" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.validFrom, '{y}-{m}-{d}') }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.validUntil')" align="center" prop="validTo" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.validTo, '{y}-{m}-{d}') }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.usageStatus')" align="center" prop="hasBeenUsed" />
        <el-table-column :label="$t('common.label.remark')" align="center" prop="remark" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['mes:bom:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['mes:bom:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改物料清单对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="bomFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item :label="$t('common.fields.dataRowIndex')" prop="handle">
          <el-input v-model="form.handle" :placeholder="$t('common.message.enter', { field: $t('common.fields.dataRowIndex') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.billOfMaterials')" prop="bom">
          <el-input v-model="form.bom" :placeholder="$t('common.message.enter', { field: $t('common.fields.billOfMaterials') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.resourceDescription')" prop="description">
          <el-input v-model="form.description" :placeholder="$t('common.message.enter', { field: $t('common.fields.resourceDescription') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.version')" prop="revision">
          <el-input v-model="form.revision" :placeholder="$t('common.message.enter', { field: $t('common.fields.version') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.currentVersion')" prop="currentRevision">
          <el-input v-model="form.currentRevision" :placeholder="$t('common.message.enter', { field: $t('common.fields.currentVersion') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.validFrom')" prop="validFrom">
          <el-date-picker clearable v-model="form.validFrom" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('common.message.choose', { field: $t('common.fields.validFrom') })"> </el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('common.fields.validUntil')" prop="validTo">
          <el-date-picker clearable v-model="form.validTo" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('common.message.choose', { field: $t('common.fields.validUntil') })"> </el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('common.fields.usageStatus')" prop="hasBeenUsed">
          <el-input v-model="form.hasBeenUsed" :placeholder="$t('common.message.enter', { field: $t('common.fields.usageStatus') })" />
        </el-form-item>
        <el-form-item :label="$t('common.label.remark')" prop="remark">
          <el-input v-model="form.remark" :placeholder="$t('common.message.enter', { field: $t('common.fields.remark') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.creatorId')" prop="createUserId">
          <el-input v-model="form.createUserId" :placeholder="$t('common.message.enter', { field: $t('common.fields.creatorId') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.recordCreator')" prop="creator">
          <el-input v-model="form.creator" :placeholder="$t('common.message.enter', { field: $t('common.fields.recordCreator') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.lastEditorId')" prop="modifyUserId">
          <el-input v-model="form.modifyUserId" :placeholder="$t('common.message.enter', { field: $t('common.fields.lastEditorId') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.lastEditor')" prop="updater">
          <el-input v-model="form.updater" :placeholder="$t('common.message.enter', { field: $t('common.fields.lastEditor') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.lastUpdateTime')" prop="modifyTime">
          <el-date-picker clearable v-model="form.modifyTime" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('common.message.choose', { field: $t('common.fields.lastUpdateTime') })"> </el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('common.fields.deletionFlagField')" prop="deleteFlag">
          <el-input v-model="form.deleteFlag" :placeholder="$t('common.message.enter', { field: $t('common.fields.deletionFlagField') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.lockVersion')" prop="auditDataVersion">
          <el-input v-model="form.auditDataVersion" :placeholder="$t('common.message.enter', { field: $t('common.fields.lockVersion') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.ownerOrganizationId')" prop="secBuId">
          <el-input v-model="form.secBuId" :placeholder="$t('common.message.enter', { field: $t('common.fields.ownerOrganizationId') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.ownerEmployeeId')" prop="secUserId">
          <el-input v-model="form.secUserId" :placeholder="$t('common.message.enter', { field: $t('common.fields.ownerEmployeeId') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.ownerCompanyId')" prop="secOuId">
          <el-input v-model="form.secOuId" :placeholder="$t('common.message.enter', { field: $t('common.fields.ownerCompanyId') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.organizationId')" prop="belongOrgId">
          <el-input v-model="form.belongOrgId" :placeholder="$t('common.message.enter', { field: $t('common.fields.organizationId') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.tenantOrganizationId')" prop="tenantOrgId">
          <el-input v-model="form.tenantOrgId" :placeholder="$t('common.message.enter', { field: $t('common.fields.tenantOrganizationId') })" />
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

<script setup name="Bom" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { listBom, getBom, delBom, addBom, updateBom } from '@/api/mes/bom';
import { BomVO, BomQuery, BomForm } from '@/api/mes/bom/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const bomList = ref<BomVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const bomFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: BomForm = {
  id: undefined,
  handle: undefined,
  bom: undefined,
  bomType: undefined,
  description: undefined,
  status: undefined,
  revision: undefined,
  currentRevision: undefined,
  validFrom: undefined,
  validTo: undefined,
  hasBeenUsed: undefined,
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
const data = reactive<PageData<BomForm, BomQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    handle: undefined,
    bom: undefined,
    bomType: undefined,
    description: undefined,
    status: undefined,
    revision: undefined,
    currentRevision: undefined,
    validFrom: undefined,
    validTo: undefined,
    hasBeenUsed: undefined,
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
    tenantOrgId: undefined,
    params: {}
  },
  rules: {
    id: [{ required: true, message: requiredFieldMessage('uniqueRecordId'), trigger: 'blur' }],
    handle: [{ required: true, message: requiredFieldMessage('dataRowIndex'), trigger: 'blur' }],
    bom: [{ required: true, message: requiredFieldMessage('billOfMaterials'), trigger: 'blur' }],
    bomType: [{ required: true, message: requiredFieldMessage('bomType'), trigger: 'change' }],
    description: [{ required: true, message: requiredFieldMessage('resourceDescription'), trigger: 'blur' }],
    status: [{ required: true, message: requiredFieldMessage('status'), trigger: 'change' }],
    revision: [{ required: true, message: requiredFieldMessage('version'), trigger: 'blur' }],
    currentRevision: [{ required: true, message: requiredFieldMessage('currentVersion'), trigger: 'blur' }],
    validFrom: [{ required: true, message: requiredFieldMessage('validFrom'), trigger: 'blur' }],
    validTo: [{ required: true, message: requiredFieldMessage('validUntil'), trigger: 'blur' }],
    hasBeenUsed: [{ required: true, message: requiredFieldMessage('usageStatus'), trigger: 'blur' }],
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
    belongOrgId: [{ required: true, message: requiredFieldMessage('organizationId'), trigger: 'blur' }],
    tenantOrgId: [{ required: true, message: requiredFieldMessage('tenantOrganizationId'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询物料清单列表 */
const getList = async () => {
  loading.value = true;
  const res = await listBom(queryParams.value);
  bomList.value = res.rows;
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
  bomFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: BomVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加物料清单';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: BomVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getBom(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改物料清单';
};

/** 提交按钮 */
const submitForm = () => {
  bomFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateBom(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addBom(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: BomVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('billOfMaterials', _ids)).finally(() => (loading.value = false));
  await delBom(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'mes/bom/export',
    {
      ...queryParams.value
    },
    `bom_${getExportTimestamp()}.xlsx`
  );
};

onMounted(() => {
  getList();
});
</script>
