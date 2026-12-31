<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item :label="$t('common.fields.hiddenCodeGroupLine')" prop="hiddenCodeGroupBo">
              <el-input v-model="queryParams.hiddenCodeGroupBo" :placeholder="$t('common.message.enter', { field: $t('common.fields.hiddenCodeGroupLine') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.sequenceNumberAlt')" prop="sequence">
              <el-input v-model="queryParams.sequence" :placeholder="$t('common.message.enter', { field: $t('common.fields.sequenceNumberAlt') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('mes.hiddenCodeDetail.originalCodeValue')" prop="plainCode">
              <el-input v-model="queryParams.plainCode" :placeholder="$t('common.message.enter', { field: $t('mes.hiddenCodeDetail.originalCodeValue') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('mes.common.hiddenCodeValue')" prop="hiddenCode">
              <el-input v-model="queryParams.hiddenCode" :placeholder="$t('common.message.enter', { field: $t('mes.common.hiddenCodeValue') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.organizationId')" prop="belongOrgId">
              <el-input v-model="queryParams.belongOrgId" :placeholder="$t('common.message.enter', { field: $t('common.fields.organizationId') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.tenantOrganizationId')" prop="tenantOrgId">
              <el-input v-model="queryParams.tenantOrgId" :placeholder="$t('common.message.enter', { field: $t('common.fields.tenantOrganizationId') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.creatorId')" prop="createUserId">
              <el-input v-model="queryParams.createUserId" :placeholder="$t('common.message.enter', { field: $t('common.fields.creatorId') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.recordCreator')" prop="creator">
              <el-input v-model="queryParams.creator" :placeholder="$t('common.message.enter', { field: $t('common.fields.recordCreator') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.lastEditorId')" prop="modifyUserId">
              <el-input v-model="queryParams.modifyUserId" :placeholder="$t('common.message.enter', { field: $t('common.fields.lastEditorId') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.lastEditor')" prop="updater">
              <el-input v-model="queryParams.updater" :placeholder="$t('common.message.enter', { field: $t('common.fields.lastEditor') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.lastUpdateTime')" prop="modifyTime">
              <el-date-picker clearable
                v-model="queryParams.modifyTime"
                type="date"
                value-format="YYYY-MM-DD"
                :placeholder="$t('common.message.choose', { field: $t('common.fields.lastUpdateTime') })"
              />
            </el-form-item>
            <el-form-item :label="$t('common.fields.deletionFlagField')" prop="deleteFlag">
              <el-input v-model="queryParams.deleteFlag" :placeholder="$t('common.message.enter', { field: $t('common.fields.deletionFlagField') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.lockVersion')" prop="auditDataVersion">
              <el-input v-model="queryParams.auditDataVersion" :placeholder="$t('common.message.enter', { field: $t('common.fields.lockVersion') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.ownerOrganizationId')" prop="secBuId">
              <el-input v-model="queryParams.secBuId" :placeholder="$t('common.message.enter', { field: $t('common.fields.ownerOrganizationId') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.ownerEmployeeId')" prop="secUserId">
              <el-input v-model="queryParams.secUserId" :placeholder="$t('common.message.enter', { field: $t('common.fields.ownerEmployeeId') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.ownerCompanyId')" prop="secOuId">
              <el-input v-model="queryParams.secOuId" :placeholder="$t('common.message.enter', { field: $t('common.fields.ownerCompanyId') })" clearable @keyup.enter="handleQuery" />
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
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['mes:hiddenCodeDetail:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['mes:hiddenCodeDetail:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['mes:hiddenCodeDetail:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['mes:hiddenCodeDetail:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="hiddenCodeDetailList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column :label="$t('common.fields.uniqueRecordId')" align="center" prop="id" v-if="true" />
        <el-table-column :label="$t('common.fields.hiddenCodeGroupLine')" align="center" prop="hiddenCodeGroupBo" />
        <el-table-column :label="$t('common.fields.sequenceNumberAlt')" align="center" prop="sequence" />
        <el-table-column :label="$t('mes.hiddenCodeDetail.originalCodeValue')" align="center" prop="plainCode" />
        <el-table-column :label="$t('mes.common.hiddenCodeValue')" align="center" prop="hiddenCode" />
        <el-table-column :label="$t('common.fields.organizationId')" align="center" prop="belongOrgId" />
        <el-table-column :label="$t('common.fields.tenantOrganizationId')" align="center" prop="tenantOrgId" />
        <el-table-column :label="$t('common.label.remark')" align="center" prop="remark" />
        <el-table-column :label="$t('common.fields.creatorId')" align="center" prop="createUserId" />
        <el-table-column :label="$t('common.fields.recordCreator')" align="center" prop="creator" />
        <el-table-column :label="$t('common.fields.lastEditorId')" align="center" prop="modifyUserId" />
        <el-table-column :label="$t('common.fields.lastEditor')" align="center" prop="updater" />
        <el-table-column :label="$t('common.fields.lastUpdateTime')" align="center" prop="modifyTime" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.modifyTime, '{y}-{m}-{d}') }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.deletionFlagField')" align="center" prop="deleteFlag" />
        <el-table-column :label="$t('common.fields.lockVersion')" align="center" prop="auditDataVersion" />
        <el-table-column :label="$t('common.fields.ownerOrganizationId')" align="center" prop="secBuId" />
        <el-table-column :label="$t('common.fields.ownerEmployeeId')" align="center" prop="secUserId" />
        <el-table-column :label="$t('common.fields.ownerCompanyId')" align="center" prop="secOuId" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['mes:hiddenCodeDetail:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['mes:hiddenCodeDetail:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改隐码变量详情对照对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="hiddenCodeDetailFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item :label="$t('common.fields.hiddenCodeGroupLine')" prop="hiddenCodeGroupBo">
          <el-input v-model="form.hiddenCodeGroupBo" :placeholder="$t('common.message.enter', { field: $t('common.fields.hiddenCodeGroupLine') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.sequenceNumberAlt')" prop="sequence">
          <el-input v-model="form.sequence" :placeholder="$t('common.message.enter', { field: $t('common.fields.sequenceNumberAlt') })" />
        </el-form-item>
        <el-form-item :label="$t('mes.hiddenCodeDetail.originalCodeValue')" prop="plainCode">
          <el-input v-model="form.plainCode" :placeholder="$t('common.message.enter', { field: $t('mes.hiddenCodeDetail.originalCodeValue') })" />
        </el-form-item>
        <el-form-item :label="$t('mes.common.hiddenCodeValue')" prop="hiddenCode">
          <el-input v-model="form.hiddenCode" :placeholder="$t('common.message.enter', { field: $t('mes.common.hiddenCodeValue') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.organizationId')" prop="belongOrgId">
          <el-input v-model="form.belongOrgId" :placeholder="$t('common.message.enter', { field: $t('common.fields.organizationId') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.tenantOrganizationId')" prop="tenantOrgId">
          <el-input v-model="form.tenantOrgId" :placeholder="$t('common.message.enter', { field: $t('common.fields.tenantOrganizationId') })" />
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
          <el-date-picker clearable
            v-model="form.modifyTime"
            type="datetime"
            value-format="YYYY-MM-DD HH:mm:ss"
            :placeholder="$t('common.message.choose', { field: $t('common.fields.lastUpdateTime') })">
          </el-date-picker>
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

<script setup name="HiddenCodeDetail" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, validationMessage, translateDialogTitle } from '@/utils/i18n';
import { listHiddenCodeDetail, getHiddenCodeDetail, delHiddenCodeDetail, addHiddenCodeDetail, updateHiddenCodeDetail } from '@/api/mes/hiddenCodeDetail';
import { HiddenCodeDetailVO, HiddenCodeDetailQuery, HiddenCodeDetailForm } from '@/api/mes/hiddenCodeDetail/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const hiddenCodeDetailList = ref<HiddenCodeDetailVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const hiddenCodeDetailFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: HiddenCodeDetailForm = {
  id: undefined,
  hiddenCodeGroupBo: undefined,
  sequence: undefined,
  plainCode: undefined,
  hiddenCode: undefined,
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
  secOuId: undefined
}
const data = reactive<PageData<HiddenCodeDetailForm, HiddenCodeDetailQuery>>({
  form: {...initFormData},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    hiddenCodeGroupBo: undefined,
    sequence: undefined,
    plainCode: undefined,
    hiddenCode: undefined,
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
    params: {
    }
  },
  rules: {
    id: [
      { required: true, message: requiredFieldMessage('uniqueRecordId'), trigger: "blur" }
    ],
    hiddenCodeGroupBo: [
      { required: true, message: requiredFieldMessage('hiddenCodeGroupLine'), trigger: "blur" }
    ],
    sequence: [
      { required: true, message: requiredFieldMessage('sequenceNumberAlt'), trigger: "blur" }
    ],
    plainCode: [
      { required: true, message: validationMessage('common.validation.visibleCodeRequired'), trigger: "blur" }
    ],
    hiddenCode: [
      { required: true, message: validationMessage('common.validation.hiddenCodeRequired'), trigger: "blur" }
    ],
    belongOrgId: [
      { required: true, message: requiredFieldMessage('organizationId'), trigger: "blur" }
    ],
    tenantOrgId: [
      { required: true, message: requiredFieldMessage('tenantOrganizationId'), trigger: "blur" }
    ],
    remark: [
      { required: true, message: requiredFieldMessage('remark'), trigger: "blur" }
    ],
    createUserId: [
      { required: true, message: requiredFieldMessage('creatorId'), trigger: "blur" }
    ],
    creator: [
      { required: true, message: requiredFieldMessage('recordCreator'), trigger: "blur" }
    ],
    modifyUserId: [
      { required: true, message: requiredFieldMessage('lastEditorId'), trigger: "blur" }
    ],
    updater: [
      { required: true, message: requiredFieldMessage('lastEditor'), trigger: "blur" }
    ],
    modifyTime: [
      { required: true, message: requiredFieldMessage('lastUpdateTime'), trigger: "blur" }
    ],
    deleteFlag: [
      { required: true, message: requiredFieldMessage('deletionFlagField'), trigger: "blur" }
    ],
    auditDataVersion: [
      { required: true, message: requiredFieldMessage('lockVersion'), trigger: "blur" }
    ],
    secBuId: [
      { required: true, message: requiredFieldMessage('ownerOrganizationId'), trigger: "blur" }
    ],
    secUserId: [
      { required: true, message: requiredFieldMessage('ownerEmployeeId'), trigger: "blur" }
    ],
    secOuId: [
      { required: true, message: requiredFieldMessage('ownerCompanyId'), trigger: "blur" }
    ]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询隐码变量详情对照列表 */
const getList = async () => {
  loading.value = true;
  const res = await listHiddenCodeDetail(queryParams.value);
  hiddenCodeDetailList.value = res.rows;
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
  hiddenCodeDetailFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: HiddenCodeDetailVO[]) => {
  ids.value = selection.map(item => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
}

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = "添加隐码变量详情对照";
}

/** 修改按钮操作 */
const handleUpdate = async (row?: HiddenCodeDetailVO) => {
  reset();
  const _id = row?.id || ids.value[0]
  const res = await getHiddenCodeDetail(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = "修改隐码变量详情对照";
}

/** 提交按钮 */
const submitForm = () => {
  hiddenCodeDetailFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateHiddenCodeDetail(form.value).finally(() =>  buttonLoading.value = false);
      } else {
        await addHiddenCodeDetail(form.value).finally(() =>  buttonLoading.value = false);
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
}

/** 删除按钮操作 */
const handleDelete = async (row?: HiddenCodeDetailVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('hiddenCodeMapping', _ids)).finally(() => loading.value = false);
  await delHiddenCodeDetail(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
}

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download('mes/hiddenCodeDetail/export', {
    ...queryParams.value
  }, `hiddenCodeDetail_${getExportTimestamp()}.xlsx`)
}

onMounted(() => {
  getList();
});
</script>
