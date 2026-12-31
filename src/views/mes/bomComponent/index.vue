<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item :label="$t('common.fields.dataRowIndex')" prop="handle">
              <el-input v-model="queryParams.handle" :placeholder="$t('common.message.enter', { field: $t('common.fields.dataRowIndex') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.bomLine')" prop="bomBo">
              <el-input v-model="queryParams.bomBo" :placeholder="$t('common.message.enter', { field: $t('common.fields.bomLine') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.componentItemLine')" prop="componentGbo">
              <el-input v-model="queryParams.componentGbo" :placeholder="$t('common.message.enter', { field: $t('common.fields.componentItemLine') })" clearable @keyup.enter="handleQuery" />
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
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['mes:bomComponent:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['mes:bomComponent:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['mes:bomComponent:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['mes:bomComponent:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="bomComponentList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column :label="$t('common.fields.uniqueRecordId')" align="center" prop="id" v-if="true" />
        <el-table-column :label="$t('common.fields.dataRowIndex')" align="center" prop="handle" />
        <el-table-column :label="$t('common.fields.bomLine')" align="center" prop="bomBo" />
        <el-table-column :label="$t('common.fields.sequenceNumberAlt')" align="center" prop="sequence" />
        <el-table-column :label="$t('common.fields.componentItemLine')" align="center" prop="componentGbo" />
        <el-table-column :label="$t('common.fields.materialComponentType')" align="center" prop="bomComponentType" />
        <el-table-column :label="$t('common.fields.bomSubstitutionFlag')" align="center" prop="useBomDefaults" />
        <el-table-column :label="$t('common.fields.assemblyDataTypeLine')" align="center" prop="assyDataTypeBo" />
        <el-table-column :label="$t('common.fields.quantity')" align="center" prop="qty" />
        <el-table-column :label="$t('common.fields.componentOperationLine')" align="center" prop="assemblyOperationBo" />
        <el-table-column :label="$t('common.fields.maximumComponentUses')" align="center" prop="maximumUsage" />
        <el-table-column :label="$t('common.fields.referencePoint')" align="center" prop="refDes" />
        <el-table-column :label="$t('common.label.remark')" align="center" prop="remark" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['mes:bomComponent:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['mes:bomComponent:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改物料清单组件对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="bomComponentFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item :label="$t('common.fields.dataRowIndex')" prop="handle">
          <el-input v-model="form.handle" :placeholder="$t('common.message.enter', { field: $t('common.fields.dataRowIndex') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.bomLine')" prop="bomBo">
          <el-input v-model="form.bomBo" :placeholder="$t('common.message.enter', { field: $t('common.fields.bomLine') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.sequenceNumberAlt')" prop="sequence">
          <el-input v-model="form.sequence" :placeholder="$t('common.message.enter', { field: $t('common.fields.sequenceNumberAlt') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.componentItemLine')" prop="componentGbo">
          <el-input v-model="form.componentGbo" :placeholder="$t('common.message.enter', { field: $t('common.fields.componentItemLine') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.bomSubstitutionFlag')" prop="useBomDefaults">
          <el-input v-model="form.useBomDefaults" :placeholder="$t('common.message.enter', { field: $t('common.fields.bomSubstitutionFlag') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.assemblyDataTypeLine')" prop="assyDataTypeBo">
          <el-input v-model="form.assyDataTypeBo" :placeholder="$t('common.message.enter', { field: $t('common.fields.assemblyDataTypeLine') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.quantity')" prop="qty">
          <el-input v-model="form.qty" :placeholder="$t('common.message.enter', { field: $t('common.fields.quantity') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.componentOperationLine')" prop="assemblyOperationBo">
          <el-input v-model="form.assemblyOperationBo" :placeholder="$t('common.message.enter', { field: $t('common.fields.componentOperationLine') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.maximumComponentUses')" prop="maximumUsage">
          <el-input v-model="form.maximumUsage" :placeholder="$t('common.message.enter', { field: $t('common.fields.maximumComponentUses') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.referencePoint')" prop="refDes">
          <el-input v-model="form.refDes" :placeholder="$t('common.message.enter', { field: $t('common.fields.referencePoint') })" />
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

<script setup name="BomComponent" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { listBomComponent, getBomComponent, delBomComponent, addBomComponent, updateBomComponent } from '@/api/mes/bomComponent';
import { BomComponentVO, BomComponentQuery, BomComponentForm } from '@/api/mes/bomComponent/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const bomComponentList = ref<BomComponentVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const bomComponentFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: BomComponentForm = {
  id: undefined,
  handle: undefined,
  bomBo: undefined,
  sequence: undefined,
  componentGbo: undefined,
  bomComponentType: undefined,
  useBomDefaults: undefined,
  assyDataTypeBo: undefined,
  qty: undefined,
  assemblyOperationBo: undefined,
  maximumUsage: undefined,
  refDes: undefined,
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
const data = reactive<PageData<BomComponentForm, BomComponentQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    handle: undefined,
    bomBo: undefined,
    sequence: undefined,
    componentGbo: undefined,
    bomComponentType: undefined,
    useBomDefaults: undefined,
    assyDataTypeBo: undefined,
    qty: undefined,
    assemblyOperationBo: undefined,
    maximumUsage: undefined,
    refDes: undefined,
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
    bomBo: [{ required: true, message: requiredFieldMessage('bomLine'), trigger: 'blur' }],
    sequence: [{ required: true, message: requiredFieldMessage('sequenceNumberAlt'), trigger: 'blur' }],
    componentGbo: [{ required: true, message: requiredFieldMessage('componentItemLine'), trigger: 'blur' }],
    bomComponentType: [{ required: true, message: requiredFieldMessage('materialComponentType'), trigger: 'change' }],
    useBomDefaults: [{ required: true, message: requiredFieldMessage('bomSubstitutionFlag'), trigger: 'blur' }],
    assyDataTypeBo: [{ required: true, message: requiredFieldMessage('assemblyDataTypeLine'), trigger: 'blur' }],
    qty: [{ required: true, message: requiredFieldMessage('quantity'), trigger: 'blur' }],
    assemblyOperationBo: [{ required: true, message: requiredFieldMessage('componentOperationLine'), trigger: 'blur' }],
    maximumUsage: [{ required: true, message: requiredFieldMessage('maximumComponentUses'), trigger: 'blur' }],
    refDes: [{ required: true, message: requiredFieldMessage('referencePoint'), trigger: 'blur' }],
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

/** 查询物料清单组件列表 */
const getList = async () => {
  loading.value = true;
  const res = await listBomComponent(queryParams.value);
  bomComponentList.value = res.rows;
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
  bomComponentFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: BomComponentVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加物料清单组件';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: BomComponentVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getBomComponent(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改物料清单组件';
};

/** 提交按钮 */
const submitForm = () => {
  bomComponentFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateBomComponent(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addBomComponent(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: BomComponentVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('bomComponent', _ids)).finally(() => (loading.value = false));
  await delBomComponent(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'mes/bomComponent/export',
    {
      ...queryParams.value
    },
    `bomComponent_${getExportTimestamp()}.xlsx`
  );
};

onMounted(() => {
  getList();
});
</script>
