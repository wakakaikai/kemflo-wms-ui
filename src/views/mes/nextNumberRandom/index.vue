<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item :label="$t('common.fields.randomNumberId')" prop="randomCode">
              <el-input v-model="queryParams.randomCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.randomNumberId') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.description')" prop="description">
              <el-input v-model="queryParams.description" :placeholder="$t('common.message.enter', { field: $t('common.fields.description') })" clearable @keyup.enter="handleQuery" />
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
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['mes:nextNumberRandom:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['mes:nextNumberRandom:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['mes:nextNumberRandom:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['mes:nextNumberRandom:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="nextNumberRandomList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column :label="$t('common.fields.randomNumberId')" align="center" prop="randomCode" />
        <el-table-column :label="$t('common.fields.description')" align="center" prop="description" />
        <el-table-column :label="$t('common.fields.randomNumberRange')" align="center" prop="letterRange" />
        <el-table-column :label="$t('common.label.remark')" align="center" prop="remark" />
        <el-table-column :label="$t('common.fields.createdBy')" align="center" prop="creator" />
        <el-table-column :label="$t('common.label.createdAt')" align="center" prop="createTime" width="180" />
        <el-table-column :label="$t('common.fields.updatedBy')" align="center" prop="updater" />
        <el-table-column :label="$t('common.label.updatedAt')" align="center" prop="modifyTime" width="180" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['mes:nextNumberRandom:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['mes:nextNumberRandom:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改编号规则随机数对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="nextNumberRandomFormRef" :model="form" :rules="rules" label-width="auto">
        <el-form-item :label="$t('common.fields.randomNumberId')" prop="randomCode">
          <el-input v-model="form.randomCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.randomNumberId') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.description')" prop="description">
          <el-input v-model="form.description" :placeholder="$t('common.message.enter', { field: $t('common.fields.description') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.randomNumberRange')" prop="letterRange">
          <el-input v-model="form.letterRange" :placeholder="$t('common.message.enter', { field: $t('common.fields.randomNumberRange') })" />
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

<script setup name="NextNumberRandom" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { listNextNumberRandom, getNextNumberRandom, delNextNumberRandom, addNextNumberRandom, updateNextNumberRandom } from '@/api/mes/nextNumberRandom';
import { NextNumberRandomVO, NextNumberRandomQuery, NextNumberRandomForm } from '@/api/mes/nextNumberRandom/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const nextNumberRandomList = ref<NextNumberRandomVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const nextNumberRandomFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: NextNumberRandomForm = {
  id: undefined,
  handle: undefined,
  site: undefined,
  randomCode: undefined,
  description: undefined,
  letterRange: undefined,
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
};
const data = reactive<PageData<NextNumberRandomForm, NextNumberRandomQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    handle: undefined,
    site: undefined,
    randomCode: undefined,
    description: undefined,
    letterRange: undefined,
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
    params: {}
  },
  rules: {
    id: [{ required: true, message: requiredFieldMessage('uniqueRecordId'), trigger: 'blur' }],
    handle: [{ required: true, message: requiredFieldMessage('lineNumber'), trigger: 'blur' }],
    site: [{ required: true, message: requiredFieldMessage('tenantId'), trigger: 'blur' }],
    randomCode: [{ required: true, message: requiredFieldMessage('randomNumberId'), trigger: 'blur' }],
    description: [{ required: true, message: requiredFieldMessage('description'), trigger: 'blur' }],
    letterRange: [{ required: true, message: requiredFieldMessage('randomNumberRange'), trigger: 'blur' }],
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
    secOuId: [{ required: true, message: requiredFieldMessage('ownerCompanyId'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询编号规则随机数列表 */
const getList = async () => {
  loading.value = true;
  const res = await listNextNumberRandom(queryParams.value);
  nextNumberRandomList.value = res.rows;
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
  nextNumberRandomFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: NextNumberRandomVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加编号规则随机数';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: NextNumberRandomVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getNextNumberRandom(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改编号规则随机数';
};

/** 提交按钮 */
const submitForm = () => {
  nextNumberRandomFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateNextNumberRandom(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addNextNumberRandom(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: NextNumberRandomVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('numberingRuleRandomValue', _ids)).finally(() => (loading.value = false));
  await delNextNumberRandom(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'mes/nextNumberRandom/export',
    {
      ...queryParams.value
    },
    `nextNumberRandom_${getExportTimestamp()}.xlsx`
  );
};

onMounted(() => {
  getList();
});
</script>
