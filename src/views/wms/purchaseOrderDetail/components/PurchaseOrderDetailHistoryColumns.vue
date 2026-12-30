<template>
  <el-table-column v-if="showMoveType" :label="$t('common.fields.movementType')" prop="moveType" width="88" align="center" fixed="left" />
  <el-table-column v-if="columns[0]?.visible" :label="$t('wms.common.purchaseOrder')" align="left" prop="poNumber" fixed="left" min-width="120" />
  <el-table-column v-if="columns[1]?.visible" :label="$t('common.fields.lineItem')" align="left" prop="itemNumber" fixed="left" min-width="65">
    <template #default="scope">
      <span>{{ scope.row.itemNumber ?? '' }}</span>
    </template>
  </el-table-column>
  <el-table-column v-if="columns[17]?.visible" :label="$t('wms.common.purchasingCategory')" align="center" prop="poCategory" min-width="100">
    <template #default="scope">
      <dict-tag v-if="isPoDetailParentRow(scope.row)" :options="wms_purchase_category" :value="scope.row.poCategory" />
    </template>
  </el-table-column>
  <slot name="after-category" />
  <el-table-column v-if="columns[2]?.visible" :label="$t('wms.auto.scheduling_76d6bc')" align="left" prop="scheduleNumber" min-width="60">
    <template #default="scope">
      <span v-if="isPoDetailParentRow(scope.row)">{{ scope.row.scheduleNumber }}</span>
    </template>
  </el-table-column>
  <el-table-column v-if="columns[3]?.visible" :label="$t('common.fields.deliveryDate')" align="center" prop="deliveryDate" min-width="100">
    <template #default="scope">
      <span v-if="isPoDetailParentRow(scope.row)">{{ scope.row.deliveryDate }}</span>
    </template>
  </el-table-column>
  <el-table-column v-if="columns[4]?.visible" :label="$t('common.fields.itemNumber')" align="left" prop="materialCode" min-width="135" />
  <el-table-column v-if="columns[5]?.visible" :label="$t('common.fields.previousItemNumber')" align="left" prop="oldMaterialCode">
    <template #default="scope">
      <span v-if="isPoDetailParentRow(scope.row)">{{ scope.row.oldMaterialCode }}</span>
    </template>
  </el-table-column>
  <el-table-column v-if="columns[6]?.visible" :label="$t('common.fields.materialDescription')" align="left" prop="materialDesc" show-overflow-tooltip />
  <el-table-column v-if="columns[7]?.visible" :label="$t('common.fields.orderQuantity')" align="left" prop="orderQuantity" min-width="100">
    <template #default="scope">{{ formatQty(scope.row.orderQuantity) }}</template>
  </el-table-column>
  <el-table-column v-if="columns[8]?.visible" :label="receivedQuantityLabel" align="left" prop="receivedQuantity" min-width="100">
    <template #default="scope">{{ formatQty(scope.row.receivedQuantity) }}</template>
  </el-table-column>
  <el-table-column v-if="columns[9]?.visible" :label="$t('wms.common.openQuantity')" align="left" prop="openQuantity" min-width="100">
    <template #default="scope">
      {{ formatQty(isPoDetailParentRow(scope.row) ? scope.row.openQuantity : formatBomOpenOrderQuantity(scope.row)) }}
    </template>
  </el-table-column>
  <el-table-column v-if="columns[10]?.visible" :label="$t('common.fields.orderUnit')" align="center" prop="orderUnit" />
  <slot name="after-order-unit" />
  <el-table-column v-if="columns[11]?.visible" :label="$t('wms.auto.qualityInspectionRequired_8db6cb')" align="center" prop="receiptInspectionFlag">
    <template #default="scope">
      <dict-tag v-if="isPoDetailParentRow(scope.row)" :options="wms_boolean_type" :value="scope.row.receiptInspectionFlag" />
    </template>
  </el-table-column>
  <el-table-column v-if="columns[13]?.visible" :label="$t('common.fields.stockUnit')" align="center" prop="inventoryUnit" />
  <el-table-column v-if="columns[14]?.visible" :label="$t('common.fields.conversionRatio')" align="center" prop="conversionRatio" />
  <el-table-column v-if="columns[15]?.visible" :label="$t('common.fields.supplierCode')" align="center" prop="supplierCode" min-width="120">
    <template #default="scope">
      <span v-if="isPoDetailParentRow(scope.row)">{{ scope.row.supplierCode }}</span>
    </template>
  </el-table-column>
  <el-table-column v-if="columns[16]?.visible" :label="$t('common.fields.supplierName')" align="center" prop="supplierName" show-overflow-tooltip min-width="100">
    <template #default="scope">
      <span v-if="isPoDetailParentRow(scope.row)">{{ scope.row.supplierName }}</span>
    </template>
  </el-table-column>
</template>

<script setup lang="ts">
import { translateMessage } from '@/utils/i18n';
import { formatBomOpenOrderQuantity, isPoDetailParentRow } from '../utils/purchaseOrderDetailTree';
import { formatQty } from '@/utils/ruoyi';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { wms_boolean_type } = toRefs<any>(proxy?.useDict('wms_boolean_type'));

withDefaults(
  defineProps<{
    columns: Array<{ visible: boolean }>;
    receivedQuantityLabel?: string;
    showMoveType?: boolean;
    wms_purchase_category: any[];
  }>(),
  {
    receivedQuantityLabel: translateMessage('wms.common.receivedQuantity'),
    showMoveType: true
  }
);
</script>
