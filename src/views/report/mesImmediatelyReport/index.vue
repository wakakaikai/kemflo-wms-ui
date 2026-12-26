<template>
  <div class="p-2">
    <el-card v-show="showSearch" shadow="hover" class="mb-[10px]">
      <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
        <el-form-item :label="$t('fields.workOrderNumber')" prop="shopOrder">
          <el-input v-model="queryParams.shopOrder" :placeholder="$t('common.enter', { field: $t('fields.workOrderNumber') })" clearable @keyup.enter="handleQuery">
            <template #append>
              <el-button icon="Search" @click="openShopOrderDialog" />
            </template>
          </el-input>
        </el-form-item>
        <el-form-item :label="$t('fields.plannedMaterial')" prop="plannedItem">
          <el-input v-model="queryParams.plannedItem" placeholder="请选择或输入计划物料" clearable @keyup.enter="handleQuery">
            <template #append>
              <el-button icon="Search" @click="openItemDialog" />
            </template>
          </el-input>
        </el-form-item>
        <el-form-item :label="$t('fields.workCenter')" prop="plannedWorkCenter">
          <el-input v-model="queryParams.plannedWorkCenter" :placeholder="$t('common.enter', { field: $t('fields.workCenter') })" clearable @keyup.enter="handleQuery" />
        </el-form-item>
        <el-form-item :label="$t('common.status')" prop="statusList" style="width: 308px">
          <el-select v-model="queryParams.statusList" :placeholder="$t('common.choose', { field: $t('fields.status') })" clearable multiple collapse-tags collapse-tags-tooltip :max-collapse-tags="3">
            <el-option v-for="dict in mes_shop_order_status" :key="dict.value" :label="dict.label" :value="dict.value" />
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('fields.workOrderType')" prop="shopOrderTypeList" style="width: 308px">
          <el-select v-model="queryParams.shopOrderTypeList" :placeholder="$t('common.choose', { field: $t('fields.workOrderType') })" clearable multiple collapse-tags collapse-tags-tooltip :max-collapse-tags="3">
            <el-option v-for="dict in mes_shop_order_type" :key="dict.value" :label="dict.label" :value="dict.value" />
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('fields.plannedStartTime')">
          <el-date-picker v-model="plannedStartRange" type="datetimerange" value-format="YYYY-MM-DD HH:mm:ss" :range-separator="$t('pages.to')" :start-placeholder="$t('fields.startTime')" :end-placeholder="$t('fields.endTime')" clearable />
        </el-form-item>
        <el-form-item :label="$t('fields.plannedCompletionTime')">
          <el-date-picker v-model="plannedCompRange" type="datetimerange" value-format="YYYY-MM-DD HH:mm:ss" :range-separator="$t('pages.to')" :start-placeholder="$t('fields.startTime')" :end-placeholder="$t('fields.endTime')" clearable />
        </el-form-item>
        <el-form-item :label="$t('pages.actualStartTime')">
          <el-date-picker v-model="actualStartRange" type="datetimerange" value-format="YYYY-MM-DD HH:mm:ss" :range-separator="$t('pages.to')" :start-placeholder="$t('fields.startTime')" :end-placeholder="$t('fields.endTime')" clearable />
        </el-form-item>
        <el-form-item :label="$t('pageLabels.actualFinishTime')">
          <el-date-picker v-model="actualCompRange" type="datetimerange" value-format="YYYY-MM-DD HH:mm:ss" :range-separator="$t('pages.to')" :start-placeholder="$t('fields.startTime')" :end-placeholder="$t('fields.endTime')" clearable />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="Search" :loading="shopOrderLoading" @click="handleQuery">{{ $t('common.search') }}</el-button>
          <el-button icon="Refresh" @click="resetQuery">{{ $t('common.reset') }}</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="never">
      <template #header>
        <div class="flex items-center justify-between">
          <span>{{ $t('pages.liveProductionReport') }}</span>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getShopOrderList" />
        </div>
      </template>

      <el-tabs v-model="activeTab">
        <el-tab-pane :label="$t('entity.workOrderInformation')" name="shopOrder">
          <el-table v-loading="shopOrderLoading" :data="shopOrderList" border @row-dblclick="openOperation">
            <el-table-column :label="$t('fields.workOrder')" prop="shopOrder" fixed="left" min-width="150">
              <template #default="scope">
                <el-button link type="primary" @click="openOperation(scope.row)">{{ scope.row.shopOrder }}</el-button>
              </template>
            </el-table-column>
            <el-table-column :label="$t('fields.type')" prop="shopOrderType" min-width="120">
              <template #default="scope">
                <dict-tag :options="mes_shop_order_type" :value="scope.row.shopOrderType" />
              </template>
            </el-table-column>
            <el-table-column :label="$t('common.status')" prop="status" min-width="110">
              <template #default="scope">
                <dict-tag :options="mes_shop_order_status" :value="scope.row.status" />
              </template>
            </el-table-column>
            <el-table-column :label="$t('fields.plannedMaterial')" min-width="160">
              <template #default="scope">{{ formatItem(scope.row.plannedItem, scope.row.plannedItemRevision) }}</template>
            </el-table-column>
            <el-table-column label="计划物料描述" prop="plannedItemDesc" min-width="180" />
            <el-table-column label="计划物料清单" prop="plannedBom" min-width="140" />
            <el-table-column :label="$t('fields.plannedRouting')" prop="plannedRouter" min-width="140" />
            <el-table-column :label="$t('fields.plannedWorkCenter')" prop="plannedWorkCenter" min-width="140" />
            <el-table-column :label="$t('fields.plannedStartTime')" prop="plannedStartDate" min-width="170">
              <template #default="scope">{{ parseTime(scope.row.plannedStartDate) }}</template>
            </el-table-column>
            <el-table-column :label="$t('fields.plannedCompletionTime')" prop="plannedCompDate" min-width="170">
              <template #default="scope">{{ parseTime(scope.row.plannedCompDate) }}</template>
            </el-table-column>
            <el-table-column :label="$t('pages.actualStartTime')" prop="actualStartDate" min-width="170">
              <template #default="scope">{{ parseTime(scope.row.actualStartDate) }}</template>
            </el-table-column>
            <el-table-column :label="$t('pageLabels.actualFinishTime')" prop="actualCompDate" min-width="170">
              <template #default="scope">{{ parseTime(scope.row.actualCompDate) }}</template>
            </el-table-column>
            <el-table-column :label="$t('fields.plannedQuantity')" prop="qtyToBuild" align="right" min-width="110">
              <template #default="scope">{{ formatQty(scope.row.qtyToBuild) }}</template>
            </el-table-column>
            <el-table-column label="已下达数量" prop="qtyReleased" align="right" min-width="110">
              <template #default="scope">{{ formatQty(scope.row.qtyReleased) }}</template>
            </el-table-column>
            <el-table-column :label="$t('pageLabels.scrapQuantity')" prop="qtyScrapped" align="right" min-width="110">
              <template #default="scope">{{ formatQty(scope.row.qtyScrapped) }}</template>
            </el-table-column>
            <el-table-column label="完工数量" prop="qtyDone" align="right" min-width="110">
              <template #default="scope">{{ formatQty(scope.row.qtyDone) }}</template>
            </el-table-column>
            <el-table-column :label="$t('fields.createdByAlt')" prop="creator" min-width="100" />
            <el-table-column :label="$t('common.createdAt')" prop="createTime" min-width="170">
              <template #default="scope">{{ parseTime(scope.row.createTime) }}</template>
            </el-table-column>
            <el-table-column :label="$t('pages.updatedBy')" prop="updater" min-width="100" />
            <el-table-column :label="$t('pages.updatedAt')" prop="modifyTime" min-width="170">
              <template #default="scope">{{ parseTime(scope.row.modifyTime) }}</template>
            </el-table-column>
          </el-table>
          <pagination v-show="shopOrderTotal > 0" :total="shopOrderTotal" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getShopOrderList" />
        </el-tab-pane>

        <el-tab-pane label="工序信息" name="operation" :disabled="!selectedShopOrder">
          <el-alert v-if="selectedShopOrder" :title="`当前工单：${selectedShopOrder.shopOrder}`" type="info" show-icon :closable="false" class="mb-[10px]" />
          <el-table v-loading="operationLoading" :data="operationList" border @row-dblclick="openSfc">
            <el-table-column :label="$t('fields.stepId')" prop="stepId" min-width="90" />
            <el-table-column :label="$t('fields.operation')" prop="operation" fixed="left" min-width="130">
              <template #default="scope">
                <el-button link type="primary" @click="openSfc(scope.row)">{{ scope.row.operation }}</el-button>
              </template>
            </el-table-column>
            <el-table-column :label="$t('fields.operationDescription')" prop="operationDescription" min-width="180" />
            <el-table-column :label="$t('fields.routingVersion')" min-width="180">
              <template #default="scope">{{ formatItem(scope.row.router, scope.row.routerRevision) }}</template>
            </el-table-column>
            <el-table-column label="排队中数量" prop="qtyInQueue" align="right" min-width="120">
              <template #default="scope">{{ formatQty(scope.row.qtyInQueue) }}</template>
            </el-table-column>
            <el-table-column :label="$t('fields.workInProgressQuantity')" prop="qtyInWork" align="right" min-width="110">
              <template #default="scope">{{ formatQty(scope.row.qtyInWork) }}</template>
            </el-table-column>
            <el-table-column label="已完成数量" prop="qtyCompleted" align="right" min-width="120">
              <template #default="scope">{{ formatQty(scope.row.qtyCompleted) }}</template>
            </el-table-column>
          </el-table>
          <pagination v-show="operationTotal > 0" :total="operationTotal" v-model:page="operationQuery.pageNum" v-model:limit="operationQuery.pageSize" @pagination="getOperationList" />
        </el-tab-pane>

        <el-tab-pane :label="$t('fields.productBarcode')" name="sfc" :disabled="!selectedOperation">
          <el-alert v-if="selectedOperation" :title="`当前工序：${selectedOperation.operation}`" type="info" show-icon :closable="false" class="mb-[10px]" />
          <el-table v-loading="sfcLoading" :data="sfcList" border>
            <el-table-column :label="$t('fields.productBarcode')" prop="sfc" fixed="left" min-width="170" />
            <el-table-column :label="$t('common.status')" prop="status" min-width="90" />
            <el-table-column :label="$t('fields.material')" min-width="170">
              <template #default="scope">{{ formatItem(scope.row.item, scope.row.itemRevision) }}</template>
            </el-table-column>
            <el-table-column :label="$t('fields.materialDescription')" prop="itemDescription" min-width="200" />
            <el-table-column :label="$t('fields.workOrder')" prop="shopOrder" min-width="140" />
            <el-table-column :label="$t('fields.quantity')" prop="qty" align="right" min-width="90">
              <template #default="scope">{{ formatQty(scope.row.qty) }}</template>
            </el-table-column>
          </el-table>
          <pagination v-show="sfcTotal > 0" :total="sfcTotal" v-model:page="sfcQuery.pageNum" v-model:limit="sfcQuery.pageSize" @pagination="getSfcList" />
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <ShopOrderDialog ref="shopOrderDialogRef" :pod-config="podConfig" @shop-order-call-back="shopOrderCallBack" />
    <ItemDialog ref="itemDialogRef" @item-select-call-back="itemSelectCallBack" />
  </div>
