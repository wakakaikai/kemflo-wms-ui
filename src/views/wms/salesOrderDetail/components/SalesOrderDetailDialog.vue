<template>
  <el-dialog v-model="visible" :title="title" width="72%" append-to-body @opened="handleDialogOpen">
    <el-card>
      <template #header>
        <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto" class="mt-[18px]">
          <el-row>
            <el-col :lg="8" :md="8" :sm="24">
              <el-form-item :label="$t('common.fields.salesOrderNumber')" prop="salesOrderNo">
                <el-input v-model="queryParams.salesOrderNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.salesOrderNumber') })" clearable @keyup.enter="handleQuery" />
              </el-form-item>
            </el-col>
            <el-col :lg="8" :md="8" :sm="24">
              <el-form-item :label="$t('common.label.orderLine')" prop="salesItemNo">
                <el-input v-model="queryParams.salesItemNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.salesOrderItem') })" clearable @keyup.enter="handleQuery" />
              </el-form-item>
            </el-col>
            <el-col :lg="8" :md="8" :sm="24">
              <el-form-item :label="$t('common.fields.materialNumber')" prop="materialCode">
                <el-input v-model="queryParams.materialCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialNumber') })" clearable @keyup.enter="handleQuery" />
              </el-form-item>
            </el-col>
            <el-col :lg="8" :md="8" :sm="24">
              <el-form-item>
                <el-button type="primary" icon="Search" @click="handleQuery">{{ $t('common.action.search') }}</el-button>
                <el-button icon="Refresh" @click="resetQuery">{{ $t('common.action.reset') }}</el-button>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </template>

      <el-table ref="tableRef" v-loading="loading" :data="salesOrderDetailList" style="width: 100%" border highlight-current-row @current-change="handleSelectionChange">
        <el-table-column width="55">
          <template #default="scope">
            <el-radio v-model="selectedRowId" :label="scope.row?.id" class="radio-no-label">
              <span class="el-radio__label"></span>
            </el-radio>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.salesOrderNumber')" align="center" prop="salesOrderNo" min-width="120" show-overflow-tooltip />
        <el-table-column :label="$t('common.fields.salesOrderItem')" align="center" prop="salesItemNo" min-width="110" />
        <el-table-column :label="$t('common.fields.materialNumber')" align="center" prop="materialCode" min-width="120" show-overflow-tooltip />
        <el-table-column :label="$t('common.fields.materialDescription')" align="center" prop="materialDesc" min-width="160" show-overflow-tooltip />
        <el-table-column :label="$t('common.fields.orderQuantity')" align="center" prop="orderQuantity" min-width="100" />
        <el-table-column :label="$t('common.fields.orderUnit')" align="center" prop="orderUnit" min-width="90" />
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel">{{ $t('common.action.cancel') }}</el-button>
        <el-button :loading="buttonLoading" type="primary" @click="submitForm">{{ $t('common.action.confirm') }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup name="SalesOrderDetailDialog" lang="ts">
import { translateMessage } from '@/utils/i18n';
import useDialog from '@/hooks/useDialog';
import { listSalesOrderDetail } from '@/api/wms/salesOrderDetail';
import { SalesOrderDetailQuery, SalesOrderDetailVO } from '@/api/wms/salesOrderDetail/types';

const salesOrderDetailList = ref<SalesOrderDetailVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const total = ref(0);
const tableRef = ref(null);
const selectedRow = ref<SalesOrderDetailVO | null>(null);
const selectedRowId = ref<string | number>('');

const queryFormRef = ref<ElFormInstance>();

const { title, visible, openDialog: openBaseDialog, closeDialog } = useDialog({
  title: translateMessage('wms.auto.selectSalesOrderDetails_3c8f18')
});

const emit = defineEmits(['salesOrderDetailSelectCallBack']);

const queryParams = ref<SalesOrderDetailQuery>({
  pageNum: 1,
  pageSize: 10,
  salesOrderNo: undefined,
  salesItemNo: undefined,
  materialCode: undefined,
  params: {}
});

const getList = async () => {
  loading.value = true;
  const res = await listSalesOrderDetail(queryParams.value);
  salesOrderDetailList.value = res.rows;
  total.value = res.total;
  loading.value = false;
};

const resetSelection = () => {
  selectedRow.value = null;
  selectedRowId.value = '';
};

const cancel = () => {
  closeDialog();
};

const handleQuery = () => {
  queryParams.value.pageNum = 1;
  resetSelection();
  getList();
};

const resetQuery = () => {
  queryFormRef.value?.resetFields();
  queryParams.value.materialCode = undefined;
  handleQuery();
};

const handleSelectionChange = (row: SalesOrderDetailVO | null) => {
  selectedRow.value = row;
  selectedRowId.value = row?.id ?? '';
};

const submitForm = () => {
  if (!selectedRow.value) {
    ElMessage.warning(translateMessage('wms.common.selectSalesOrderLines'));
    return;
  }
  emit('salesOrderDetailSelectCallBack', selectedRow.value);
  closeDialog();
};

const handleDialogOpen = () => {
  resetSelection();
  getList();
};

interface OpenDialogOptions {
  salesOrderNo?: string;
  salesItemNo?: string;
  materialCode?: string;
}

const openDialog = (options?: OpenDialogOptions) => {
  queryParams.value.pageNum = 1;
  queryParams.value.salesOrderNo = options?.salesOrderNo;
  queryParams.value.salesItemNo = options?.salesItemNo;
  queryParams.value.materialCode = options?.materialCode;
  resetSelection();
  openBaseDialog();
};

defineExpose({
  openDialog,
  closeDialog,
  handleQuery
});
</script>

<style lang="scss" scoped>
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
