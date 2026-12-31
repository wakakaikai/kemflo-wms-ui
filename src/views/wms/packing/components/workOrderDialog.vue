<template>
  <div>
    <!-- 工单选择对话框 -->
    <el-dialog v-model="visible" :title="title" width="70%">
      <el-card>
        <template #header>
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto" class="mt-[18px]">
            <el-form-item :label="$t('common.fields.workOrderNumber')" prop="workOrderNo">
              <el-input v-model="queryParams.workOrderNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.workOrderNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>

            <el-form-item :label="$t('common.fields.productItemNumber')" prop="item">
              <el-input v-model="queryParams.item" :placeholder="$t('common.message.enter', { field: $t('common.fields.productItemNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>

            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleQuery">{{ $t('common.action.search') }}</el-button>
              <el-button icon="Refresh" @click="resetQuery">{{ $t('common.action.reset') }}</el-button>
            </el-form-item>
          </el-form>
        </template>
        <el-table v-loading="loading" :data="workOrderList" style="width: 100%" border highlight-current-row @row-click="handleWorkOrderListSelect">
          <!-- 单选列（通过高亮行实现） -->
          <el-table-column width="55">
            <template #default="checkedDataScope">
              <el-radio v-model="selectedWorkOrder.id" :label="checkedDataScope.row.id" class="radio-no-label">
                <span class="el-radio__label"></span>
              </el-radio>
            </template>
          </el-table-column>
          <el-table-column :label="$t('common.fields.workOrderNumber')" align="center" width="130" prop="workOrderNo" />
          <el-table-column :label="$t('common.fields.productItemNumber')" align="center" width="150" prop="item" />
          <el-table-column :label="$t('common.fields.productDescription')" align="left" prop="itemDesc" />
          <el-table-column :label="$t('common.fields.plannedQuantity')" align="center" width="130" prop="plannedQty" />
<!--          <el-table-column label="已交货数量" align="center" width="130" prop="deliveredQty" />-->
          <!--          <el-table-column label="已打包数量" align="center" width="130" prop="waitStockQty" />-->
        </el-table>

        <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getWorkOrderList" />
      </el-card>
      <template #footer>
        <el-button @click="cancel">{{ $t('common.action.cancel') }}</el-button>
        <el-button :loading="buttonLoading" type="primary" :disabled="!selectedWorkOrder" @click="confirmWorkOrder">{{ $t('common.action.confirm') }}</el-button>
      </template>
    </el-dialog>

    <!-- 工单打包选择对话框 -->
    <el-dialog v-model="inboundDialogVisible" :title="`${$t('wms.auto.packingWorkOrderWork_a400c5')} ${form.workOrderNo}）`" width="70%" @opened="handlePackingQtyDialogOpen">
      <el-form ref="recordFormRef" :model="form" :rules="rules" label-width="auto">
        <el-row :gutter="24">
          <el-col :lg="12" :md="8" :sm="24">
            <el-form-item :label="$t('common.fields.productItemNumber')">
              <el-text> {{ form.item }}</el-text>
            </el-form-item>
          </el-col>
          <el-col :lg="12" :md="8" :sm="24">
            <el-form-item :label="$t('wms.auto.productNameDescription_5dae8c')">
              <el-text> {{ form.itemDesc }}</el-text>
            </el-form-item>
          </el-col>

          <el-col :lg="12" :md="8" :sm="24">
            <el-form-item :label="$t('common.fields.requiredQuantity')">
              <el-text> {{ form.plannedQty }}</el-text>
            </el-form-item>
          </el-col>