</template>

<script setup name="ImmediatelyReport" lang="ts">
import { listImmediateOperation, listImmediateSfc, listImmediateShopOrder } from '@/api/mes/shopOrder';
import type { ImmediateOperationQuery, ImmediateOperationVO, ImmediateSfcQuery, ImmediateSfcVO, ImmediateShopOrderQuery, ImmediateShopOrderVO } from '@/api/mes/shopOrder/types';
import ShopOrderDialog from '@/views/mes/workpanel/components/shopOrderDialog.vue';
import ItemDialog from '@/views/wms/item/components/itemDialog.vue';
import { formatQty } from '@/utils/ruoyi';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { mes_shop_order_status, mes_shop_order_type } = toRefs<any>(proxy?.useDict('mes_shop_order_status', 'mes_shop_order_type'));

const shopOrderDialogRef = ref<InstanceType<typeof ShopOrderDialog>>();
const itemDialogRef = ref<InstanceType<typeof ItemDialog>>();
const podConfig = ref<Record<string, unknown>>({});

const queryFormRef = ref<ElFormInstance>();
const showSearch = ref(true);
const activeTab = ref('shopOrder');

const shopOrderLoading = ref(false);
const operationLoading = ref(false);
const sfcLoading = ref(false);
const shopOrderList = ref<ImmediateShopOrderVO[]>([]);
const operationList = ref<ImmediateOperationVO[]>([]);
const sfcList = ref<ImmediateSfcVO[]>([]);
const shopOrderTotal = ref(0);
const operationTotal = ref(0);
const sfcTotal = ref(0);
const selectedShopOrder = ref<ImmediateShopOrderVO>();
const selectedOperation = ref<ImmediateOperationVO>();

