<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item :label="$t('wms.common.planId')" prop="planId">
              <el-input v-model="queryParams.planId" :placeholder="$t('common.message.enter', { field: $t('wms.common.planId') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('wms.allocationDetail.planNumber')" prop="planNo">
              <el-input v-model="queryParams.planNo" :placeholder="$t('common.message.enter', { field: $t('wms.allocationDetail.planNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.workOrderNumber')" prop="workOrderNo">
              <el-input v-model="queryParams.workOrderNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.workOrderNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.materialCode')" prop="materialCode">
              <el-input v-model="queryParams.materialCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialCode') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.batchNumber')" prop="batchCode">
              <el-input v-model="queryParams.batchCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.batchNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.locationCode')" prop="locationCode">
              <el-input v-model="queryParams.locationCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.locationCode') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.requiredQuantity')" prop="requiredQuantity">
              <el-input v-model="queryParams.requiredQuantity" :placeholder="$t('common.message.enter', { field: $t('common.fields.requiredQuantity') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('wms.common.allocatedQuantity')" prop="allocatedQuantity">
              <el-input v-model="queryParams.allocatedQuantity" :placeholder="$t('common.message.enter', { field: $t('wms.common.allocatedQuantity') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('wms.common.pickingSequence')" prop="pickSequence">
              <el-input v-model="queryParams.pickSequence" :placeholder="$t('common.message.enter', { field: $t('wms.common.pickingSequence') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('wms.allocationDetail.pickingRouteGroup')" prop="pickPathGroup">
              <el-input v-model="queryParams.pickPathGroup" :placeholder="$t('common.message.enter', { field: $t('wms.allocationDetail.pickingRouteGroup') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('wms.allocationDetail.binDistance')" prop="distance">
              <el-input v-model="queryParams.distance" :placeholder="$t('common.message.enter', { field: $t('wms.allocationDetail.binDistance') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.productionDate')" prop="productionDate">
              <el-date-picker clearable
                v-model="queryParams.productionDate"
                type="date"
                value-format="YYYY-MM-DD"
                :placeholder="$t('common.message.choose', { field: $t('common.fields.productionDate') })"
              />
            </el-form-item>
            <el-form-item :label="$t('wms.allocationDetail.fifoSequence')" prop="fifoSequence">
              <el-input v-model="queryParams.fifoSequence" :placeholder="$t('common.message.enter', { field: $t('wms.allocationDetail.fifoSequence') })" clearable @keyup.enter="handleQuery" />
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
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['wms:allocationDetail:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['wms:allocationDetail:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['wms:allocationDetail:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['wms:allocationDetail:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="allocationDetailList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column :label="$t('common.fields.uniqueId')" align="center" prop="id" v-if="true" />
        <el-table-column :label="$t('wms.common.planId')" align="center" prop="planId" />
        <el-table-column :label="$t('wms.allocationDetail.planNumber')" align="center" prop="planNo" />
        <el-table-column :label="$t('common.fields.workOrderNumber')" align="center" prop="workOrderNo" />
        <el-table-column :label="$t('common.fields.materialCode')" align="center" prop="materialCode" />
        <el-table-column :label="$t('common.fields.batchNumber')" align="center" prop="batchCode" />
        <el-table-column :label="$t('common.fields.locationCode')" align="center" prop="locationCode" />
        <el-table-column :label="$t('common.fields.requiredQuantity')" align="center" prop="requiredQuantity" />
        <el-table-column :label="$t('wms.common.allocatedQuantity')" align="center" prop="allocatedQuantity" />
        <el-table-column :label="$t('wms.common.pickingSequence')" align="center" prop="pickSequence" />
        <el-table-column :label="$t('wms.allocationDetail.pickingRouteGroup')" align="center" prop="pickPathGroup" />
        <el-table-column :label="$t('wms.allocationDetail.binDistance')" align="center" prop="distance" />
        <el-table-column :label="$t('common.fields.productionDate')" align="center" prop="productionDate" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.productionDate, '{y}-{m}-{d}') }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('wms.allocationDetail.fifoSequence')" align="center" prop="fifoSequence" />
        <el-table-column :label="$t('wms.auto.allocationStatus_500b68')" align="center" prop="allocationStatus" width="110">
          <template #default="{ row }">
            <el-tag :type="allocStatusTag(row.allocationStatus)" size="small">{{ allocStatusLabel(row.allocationStatus) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.label.remark')" align="center" prop="remark" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['wms:allocationDetail:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['wms:allocationDetail:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改分配明细对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="allocationDetailFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item :label="$t('wms.common.planId')" prop="planId">
          <el-input v-model="form.planId" :placeholder="$t('common.message.enter', { field: $t('wms.common.planId') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.allocationDetail.planNumber')" prop="planNo">
          <el-input v-model="form.planNo" :placeholder="$t('common.message.enter', { field: $t('wms.allocationDetail.planNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.workOrderNumber')" prop="workOrderNo">
          <el-input v-model="form.workOrderNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.workOrderNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.materialCode')" prop="materialCode">
          <el-input v-model="form.materialCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialCode') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.batchNumber')" prop="batchCode">
          <el-input v-model="form.batchCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.batchNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.locationCode')" prop="locationCode">
          <el-input v-model="form.locationCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.locationCode') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.requiredQuantity')" prop="requiredQuantity">
          <el-input v-model="form.requiredQuantity" :placeholder="$t('common.message.enter', { field: $t('common.fields.requiredQuantity') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.common.allocatedQuantity')" prop="allocatedQuantity">
          <el-input v-model="form.allocatedQuantity" :placeholder="$t('common.message.enter', { field: $t('wms.common.allocatedQuantity') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.common.pickingSequence')" prop="pickSequence">
          <el-input v-model="form.pickSequence" :placeholder="$t('common.message.enter', { field: $t('wms.common.pickingSequence') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.allocationDetail.pickingRouteGroup')" prop="pickPathGroup">
          <el-input v-model="form.pickPathGroup" :placeholder="$t('common.message.enter', { field: $t('wms.allocationDetail.pickingRouteGroup') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.allocationDetail.binDistance')" prop="distance">
          <el-input v-model="form.distance" :placeholder="$t('common.message.enter', { field: $t('wms.allocationDetail.binDistance') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.productionDate')" prop="productionDate">
          <el-date-picker clearable
            v-model="form.productionDate"
            type="datetime"
            value-format="YYYY-MM-DD HH:mm:ss"
            :placeholder="$t('common.message.choose', { field: $t('common.fields.productionDate') })">
          </el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('wms.allocationDetail.fifoSequence')" prop="fifoSequence">
          <el-input v-model="form.fifoSequence" :placeholder="$t('common.message.enter', { field: $t('wms.allocationDetail.fifoSequence') })" />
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

<script setup name="AllocationDetail" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, validationMessage, translateDialogTitle } from '@/utils/i18n';
import { listAllocationDetail, getAllocationDetail, delAllocationDetail, addAllocationDetail, updateAllocationDetail } from '@/api/wms/allocationDetail';
import { AllocationDetailVO, AllocationDetailQuery, AllocationDetailForm } from '@/api/wms/allocationDetail/types';
import { useRoute } from 'vue-router';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const route = useRoute();

const allocStatusLabel = (s: string) => {
  const m: Record<string, string> = { ALLOCATED: '已分配', LOCKED: '已锁定', PICKING: '拣货中', PICKED: '已拣货', ISSUED: '已发料', RELEASED: '已释放' };
  return m[s] || s;
};
const allocStatusTag = (s: string) => {
  const m: Record<string, string> = { ALLOCATED: 'info', LOCKED: 'warning', PICKING: 'primary', PICKED: 'success', ISSUED: 'success', RELEASED: 'danger' };
  return m[s] || 'info';
};

const allocationDetailList = ref<AllocationDetailVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const allocationDetailFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: AllocationDetailForm = {
  id: undefined,
  planId: undefined,
  planNo: undefined,
  workOrderNo: undefined,
  materialCode: undefined,
  batchCode: undefined,
  locationCode: undefined,
  requiredQuantity: undefined,
  allocatedQuantity: undefined,
  pickSequence: undefined,
  pickPathGroup: undefined,
  distance: undefined,
  productionDate: undefined,
  fifoSequence: undefined,
  allocationStatus: undefined,
  remark: undefined,
}
const data = reactive<PageData<AllocationDetailForm, AllocationDetailQuery>>({
  form: {...initFormData},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    planId: undefined,
    planNo: undefined,
    workOrderNo: undefined,
    materialCode: undefined,
    batchCode: undefined,
    locationCode: undefined,
    requiredQuantity: undefined,
    allocatedQuantity: undefined,
    pickSequence: undefined,
    pickPathGroup: undefined,
    distance: undefined,
    productionDate: undefined,
    fifoSequence: undefined,
    allocationStatus: undefined,
    params: {
    }
  },
  rules: {
    id: [
      { required: true, message: requiredFieldMessage('uniqueId'), trigger: "blur" }
    ],
    planId: [
      { required: true, message: validationMessage('common.validation.planIdRequired'), trigger: "blur" }
    ],
    planNo: [
      { required: true, message: validationMessage('common.validation.planNumberRequired'), trigger: "blur" }
    ],
    workOrderNo: [
      { required: true, message: requiredFieldMessage('workOrderNumber'), trigger: "blur" }
    ],
    materialCode: [
      { required: true, message: requiredFieldMessage('materialCode'), trigger: "blur" }
    ],
    batchCode: [
      { required: true, message: requiredFieldMessage('batchNumber'), trigger: "blur" }
    ],
    locationCode: [
      { required: true, message: requiredFieldMessage('locationCode'), trigger: "blur" }
    ],
    requiredQuantity: [
      { required: true, message: requiredFieldMessage('requiredQuantity'), trigger: "blur" }
    ],
    allocatedQuantity: [
      { required: true, message: validationMessage('common.validation.allocationQuantityRequired'), trigger: "blur" }
    ],
    pickSequence: [
      { required: true, message: validationMessage('common.validation.pickingOrderRequired'), trigger: "blur" }
    ],
    pickPathGroup: [
      { required: true, message: validationMessage('common.validation.pickingRouteGroupRequired'), trigger: "blur" }
    ],
    distance: [
      { required: true, message: validationMessage('common.validation.locationDistanceRequired'), trigger: "blur" }
    ],
    productionDate: [
      { required: true, message: requiredFieldMessage('productionDate'), trigger: "blur" }
    ],
    fifoSequence: [
      { required: true, message: validationMessage('common.validation.fifoOrderRequired'), trigger: "blur" }
    ],
    allocationStatus: [
      { required: true, message: validationMessage('common.validation.allocationStatusRequiredAllocatedLocked'), trigger: "change" }
    ],
    remark: [
      { required: true, message: requiredFieldMessage('remark'), trigger: "blur" }
    ],
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询分配明细列表 */
const getList = async () => {
  loading.value = true;
  const res = await listAllocationDetail(queryParams.value);
  allocationDetailList.value = res.rows;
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
  allocationDetailFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: AllocationDetailVO[]) => {
  ids.value = selection.map(item => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
}

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = "添加分配明细";
}

/** 修改按钮操作 */
const handleUpdate = async (row?: AllocationDetailVO) => {
  reset();
  const _id = row?.id || ids.value[0]
  const res = await getAllocationDetail(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = "修改分配明细";
}

/** 提交按钮 */
const submitForm = () => {
  allocationDetailFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateAllocationDetail(form.value).finally(() =>  buttonLoading.value = false);
      } else {
        await addAllocationDetail(form.value).finally(() =>  buttonLoading.value = false);
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
}

/** 删除按钮操作 */
const handleDelete = async (row?: AllocationDetailVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('allocationLine', _ids)).finally(() => loading.value = false);
  await delAllocationDetail(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
}

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download('wms/allocationDetail/export', {
    ...queryParams.value
  }, `allocationDetail_${getExportTimestamp()}.xlsx`)
}

onMounted(() => {
  const planId = route.query.planId;
  if (planId) {
    queryParams.value.planId = planId as string;
  }
  getList();
});
</script>
