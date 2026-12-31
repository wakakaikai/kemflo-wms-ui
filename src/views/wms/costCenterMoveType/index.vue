<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item :label="$t('common.fields.costCenter')" prop="costCenter">
              <el-input v-model="queryParams.costCenter" :placeholder="$t('common.message.enter', { field: $t('common.fields.costCenter') })" :disabled="isCostCenterScoped" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('wms.common.costCenterName')" prop="costCenterName">
              <el-input v-model="queryParams.costCenterName" :placeholder="$t('common.message.enter', { field: $t('wms.common.costCenterName') })" :disabled="isCostCenterScoped" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.movementType')" prop="moveType">
              <el-input v-model="queryParams.moveType" :placeholder="$t('common.message.enter', { field: $t('common.fields.movementType') })" clearable @keyup.enter="handleQuery" />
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
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['wms:costCenterMoveType:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['wms:costCenterMoveType:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['wms:costCenterMoveType:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['wms:costCenterMoveType:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="costCenterMoveTypeList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column :label="$t('common.fields.uniqueId')" align="center" prop="id" v-if="true" />
        <el-table-column :label="$t('common.fields.movementType')" align="center" prop="moveType" />
        <el-table-column :label="$t('common.fields.costCenter')" align="center" prop="costCenter" />
        <el-table-column :label="$t('wms.common.costCenterName')" align="center" prop="costCenterName" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['wms:costCenterMoveType:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['wms:costCenterMoveType:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改成本中心移动类型对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="costCenterMoveTypeFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item :label="$t('common.fields.costCenter')" prop="costCenter">
          <el-input v-model="form.costCenter" :placeholder="$t('common.message.enter', { field: $t('common.fields.costCenter') })" :disabled="isCostCenterScoped" />
        </el-form-item>
        <el-form-item :label="$t('wms.common.costCenterName')" prop="costCenterName">
          <el-input v-model="form.costCenterName" :placeholder="$t('common.message.enter', { field: $t('wms.common.costCenterName') })" :disabled="isCostCenterScoped" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.movementType')" prop="moveType">
          <el-input v-model="form.moveType" :placeholder="$t('common.message.enter', { field: $t('common.fields.movementType') })" />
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

<script setup name="CostCenterMoveType" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { listCostCenterMoveType, getCostCenterMoveType, delCostCenterMoveType, addCostCenterMoveType, updateCostCenterMoveType } from '@/api/wms/costCenterMoveType';
import { CostCenterMoveTypeVO, CostCenterMoveTypeQuery, CostCenterMoveTypeForm } from '@/api/wms/costCenterMoveType/types';

interface Props {
  costCenter?: string;
  costCenterName?: string;
}

const props = withDefaults(defineProps<Props>(), {
  costCenter: '',
  costCenterName: ''
});

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const costCenterMoveTypeList = ref<CostCenterMoveTypeVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const isCostCenterScoped = computed(() => Boolean(props.costCenter));

const queryFormRef = ref<ElFormInstance>();
const costCenterMoveTypeFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: CostCenterMoveTypeForm = {
  id: undefined,
  moveType: undefined,
  costCenter: undefined,
  costCenterName: undefined,
}
const data = reactive<PageData<CostCenterMoveTypeForm, CostCenterMoveTypeQuery>>({
  form: {...initFormData},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    moveType: undefined,
    costCenter: undefined,
    costCenterName: undefined,
    params: {
    }
  },
  rules: {
    id: [
      { required: true, message: requiredFieldMessage('uniqueId'), trigger: "blur" }
    ],
    costCenter: [
      { required: true, message: requiredFieldMessage('costCenter'), trigger: "blur" }
    ],
    moveType: [
      { required: true, message: requiredFieldMessage('movementType'), trigger: "blur" }
    ],
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询成本中心移动类型列表 */
const getList = async () => {
  loading.value = true;
  const res = await listCostCenterMoveType({
    ...queryParams.value,
    costCenterName: isCostCenterScoped.value ? undefined : queryParams.value.costCenterName
  });
  costCenterMoveTypeList.value = res.rows;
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
  costCenterMoveTypeFormRef.value?.resetFields();
  form.value = {
    ...initFormData,
    costCenter: props.costCenter || undefined,
    costCenterName: props.costCenterName || undefined
  };
}

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value?.resetFields();
  queryParams.value.costCenter = props.costCenter || undefined;
  queryParams.value.costCenterName = props.costCenterName || undefined;
  handleQuery();
}

/** 多选框选中数据 */
const handleSelectionChange = (selection: CostCenterMoveTypeVO[]) => {
  ids.value = selection.map(item => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
}

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = "添加成本中心移动类型";
}

/** 修改按钮操作 */
const handleUpdate = async (row?: CostCenterMoveTypeVO) => {
  reset();
  const _id = row?.id || ids.value[0]
  const res = await getCostCenterMoveType(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = "修改成本中心移动类型";
}

/** 提交按钮 */
const submitForm = () => {
  costCenterMoveTypeFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateCostCenterMoveType(form.value).finally(() =>  buttonLoading.value = false);
      } else {
        await addCostCenterMoveType(form.value).finally(() =>  buttonLoading.value = false);
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
}

/** 删除按钮操作 */
const handleDelete = async (row?: CostCenterMoveTypeVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('costCenterMovementType', _ids)).finally(() => loading.value = false);
  await delCostCenterMoveType(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
}

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download('wms/costCenterMoveType/export', {
    ...queryParams.value,
    costCenterName: isCostCenterScoped.value ? undefined : queryParams.value.costCenterName
  }, `costCenterMoveType_${getExportTimestamp()}.xlsx`)
}

watch(
  () => [props.costCenter, props.costCenterName],
  ([costCenter, costCenterName]) => {
    queryParams.value.costCenter = costCenter || undefined;
    queryParams.value.costCenterName = costCenterName || undefined;
    queryParams.value.pageNum = 1;
    getList();
  },
  { immediate: true }
);
</script>