const plannedStartRange = ref<string[]>([]);
const plannedCompRange = ref<string[]>([]);
const actualStartRange = ref<string[]>([]);
const actualCompRange = ref<string[]>([]);

const queryParams = reactive<ImmediateShopOrderQuery>({
  pageNum: 1,
  pageSize: 10,
  shopOrder: undefined,
  plannedItem: undefined,
  plannedWorkCenter: undefined,
  status: undefined,
  statusList: [],
  shopOrderType: undefined,
  shopOrderTypeList: []
});

const operationQuery = reactive<ImmediateOperationQuery>({
  pageNum: 1,
  pageSize: 10,
  shopOrderRef: undefined
});

const sfcQuery = reactive<ImmediateSfcQuery>({
  pageNum: 1,
  pageSize: 10,
  shopOrderRef: undefined,
  operationRef: undefined,
  routerRef: undefined
});

const applyDateRange = () => {
  queryParams.plannedStartDateFrom = plannedStartRange.value?.[0];
  queryParams.plannedStartDateTo = plannedStartRange.value?.[1];
  queryParams.plannedCompDateFrom = plannedCompRange.value?.[0];
  queryParams.plannedCompDateTo = plannedCompRange.value?.[1];
  queryParams.actualStartDateFrom = actualStartRange.value?.[0];
  queryParams.actualStartDateTo = actualStartRange.value?.[1];
  queryParams.actualCompDateFrom = actualCompRange.value?.[0];
  queryParams.actualCompDateTo = actualCompRange.value?.[1];
};