<!--          <el-col :lg="12" :md="8" :sm="24">
            <el-form-item label="已交货数量">
              <el-text> {{ form.deliveredQty }}</el-text>
            </el-form-item>
          </el-col>-->
          <el-col :lg="12" :md="8" :sm="24">
            <el-form-item :label="$t('wms.auto.totalNumberOfPackages_6cb45d')">
              <el-text> {{ packedQty }}</el-text>
            </el-form-item>
          </el-col>
          <el-col :lg="12" :md="8" :sm="24">
            <el-form-item :label="$t('common.fields.packingQuantity')" prop="packingQty" style="width: 100%">
              <el-input-number ref="packingQtyRef" v-model="form.packingQty" :min="1" :precision="0" :placeholder="$t('common.message.enter', { field: $t('common.fields.quantity') })" />
              <div class="el-form-item__tip">{{ $t('wms.auto.maximumQuantityThatCan_6fa6d0') }} {{ getMaxInboundQty }}</div>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <template #footer>
        <el-button @click="inboundDialogVisible = false">{{ $t('common.action.cancel') }}</el-button>
        <el-button type="primary" @click="submitForm">{{ $t('common.action.submit') }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="WorkOrderDialog" lang="ts">
import { translateMessage } from '@/utils/i18n';
import { validationMessage } from '@/utils/i18n';
import { onMounted, reactive, ref } from 'vue';
import { listWorkOrder } from '@/api/wms/workOrder';
import { WorkOrderForm, WorkOrderQuery } from '@/api/wms/workOrder/types';
import useDialog from '@/hooks/useDialog';
import { getWorkOrderPackedQty } from '@/api/wms/packingDetail';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const queryFormRef = ref<ElFormInstance>();
const buttonLoading = ref(false);
const packingQtyRef = ref<HTMLInputElement>();
const emit = defineEmits(['packingDetailListCallBack']);
// 表单数据
const initFormData: WorkOrderForm = {
  id: undefined,
  workOrderNo: undefined,
  item: undefined,
  itemDesc: undefined,
  receiptInspectionFlag: undefined,
  plannedStartDate: undefined,
  plannedEndDate: undefined,
  plannedQty: undefined,
  deliveredQty: undefined,
  waitStockQty: undefined,
  packingQty: undefined,
  remark: undefined
};
const data = reactive<PageData<WorkOrderForm, WorkOrderQuery>>({
  form: { ...initFormData },

  queryParams: {
    pageNum: 1,
    pageSize: 10,
    workOrderNo: undefined,
    item: undefined,
    itemDesc: undefined,
    receiptInspectionFlag: undefined,
    plannedStartDate: undefined,
    plannedEndDate: undefined,
    plannedQty: undefined,
    deliveredQty: undefined,
    waitStockQty: null,
    packingQty: null,
    params: {}
  },
  rules: {
    packingQty: [
      { required: true, message: validationMessage('common.validation.enterWorkOrderPackingQuantity'), trigger: 'blur' },
      {
        validator: (rule, value, callback) => {
          const totalPackedInList = records.value.filter((r) => r.workOrderNo === form.value.workOrderNo).reduce((sum, record) => sum + Number(record.packingQty), 0);
          const maxInboundQty = Math.max(form.value.plannedQty - (Number(packedQty.value) + totalPackedInList), 0);
          if (value > maxInboundQty) {
            callback(new Error(`${translateMessage('wms.auto.thePackingQuantityOf_51995e')}${maxInboundQty}`));
          } else {
            callback();
          }
        },
        trigger: 'blur'
      }
    ]
  }
});

const { title, visible, openDialog, closeDialog } = useDialog({
  title: translateMessage('wms.auto.selectWorkOrder_7a8fe2')
});

// 计算剩余数量
const getMaxInboundQty = computed(() => {
  // 计算当前工单所有记录的打包总量
  const totalPackedInList = records.value.filter((r) => r.workOrderNo === form.value.workOrderNo).reduce((sum, record) => sum + Number(record.packingQty), 0);
  // 最大可入库数量 = 计划数量 - (数据库已打包 + 列表中已存在的打包数量)
  return Math.max(form.value.plannedQty - (Number(packedQty.value) + totalPackedInList), 0);
});

const { queryParams, form, rules } = toRefs(data);
// 记录列表
const records = ref([]);
const workOrderFilter = ref('');
// 计算筛选后的数据
const filteredData = computed(() => {
  if (!workOrderFilter.value) return records.value;
  return records.value.filter((item) => item.workOrderNo.includes(workOrderFilter.value));
});
// 工单列表
const workOrderList = ref([]);
const total = ref(0);
const beforeInStockQty = ref(0);
const packedQty = ref(0);
const loading = ref(false);
const workOrderToOtherPackingQtyMap = new Map<string, number>();
/** 取消按钮 */
const cancel = () => {
  visible.value = false;
};

/** 查询工单信息列表 */
const getWorkOrderList = async () => {
  loading.value = true;
  const res = await listWorkOrder(queryParams.value);
  workOrderList.value = res.rows.map((item) => ({
    ...item,
    waitStockQty: Number(item.waitStockQty)
  }));
  total.value = res.total;
  loading.value = false;
};

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getWorkOrderList();
};

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value?.resetFields();
  selectedWorkOrder.value = initFormData;
  handleQuery();
};

