<template>
  <div>
    <el-dialog v-model="visible" :title="title" width="1200px" append-to-body @opened="handleOpenDialog">
      <MesFeedbackAlert v-model="notice" />
      <el-form ref="queryFormRef" :model="queryParams" :inline="true">
        <el-form-item :label="$t('common.fields.workOrder')" prop="shopOrder">
          <el-input v-model="queryParams.shopOrder" :placeholder="$t('common.message.enter', { field: $t('common.fields.workOrder') })" clearable @keyup.enter="handleQuery" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.plannedMaterial')" prop="plannedItem">
          <el-input v-model="queryParams.plannedItem" :placeholder="$t('common.message.enter', { field: $t('common.fields.plannedMaterial') })" clearable @keyup.enter="handleQuery" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="Search" @click="handleQuery">{{ $t('common.action.search') }}</el-button>
          <el-button icon="Refresh" @click="resetQuery">{{ $t('common.action.reset') }}</el-button>
        </el-form-item>
      </el-form>

      <el-table v-loading="loading" :data="shopOrderList" style="width: 100%" height="350" border stripe fixed-header fit highlight-current-row @row-click="handleRowClick">
        <!-- 单选列（通过高亮行实现） -->
        <el-table-column width="55">
          <template #default="checkedDataScope">
            <el-radio :model-value="selectedRowData?.id" :value="checkedDataScope.row.id" class="ml-[10px]" @change="handleRowClick(checkedDataScope.row)">
              <span class="el-radio__label" style="margin-right: 0"></span>
            </el-radio>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.workOrder')" align="center" prop="shopOrder" />
        <el-table-column :label="$t('common.fields.plannedMaterial')" align="center" prop="plannedItem" />
        <el-table-column :label="$t('common.fields.productDescription')" align="center" prop="itemDesc" show-overflow-tooltip />
        <!--        <el-table-column label="工单类型" align="center" prop="shopOrderTypeDesc" />-->
        <el-table-column :label="$t('common.fields.plannedWorkCenter')" align="center" prop="plannedWorkCenter" width="120" />
        <el-table-column :label="$t('common.fields.plannedStartTime')" align="center" prop="plannedStartDate" />
        <el-table-column :label="$t('common.fields.plannedCompletionTime')" align="center" prop="plannedCompDate" />
        <el-table-column :label="$t('common.fields.plannedQuantity')" align="center" prop="qtyToBuild" />
        <el-table-column :label="$t('mes.auto.quantityIssued_45f48b')" align="center" prop="qtyReleased" />
        <el-table-column :label="$t('common.fields.completedQuantity')" align="center" prop="qtyDone" />
      </el-table>
      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />

      <template #footer>
        <el-button @click="visible = false">{{ $t('common.action.cancel') }}</el-button>
        <el-button type="primary" :disabled="!selectedRowData || loading" @click="submitForm">{{ $t('common.action.confirm') }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { translateMessage } from '@/utils/i18n';
import { listShopOrder } from '@/api/mes/shopOrder';
import type { ShopOrderVO, ShopOrderQuery } from '@/api/mes/shopOrder/types';
import useDialog from '@/hooks/useDialog';
import MesFeedbackAlert from '@/views/mes/components/MesFeedbackAlert.vue';
import { useMesAlert } from '@/views/mes/components/useMesAlert';

const { notice, feedback } = useMesAlert();
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const shopOrderList = ref<ShopOrderVO[]>([]);
const loading = ref(true);
const total = ref(0);
const queryFormRef = ref<ElFormInstance>();
const props = defineProps<{
  inlineFeedback?: boolean;
  podConfig: Record<string, any>;
}>();
const queryParams = ref<ShopOrderQuery>({
  pageNum: 1,
  pageSize: 10,
  shopOrder: undefined,
  plannedItem: undefined,
  statusList: [],
  shopOrderTypeList: []
});

const { title, visible, openDialog, closeDialog } = useDialog({
  title: translateMessage('mes.auto.selectWorkOrderNumber_239cf3')
});

/** 查询工序列表 */
const getList = async () => {
  selectedRowData.value = undefined;
  notice.value = undefined;
  loading.value = true;
  try {
    const res = await listShopOrder(queryParams.value, props.inlineFeedback ? { headers: { isShowError: false } } : undefined);
    shopOrderList.value = res.rows;
    total.value = res.total;
  } catch (error) {
    if (props.inlineFeedback) feedback.error(error);
    else console.error('Error fetching data:', error);
  } finally {
    loading.value = false;
  }
};

/** 选中数据 */
const selectedRowData = ref<ShopOrderVO>();
const handleRowClick = (row: ShopOrderVO) => {
  selectedRowData.value = row;
};

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
};

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value?.resetFields();
  selectedRowData.value = undefined;
};

/** 提交表单 */
const submitForm = () => {
  queryFormRef.value.validate((valid) => {
    if (valid && selectedRowData.value) {
      proxy.$emit('shopOrderCallBack', selectedRowData.value);
      closeDialog();
    }
  });
};
const handleOpenDialog = () => {
  resetQuery();
  queryParams.value.resource = props.podConfig?.resource;
  queryParams.value.statusList = props.podConfig?.statusList;
  queryParams.value.shopOrderTypeList = props.podConfig?.shopOrderTypeList;
  handleQuery();
};

defineExpose({
  openDialog,
  closeDialog
});
</script>

<style scoped>
.radio-no-label :deep(.el-radio__label) {
  display: none;
}
</style>
