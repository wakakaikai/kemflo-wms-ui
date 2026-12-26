<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item :label="$t('fields.workOrderNumber')" prop="workOrderNo">
              <el-input v-model="queryParams.workOrderNo" :placeholder="$t('common.enter', { field: $t('fields.workOrderNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('fields.componentItemNumber')" prop="componentMaterial">
              <el-input v-model="queryParams.componentMaterial" :placeholder="$t('common.enter', { field: $t('fields.componentItemNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleQuery">{{ $t('common.search') }}</el-button>
              <el-button icon="Refresh" @click="resetQuery">{{ $t('common.reset') }}</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </div>
    </transition>

    <el-card shadow="never">
      <template #header>
        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5">
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['wms:workOrderBom:add']">{{ $t('common.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['wms:workOrderBom:edit']">{{ $t('common.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['wms:workOrderBom:remove']">{{ $t('common.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['wms:workOrderBom:export']">{{ $t('common.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" :columns="columns"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="workOrderBomList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column v-if="columns[0].visible" :label="$t('fields.workOrderNumber')" align="center" prop="workOrderNo" min-width="130" />
        <el-table-column v-if="columns[1].visible" :label="$t('pageLabels.reservationNo')" align="center" prop="reserveNo" min-width="130" />
        <el-table-column v-if="columns[2].visible" label="预留单项次" align="center" prop="reserveItemNo" min-width="100" />
        <el-table-column v-if="columns[3].visible" :label="$t('fields.componentItemNumber')" align="center" prop="componentMaterial" min-width="150" />
        <el-table-column v-if="columns[4].visible" label="组件描述" align="left" prop="componentDesc" show-overflow-tooltip min-width="300" />
        <el-table-column v-if="columns[5].visible" :label="$t('fields.requiredQuantity')" align="center" prop="componentQty" min-width="120" />
        <el-table-column v-if="columns[6].visible" :label="$t('fields.baseUnit')" align="center" prop="inventoryUnit" />
        <el-table-column v-if="columns[7].visible" :label="$t('fields.quantity')" align="center" prop="issueUomQty" min-width="120" />
        <el-table-column v-if="columns[8].visible" :label="$t('fields.unit')" align="center" prop="unit" />
        <el-table-column v-if="columns[9].visible" label="已发料数量" align="center" prop="issuedQty" min-width="120" />
        <el-table-column v-if="columns[10].visible" :label="$t('fields.conversionRatio')" align="center" prop="conversionRatio" />
        <el-table-column v-if="columns[11].visible" :label="$t('common.createdAt')" align="center" prop="createTime" />
        <el-table-column v-if="columns[12].visible" :label="$t('fields.createdBy')" align="center" prop="createByName" />
        <el-table-column v-if="columns[13].visible" :label="$t('common.updatedAt')" align="center" prop="updateTime" />
        <el-table-column v-if="columns[14].visible" :label="$t('fields.updatedBy')" align="center" prop="updateByName" />
        <el-table-column v-if="columns[15].visible" :label="$t('common.remark')" align="center" prop="remark" />
        <el-table-column :label="$t('common.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['wms:workOrderBom:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['wms:workOrderBom:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改工单BOM对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="workOrderBomFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item :label="$t('fields.workOrderNumber')" prop="workOrderNo">
          <el-input v-model="form.workOrderNo" :placeholder="$t('common.enter', { field: $t('fields.workOrderNumber') })" :readonly="!!workOrderNo" />
        </el-form-item>
        <el-form-item :label="$t('fields.componentItemNumber')" prop="componentMaterial">
          <el-input v-model="form.componentMaterial" :placeholder="$t('common.enter', { field: $t('fields.componentItemNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.componentQuantity')" prop="componentQty">
          <el-input v-model="form.componentQty" :placeholder="$t('common.enter', { field: $t('fields.componentQuantity') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.issueQuantity')" prop="issuedQty">
          <el-input v-model="form.issuedQty" :placeholder="$t('common.enter', { field: $t('fields.issueQuantity') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.unit')" prop="unit">
          <el-input v-model="form.unit" :placeholder="$t('common.enter', { field: $t('fields.unit') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.conversionRatio')" prop="conversionRatio">
          <el-input v-model="form.conversionRatio" :placeholder="$t('common.enter', { field: $t('fields.conversionRatio') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.baseUnit')" prop="inventoryUnit">
          <el-input v-model="form.inventoryUnit" :placeholder="$t('common.enter', { field: $t('fields.baseUnit') })" />
        </el-form-item>
        <el-form-item :label="$t('common.remark')" prop="remark">
          <el-input v-model="form.remark" :placeholder="$t('common.enter', { field: $t('fields.remark') })" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button :loading="buttonLoading" type="primary" @click="submitForm">{{ $t('common.confirm') }}</el-button>
          <el-button @click="cancel">{{ $t('common.cancel') }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="WorkOrderBom" lang="ts">
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { listWorkOrderBom, getWorkOrderBom, delWorkOrderBom, addWorkOrderBom, updateWorkOrderBom } from '@/api/wms/workOrderBom';
import { WorkOrderBomVO, WorkOrderBomQuery, WorkOrderBomForm } from '@/api/wms/workOrderBom/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const workOrderBomList = ref<WorkOrderBomVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const workOrderBomFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const props = defineProps({
  workOrderNo: {
    type: String,
    required: true
  }
});

const initFormData: WorkOrderBomForm = {
  id: undefined,
  workOrderNo: '',
  componentMaterial: undefined,
  componentQty: undefined,
  issuedQty: undefined,
  unit: undefined,
  remark: undefined
};

const data = reactive<PageData<WorkOrderBomForm, WorkOrderBomQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    workOrderNo: '',
    componentMaterial: undefined,
    componentQty: undefined,
    issuedQty: undefined,
    unit: undefined,
    params: {}
  },
  rules: {
    id: [{ required: true, message: requiredFieldMessage('uniqueId'), trigger: 'blur' }],
    workOrderNo: [{ required: true, message: requiredFieldMessage('workOrderNumber'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

// 列显隐信息
const columns = ref<FieldOption[]>([
  { key: 0, label: `工单号`, visible: true, children: [] },
  { key: 1, label: `预留单号`, visible: true, children: [] },
  { key: 2, label: `预留单号`, visible: true, children: [] },
  { key: 3, label: `组件料号`, visible: true, children: [] },
  { key: 4, label: `组件描述`, visible: true, children: [] },
  { key: 5, label: `需求数量`, visible: true, children: [] },
  { key: 6, label: `基本单位`, visible: true, children: [] },
  { key: 7, label: `数量`, visible: true, children: [] },
  { key: 8, label: `单位`, visible: true, children: [] },
  { key: 9, label: `已发料数量`, visible: true, children: [] },
  { key: 10, label: `换算比例`, visible: true, children: [] },
  { key: 11, label: `创建时间`, visible: false, children: [] },
  { key: 12, label: `创建者`, visible: false, children: [] },
  { key: 13, label: `更新时间`, visible: false, children: [] },
  { key: 14, label: `更新者`, visible: false, children: [] },
  { key: 15, label: `备注`, visible: false, children: [] }
]);

/** 查询工单BOM列表 */
const getList = async () => {
  loading.value = true;
  queryParams.value.workOrderNo = props.workOrderNo;
  const res = await listWorkOrderBom(queryParams.value);
  workOrderBomList.value = res.rows;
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
  form.value = { ...initFormData, workOrderNo: props.workOrderNo };
  workOrderBomFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: WorkOrderBomVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  // 设置工单号为父组件传递的值
  form.value.workOrderNo = props.workOrderNo;
  dialog.visible = true;
  dialog.title = '添加工单BOM';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: WorkOrderBomVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getWorkOrderBom(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改工单BOM';
};

/** 提交按钮 */
const submitForm = () => {
  workOrderBomFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      // 确保工单号始终是父组件传递的值
      form.value.workOrderNo = props.workOrderNo;
      if (form.value.id) {
        await updateWorkOrderBom(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addWorkOrderBom(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: WorkOrderBomVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('workOrderBom', _ids)).finally(() => (loading.value = false));
  await delWorkOrderBom(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.deleted'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'wms/workOrderBom/export',
    {
      ...queryParams.value
    },
    `workOrderBom_${new Date().getTime()}.xlsx`
  );
};

onMounted(() => {
  getList();
});

// 监听父组件传递的工单号变化
watch(
  () => props.workOrderNo,
  () => {
    getList();
  }
);
</script>
