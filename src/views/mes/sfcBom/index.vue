<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item :label="$t('common.fields.barcodeLine')" prop="sfcBo">
              <el-input v-model="queryParams.sfcBo" :placeholder="$t('common.message.enter', { field: $t('common.fields.barcodeLine') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.bomLineAlt')" prop="bomBo">
              <el-input v-model="queryParams.bomBo" :placeholder="$t('common.message.enter', { field: $t('common.fields.bomLineAlt') })" clearable @keyup.enter="handleQuery" />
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
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['mes:sfcBom:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['mes:sfcBom:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['mes:sfcBom:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['mes:sfcBom:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="sfcBomList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column :label="$t('common.fields.barcodeLine')" align="center" prop="sfcBo" />
        <el-table-column :label="$t('common.fields.bomLineAlt')" align="center" prop="bomBo" />
        <el-table-column :label="$t('common.label.remark')" align="center" prop="remark" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['mes:sfcBom:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['mes:sfcBom:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>

    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="sfcBomFormRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item :label="$t('common.fields.barcodeLine')" prop="sfcBo">
          <el-input v-model="form.sfcBo" :placeholder="$t('common.message.enter', { field: $t('common.fields.barcodeLine') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.bomLineAlt')" prop="bomBo">
          <el-input v-model="form.bomBo" :placeholder="$t('common.message.enter', { field: $t('common.fields.bomLineAlt') })" />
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

<script setup name="SfcBom" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { listSfcBom, getSfcBom, delSfcBom, addSfcBom, updateSfcBom } from '@/api/mes/sfcBom';
import { SfcBomVO, SfcBomQuery, SfcBomForm } from '@/api/mes/sfcBom/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const sfcBomList = ref<SfcBomVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const sfcBomFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: SfcBomForm = {
  id: undefined,
  sfcBo: undefined,
  bomBo: undefined,
  remark: undefined
};

const data = reactive<PageData<SfcBomForm, SfcBomQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    sfcBo: undefined,
    bomBo: undefined,
    params: {}
  },
  rules: {
    sfcBo: [{ required: true, message: requiredFieldMessage('barcodeLine'), trigger: 'blur' }],
    bomBo: [{ required: true, message: requiredFieldMessage('bomLineAlt'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

const getList = async () => {
  loading.value = true;
  const res = await listSfcBom(queryParams.value);
  sfcBomList.value = res.rows;
  total.value = res.total;
  loading.value = false;
};

const cancel = () => {
  reset();
  dialog.visible = false;
};

const reset = () => {
  form.value = { ...initFormData };
  sfcBomFormRef.value?.resetFields();
};

const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
};

const resetQuery = () => {
  queryFormRef.value?.resetFields();
  handleQuery();
};

const handleSelectionChange = (selection: SfcBomVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加条码BOM';
};

const handleUpdate = async (row?: SfcBomVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getSfcBom(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改条码BOM';
};

const submitForm = () => {
  sfcBomFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateSfcBom(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addSfcBom(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

const handleDelete = async (row?: SfcBomVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('barcodeBom', _ids));
  await delSfcBom(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

const handleExport = () => {
  proxy?.download(
    'mes/sfcBom/export',
    {
      ...queryParams.value
    },
    `sfcBom_${getExportTimestamp()}.xlsx`
  );
};

onMounted(() => {
  getList();
});
</script>
