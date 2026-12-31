<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item :label="$t('common.fields.palletNumberAlt')" prop="palletNo">
              <el-input v-model="queryParams.palletNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.palletNumberAlt') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('mes.palletSnCheck.verificationTime')" prop="checkTime">
              <el-date-picker clearable v-model="queryParams.checkTime" type="date" value-format="YYYY-MM-DD" :placeholder="$t('common.message.choose', { field: $t('mes.palletSnCheck.verificationTime') })" />
            </el-form-item>
            <el-form-item :label="$t('mes.palletSnCheck.verifiedQuantity')" prop="checkQuantity">
              <el-input v-model="queryParams.checkQuantity" :placeholder="$t('common.message.enter', { field: $t('mes.palletSnCheck.verifiedQuantity') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.createdBy')" prop="creator">
              <el-input v-model="queryParams.creator" :placeholder="$t('common.message.enter', { field: $t('common.fields.createdBy') })" clearable @keyup.enter="handleQuery" />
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
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['mes:palletSnCheck:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['mes:palletSnCheck:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['mes:palletSnCheck:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['mes:palletSnCheck:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="palletSnCheckList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column :label="$t('common.fields.uniqueId')" align="center" prop="id" v-if="true" />
        <el-table-column :label="$t('common.fields.palletNumberAlt')" align="center" prop="palletNo" />
        <el-table-column :label="$t('mes.palletSnCheck.verificationTime')" align="center" prop="checkTime" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.checkTime, '{y}-{m}-{d}') }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('mes.palletSnCheck.verifiedQuantity')" align="center" prop="checkQuantity" />
        <el-table-column :label="$t('common.fields.createdBy')" align="center" prop="creator" />
        <el-table-column :label="$t('common.label.createdAt')" align="center" prop="createTime" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.createTime, '{y}-{m}-{d}') }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.updatedBy')" align="center" prop="updater" />
        <el-table-column :label="$t('common.label.updatedAt')" align="center" prop="modifyTime" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.modifyTime, '{y}-{m}-{d}') }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['mes:palletSnCheck:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['mes:palletSnCheck:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改栈板SN核对结果对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="palletSnCheckFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item :label="$t('common.fields.palletNumberAlt')" prop="palletNo">
          <el-input v-model="form.palletNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.palletNumberAlt') })" />
        </el-form-item>
        <el-form-item :label="$t('mes.palletSnCheck.verificationTime')" prop="checkTime">
          <el-date-picker clearable v-model="form.checkTime" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('common.message.choose', { field: $t('mes.palletSnCheck.verificationTime') })"> </el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('mes.palletSnCheck.verifiedQuantity')" prop="checkQuantity">
          <el-input v-model="form.checkQuantity" :placeholder="$t('common.message.enter', { field: $t('mes.palletSnCheck.verifiedQuantity') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.createdBy')" prop="creator">
          <el-input v-model="form.creator" :placeholder="$t('common.message.enter', { field: $t('common.fields.createdBy') })" />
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

<script setup name="PalletSnCheck" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { listPalletSnCheck, getPalletSnCheck, delPalletSnCheck, addPalletSnCheck, updatePalletSnCheck } from '@/api/mes/palletSnCheck';
import { PalletSnCheckVO, PalletSnCheckQuery, PalletSnCheckForm } from '@/api/mes/palletSnCheck/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const palletSnCheckList = ref<PalletSnCheckVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const palletSnCheckFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: PalletSnCheckForm = {
  id: undefined,
  palletNo: undefined,
  checkTime: undefined,
  checkQuantity: undefined,
  creator: undefined
};
const data = reactive<PageData<PalletSnCheckForm, PalletSnCheckQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    palletNo: undefined,
    checkTime: undefined,
    checkQuantity: undefined,
    creator: undefined,
    params: {}
  },
  rules: {
    id: [{ required: true, message: requiredFieldMessage('uniqueId'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询栈板SN核对结果列表 */
const getList = async () => {
  loading.value = true;
  const res = await listPalletSnCheck(queryParams.value);
  palletSnCheckList.value = res.rows;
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
  palletSnCheckFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: PalletSnCheckVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加栈板SN核对结果';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: PalletSnCheckVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getPalletSnCheck(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改栈板SN核对结果';
};

/** 提交按钮 */
const submitForm = () => {
  palletSnCheckFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updatePalletSnCheck(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addPalletSnCheck(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: PalletSnCheckVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('palletSerialVerification', _ids)).finally(() => (loading.value = false));
  await delPalletSnCheck(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'mes/palletSnCheck/export',
    {
      ...queryParams.value
    },
    `palletSnCheck_${getExportTimestamp()}.xlsx`
  );
};

onMounted(() => {
  getList();
});
</script>