const clearDrillData = () => {
  selectedShopOrder.value = undefined;
  selectedOperation.value = undefined;
  operationList.value = [];
  sfcList.value = [];
  operationTotal.value = 0;
  sfcTotal.value = 0;
};

const getShopOrderList = async () => {
  applyDateRange();
  shopOrderLoading.value = true;
  try {
    const res = await listImmediateShopOrder(queryParams);
    shopOrderList.value = res.rows || [];
    shopOrderTotal.value = res.total || 0;
  } finally {
    shopOrderLoading.value = false;
  }
};

const getOperationList = async () => {
  if (!operationQuery.shopOrderRef) {
    return;
  }
  operationLoading.value = true;
  try {
    const res = await listImmediateOperation(operationQuery);
    operationList.value = res.rows || [];
    operationTotal.value = res.total || 0;
  } finally {
    operationLoading.value = false;
  }
};

const getSfcList = async () => {
  if (!sfcQuery.shopOrderRef || !sfcQuery.operationRef) {
    return;
  }
  sfcLoading.value = true;
  try {
    const res = await listImmediateSfc(sfcQuery);
    sfcList.value = res.rows || [];
    sfcTotal.value = res.total || 0;
  } finally {
    sfcLoading.value = false;
  }
};

const openShopOrderDialog = () => {
  podConfig.value = {
    shopOrderTypeList: ['PRODUCTION', 'PRODUCTION-ZZ']
  };
  shopOrderDialogRef.value?.openDialog();
};

const shopOrderCallBack = (data: { shopOrder?: string; plannedItem?: string }) => {
  queryParams.shopOrder = data?.shopOrder || '';
  if (data?.plannedItem) {
    queryParams.plannedItem = data.plannedItem;
  }
};

const openItemDialog = () => {
  itemDialogRef.value?.openDialog();
  itemDialogRef.value?.handleQuery();
};

const itemSelectCallBack = (record: { item?: string }) => {
  queryParams.plannedItem = record?.item || '';
};

const handleQuery = () => {
  queryParams.pageNum = 1;
  clearDrillData();
  activeTab.value = 'shopOrder';
  getShopOrderList();
};

const resetQuery = () => {
  queryFormRef.value?.resetFields();
  plannedStartRange.value = [];
  plannedCompRange.value = [];
  actualStartRange.value = [];
  actualCompRange.value = [];
  queryParams.statusList = [];
  queryParams.shopOrderTypeList = [];
  queryParams.pageNum = 1;
  queryParams.pageSize = 10;
  handleQuery();
};

const openOperation = async (row: ImmediateShopOrderVO) => {
  selectedShopOrder.value = row;
  selectedOperation.value = undefined;
  operationQuery.pageNum = 1;
  operationQuery.shopOrderRef = row.handle;
  sfcList.value = [];
  sfcTotal.value = 0;
  activeTab.value = 'operation';
  await getOperationList();
};

const openSfc = async (row: ImmediateOperationVO) => {
  if (!selectedShopOrder.value) {
    return;
  }
  selectedOperation.value = row;
  sfcQuery.pageNum = 1;
  sfcQuery.shopOrderRef = selectedShopOrder.value.handle;
  sfcQuery.operationRef = row.operationBo;
  sfcQuery.routerRef = row.routerBo;
  activeTab.value = 'sfc';
  await getSfcList();
};

const formatItem = (code?: string, revision?: string) => {
  if (!code) {
    return '';
  }
  return revision ? `${code}/${revision}` : code;
};

onMounted(() => {
  getShopOrderList();
});
</script>