// 对话框控制
const inboundDialogVisible = ref(false);
const selectedWorkOrder = ref<WorkOrderForm>(initFormData);
const recordFormRef = ref(null);

// 处理工单选择
const handleWorkOrderListSelect = (val) => {
  selectedWorkOrder.value = val;
  form.value = selectedWorkOrder.value;
};

// 确认工单选择
const confirmWorkOrder = () => {
  if (selectedWorkOrder.value) {
    form.value = selectedWorkOrder.value;
    inboundDialogVisible.value = true;
    recordFormRef.value?.resetFields();
    const existingIndex = records.value.findIndex((r) => r.workOrderNo === form.value.workOrderNo);
    if (existingIndex !== -1) {
      beforeInStockQty.value = records.value[existingIndex].packingQty;
    }
    closeDialog();
  }
};

// 提交表单
const submitForm = () => {
  recordFormRef.value.validate((valid) => {
    if (valid) {
      // 计算当前工单所有记录的打包总量
      const totalPackedQty = records.value.filter((r) => r.workOrderNo === form.value.workOrderNo).reduce((sum, record) => sum + Number(record.packingQty), 0);

      // 加上当前要提交的打包数量
      const totalAfterSubmit = totalPackedQty + Number(form.value.packingQty);
      const maxAllowed = Number(form.value.plannedQty);

      // 校验总打包数量
      if (totalAfterSubmit > maxAllowed) {
        proxy?.$modal.msgError(translateMessage('common.message.packingQtyExceedsPlan', { order: form.value.workOrderNo, total: totalAfterSubmit, max: maxAllowed }));
        return;
      }

      if (Number(form.value.packingQty) == 0) {
        proxy?.$modal.msgError(translateMessage('common.message.packingQtyCannotBeZero', { order: form.value.workOrderNo, qty: form.value.packingQty }));
        return;
      }

      // 添加新记录（不合并）
      records.value.push({ ...form.value });
      proxy?.$modal.msgSuccess(translateMessage('common.message.addedWorkOrderPacking', { order: form.value.workOrderNo, qty: form.value.packingQty }));

      inboundDialogVisible.value = false;
      resetForm();
    }
  });
};

// 重置表单
const resetForm = () => {
  if (queryFormRef.value) {
    queryFormRef.value.resetFields();
  }
  if (recordFormRef.value) {
    recordFormRef.value.resetFields();
  }
  selectedWorkOrder.value = initFormData;
};

const handlePackingQtyDialogOpen = async () => {
  const otherPackingQty = workOrderToOtherPackingQtyMap.get(selectedWorkOrder.value.workOrderNo);
  if (otherPackingQty === undefined) {
    const res = await getWorkOrderPackedQty(selectedWorkOrder.value.workOrderNo);
    packedQty.value = Number(res.data);
    // 将获取的值存入map
    workOrderToOtherPackingQtyMap.set(selectedWorkOrder.value.workOrderNo, packedQty.value);
  } else {
    packedQty.value = otherPackingQty;
  }
  // 聚焦输入框
  await nextTick(() => {
    packingQtyRef.value?.focus();
  });
};

const initWorkOrderDialog = (packingDetailList: any, sourceMap: Map<string, number>) => {
  records.value = packingDetailList;
  workOrderToOtherPackingQtyMap.clear();
  sourceMap.forEach((value, key) => {
    workOrderToOtherPackingQtyMap.set(key, value);
  });
  getWorkOrderList();
};

onMounted(() => {});

defineExpose({
  openDialog,
  closeDialog,
  initWorkOrderDialog
});
</script>

<style scoped lang="scss">
h2 {
  color: #333;
  margin-bottom: 20px;
}

.el-form-item__tip {
  font-size: 12px;
  color: #999;
  line-height: 1;
  padding-top: 4px;
}

.radio-no-label {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: -12px;
  .el-radio__label {
    display: none;
  }
}
</style>
