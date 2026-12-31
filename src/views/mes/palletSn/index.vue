<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item :label="$t('common.fields.palletNumberAlt')" prop="palletNo">
              <el-input v-model="queryParams.palletNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.palletNumberAlt') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.serialNumber')" prop="sfc">
              <el-input v-model="queryParams.sfc" :placeholder="$t('common.message.enter', { field: $t('common.fields.serialNumber') })" clearable @keyup.enter="handleQuery" />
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
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['mes:palletSn:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['mes:palletSn:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['mes:palletSn:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['mes:palletSn:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" :columns="columns"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="palletSnList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column v-if="columns[0].visible" :label="$t('common.fields.palletNumberAlt')" align="center" prop="palletNo" />
        <el-table-column v-if="columns[1].visible" :label="$t('common.fields.serialNumber')" align="center" prop="sfc" />
        <el-table-column v-if="columns[2].visible" :label="$t('common.fields.sequenceNumber')" align="center" prop="sequence" />
        <el-table-column v-if="columns[3].visible" :label="$t('common.fields.createdBy')" align="center" prop="creator" />
        <el-table-column v-if="columns[4].visible" :label="$t('common.label.createdAt')" align="center" prop="createTime" />
        <el-table-column v-if="columns[5].visible" :label="$t('common.fields.updatedBy')" align="center" prop="updater" />
        <el-table-column v-if="columns[6].visible" :label="$t('common.label.updatedAt')" align="center" prop="modifyTime" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['mes:palletSn:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['mes:palletSn:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改栈板SN对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="palletSnFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item :label="$t('common.fields.palletNumberAlt')" prop="palletNo">
          <el-input v-model="form.palletNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.palletNumberAlt') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.serialNumber')" prop="sfc">
          <el-input v-model="form.sfc" :placeholder="$t('common.message.enter', { field: $t('common.fields.serialNumber') })" />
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

<script setup name="PalletSn" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { listPalletSn, getPalletSn, delPalletSn, addPalletSn, updatePalletSn } from '@/api/mes/palletSn';
import { PalletSnVO, PalletSnQuery, PalletSnForm } from '@/api/mes/palletSn/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const palletSnList = ref<PalletSnVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const palletSnFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: PalletSnForm = {
  id: undefined,
  palletNo: undefined,
  sequence: undefined,
  sfc: undefined
};
const data = reactive<PageData<PalletSnForm, PalletSnQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    palletNo: undefined,
    sequence: undefined,
    sfc: undefined,
    params: {}
  },
  rules: {
    id: [{ required: true, message: requiredFieldMessage('uniqueId'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

// 创建响应式数组对象
const columns = ref<FieldOption[]>([
  { key: 1, label: translateMessage('common.fields.palletNumberAlt'), visible: true },
  { key: 2, label: 'SN', visible: true },
  { key: 3, label: translateMessage('common.fields.sequenceNumber'), visible: true },
  { key: 4, label: translateMessage('common.fields.createdBy'), visible: false },
  { key: 5, label: translateMessage('common.label.createdAt'), visible: false },
  { key: 6, label: translateMessage('common.fields.updatedBy'), visible: false },
  { key: 7, label: translateMessage('common.label.updatedAt'), visible: false }
]);

/** 查询栈板SN列表 */
const getList = async () => {
  loading.value = true;
  const res = await listPalletSn(queryParams.value);
  palletSnList.value = res.rows;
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
  palletSnFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: PalletSnVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加栈板SN';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: PalletSnVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getPalletSn(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改栈板SN';
};

/** 提交按钮 */
const submitForm = () => {
  palletSnFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updatePalletSn(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addPalletSn(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: PalletSnVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('palletSerialNumber', _ids)).finally(() => (loading.value = false));
  await delPalletSn(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'mes/palletSn/export',
    {
      ...queryParams.value
    },
    `palletSn_${getExportTimestamp()}.xlsx`
  );
};

onMounted(() => {
  getList();
});
</script>
