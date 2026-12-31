<template>
  <div class="receive-workbench">
    <el-card shadow="never">
      <template #header>
        <div class="header-row">
          <div><b>{{ $t('srm.auto.supplierReceivingWorkbench_7ef34e') }}</b><span class="sub-title">{{ $t('srm.auto.inboundLabelIndependentOf_089816') }}</span></div>
          <el-tag type="success" effect="plain" size="large">{{ $t('srm.auto.automaticRecognitionOfReceiving_e15f5c') }}</el-tag>
        </div>
      </template>

      <el-alert :title="scanHelp" type="info" show-icon :closable="false" class="mb-4" />
      <el-row :gutter="18">
        <el-col :span="8">
          <el-form label-width="105px">
            <el-form-item :label="$t('srm.auto.defaultStorageLocationIn_cc0c82')">
              <el-input ref="locationRef" v-model="defaultLocation" size="large" :placeholder="$t('srm.auto.scannableStorageLocationDetails_552447')" @keyup.enter="focusScanner" />
            </el-form-item>
            <el-form-item :label="$t('srm.auto.scanContent_71827e')">
              <el-input ref="scannerRef" v-model="scanCode" size="large" autofocus :placeholder="$t('srm.auto.scanTheReceivingSlip_9e742c')" @keyup.enter="handleScan" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" size="large" :loading="resolving" @click="handleScan">{{ $t('srm.supplierDeliveryInbound.confirmScan') }}</el-button>
              <el-button size="large" @click="applyDefaultLocation">{{ $t('srm.supplierDeliveryInbound.applyDefaultBinToAll') }}</el-button>
              <el-button size="large" @click="resetSession">{{ $t('srm.supplierDeliveryInbound.clearThisReceipt') }}</el-button>
            </el-form-item>
          </el-form>
        </el-col>
        <el-col :span="16">
          <div class="supplier-summary">
            <div v-for="group in supplierGroups" :key="group.key" class="supplier-card">
              <div class="supplier-name">{{ group.supplierCode }} · {{ group.supplierName }}</div>
              <div>{{ $t('srm.supplierDeliveryInbound.deliveryNotes') }} {{ group.orderCount }} {{ $t('common.label.sheets') }}</div><div>{{ $t('common.label.planned') }} {{ group.planCount }} {{ $t('srm.supplierDeliveryInbound.cartons') }}</div>
              <div>{{ $t('srm.auto.scannedThisTime_c53a93') }} <b>{{ group.scannedCount }}</b> {{ $t('srm.supplierDeliveryInbound.cartons') }}</div><div>{{ $t('srm.auto.inbound_bc7282') }} {{ group.receivedCount }} {{ $t('srm.supplierDeliveryInbound.cartons') }}</div>
            </div>
            <el-empty v-if="!supplierGroups.length" :description="$t('srm.auto.waitingForScan_defaad')" :image-size="55" />
          </div>
        </el-col>
      </el-row>
    </el-card>

    <el-card v-if="orderProgress.length" shadow="never" class="mt-2">
      <template #header><b>{{ $t('srm.auto.receiptComparisonAndProgress_94f619') }}</b></template>
      <el-table :data="orderProgress" border>
        <el-table-column prop="supplierCode" :label="$t('common.fields.supplier')" width="120" />
        <el-table-column prop="supplierName" :label="$t('common.fields.supplierName')" min-width="180" />
        <el-table-column prop="deliveryOrderNo" :label="$t('srm.common.deliveryNoteNumber')" width="190" />
        <el-table-column :label="$t('srm.auto.documentVerificationStatus_c23422')" width="105">
          <template #default="{ row }"><el-tag :type="row.verified ? 'success' : 'warning'">{{ row.verified ? $t('srm.auto.scannedDocuments_a84178') : $t('srm.auto.documentsToBeScanned_06cb1a') }}</el-tag></template>
        </el-table-column>
        <el-table-column prop="total" :label="$t('srm.auto.plannedNumberOfBoxes_ff79d4')" width="90" align="right" />
        <el-table-column prop="received" :label="$t('srm.auto.historicallyReceived_17cb18')" width="90" align="right" />
        <el-table-column prop="scanned" :label="$t('srm.auto.scannedThisTime_c53a93')" width="90" align="right" />
        <el-table-column prop="pending" :label="$t('srm.auto.toBeScanned_d9e142')" width="90" align="right" />
        <el-table-column :label="$t('srm.auto.progress_acf014')" min-width="180">
          <template #default="{ row }"><el-progress :percentage="row.percent" :status="row.percent === 100 ? 'success' : undefined" /></template>
        </el-table-column>
      </el-table>
      <el-divider content-position="left">{{ $t('srm.auto.receivingListLabelBy_8e8c8e') }}</el-divider>
      <el-table :data="planRows" border max-height="330">
        <el-table-column prop="supplierCode" :label="$t('common.fields.supplier')" width="115" /><el-table-column prop="deliveryOrderNo" :label="$t('srm.supplierDeliveryInbound.deliveryNotes')" width="185" />
        <el-table-column prop="poNumber" :label="$t('common.entity.purchaseOrder')" width="135" /><el-table-column prop="itemNumber" :label="$t('common.fields.lineItem')" width="65" /><el-table-column prop="scheduleNumber" :label="$t('srm.common.scheduleLine')" width="75" />
        <el-table-column prop="materialCode" :label="$t('common.fields.material')" width="125" /><el-table-column prop="materialDesc" :label="$t('common.fields.materialDescription')" min-width="180" show-overflow-tooltip />
        <el-table-column prop="batchCode" :label="$t('common.fields.supplierBatch')" width="130" /><el-table-column prop="quantity" :label="$t('common.fields.quantity')" width="90" align="right" />
        <el-table-column :label="$t('srm.common.cartonNumber')" width="75"><template #default="{row}">{{ row.packageNo }}/{{ row.packageCount }}</template></el-table-column>
        <el-table-column :label="$t('srm.auto.progress_acf014')" width="105"><template #default="{row}"><el-tag :type="row.progressType">{{ row.progressText }}</el-tag></template></el-table-column>
        <el-table-column prop="progressLocation" :label="$t('srm.auto.currentHistoricalStorageLocation_b111f1')" width="125" />
      </el-table>
    </el-card>

    <el-card shadow="never" class="mt-2">
      <template #header>
        <div class="header-row"><b>{{ $t('srm.auto.detailsOfThisLabel_0e567d') }}</b><div><el-tag type="primary">{{ stagedRows.length }} {{ $t('srm.supplierDeliveryInbound.cartons') }}</el-tag><el-button class="ml-3" type="success" size="large" :loading="receiving" :disabled="!canReceive" @click="confirmReceive">{{ $t('srm.supplierDeliveryInbound.confirmStockReceipt') }}</el-button></div></div>
      </template>
      <el-table :data="stagedRows" border :row-class-name="rowClassName">
        <el-table-column type="index" label="#" width="50" />
        <el-table-column :label="$t('common.fields.supplier')" width="210"><template #default="{row}"><el-tag effect="plain">{{ row.supplierCode }}</el-tag> {{ row.supplierName }}</template></el-table-column>
        <el-table-column prop="deliveryOrderNo" :label="$t('srm.supplierDeliveryInbound.deliveryNotes')" width="185" />
        <el-table-column prop="itemNumber" :label="$t('common.fields.lineItem')" width="65" /><el-table-column prop="scheduleNumber" :label="$t('srm.common.scheduleLine')" width="75" />
        <el-table-column prop="materialCode" :label="$t('common.fields.material')" width="125" /><el-table-column prop="materialDesc" :label="$t('common.fields.materialDescription')" min-width="170" show-overflow-tooltip />
        <el-table-column prop="batchCode" :label="$t('common.fields.supplierBatch')" width="135" /><el-table-column prop="quantity" :label="$t('common.fields.quantity')" width="90" align="right" /><el-table-column prop="unit" :label="$t('common.fields.unit')" width="65" />
        <el-table-column :label="$t('common.fields.destinationLocation')" width="155"><template #default="{row}"><el-input v-model="row.locationCode" :placeholder="$t('common.label.required')" /></template></el-table-column>
        <el-table-column :label="$t('srm.auto.comparison_d36792')" width="90"><template #default="{row}"><el-tag :type="verifiedOrders.has(row.deliveryOrderNo) ? 'success' : 'warning'">{{ verifiedOrders.has(row.deliveryOrderNo) ? $t('srm.auto.reconciled_93c4c7') : $t('srm.auto.pendingReconciliation_478a03') }}</el-tag></template></el-table-column>
        <el-table-column :label="$t('common.label.operations')" fixed="right" width="70"><template #default="{$index}"><el-button link type="danger" @click="stagedRows.splice($index, 1)">{{ $t('common.label.remove') }}</el-button></template></el-table-column>
      </el-table>
      <el-empty v-if="!stagedRows.length" :description="$t('srm.auto.supplierLabelNotYet_1d5ccf')" />
    </el-card>

    <el-card v-if="anomalies.length" shadow="never" class="mt-2 anomaly-card">
      <template #header><b>{{ $t('srm.auto.scanningError_42d62b') }}</b></template>
      <el-table :data="anomalies" size="small"><el-table-column prop="time" :label="$t('common.fields.time')" width="170" /><el-table-column prop="code" :label="$t('srm.auto.scanContent_71827e')" min-width="220" /><el-table-column prop="message" :label="$t('srm.auto.reasonForException_87a2ed')" min-width="260" /><el-table-column width="65"><template #default="{$index}"><el-button link @click="anomalies.splice($index,1)">{{ $t('srm.supplierDeliveryInbound.clear') }}</el-button></template></el-table-column></el-table>
    </el-card>

    <el-dialog v-model="resultVisible" :title="$t('srm.auto.receiptCompletedA4Inbound_d887dd')" width="70%">
      <el-alert v-if="receivedOrders.length > 1" :title="$t('srm.auto.thisShipmentIncludesMultiple_ba1a53')" type="warning" :closable="false" class="mb-3" />
      <el-table :data="receivedOrders" border>
        <el-table-column prop="supplierCode" :label="$t('common.fields.supplier')" width="120" /><el-table-column prop="supplierName" :label="$t('common.fields.supplierName')" min-width="190" /><el-table-column prop="deliveryOrderNo" :label="$t('srm.supplierDeliveryInbound.deliveryNotes')" width="190" /><el-table-column prop="receiptNo" :label="$t('common.fields.receiptNumber')" min-width="180" />
        <el-table-column :label="$t('common.label.operations')" width="130"><template #default="{row}"><el-button type="primary" link @click="receiptPrintRef?.printReceipt(row)">{{ $t('srm.supplierDeliveryInbound.printA4Receipt') }}</el-button></template></el-table-column>
      </el-table>
      <template #footer><el-button type="primary" @click="resultVisible=false">{{ $t('common.fields.finish') }}</el-button></template>
    </el-dialog>
    <ReceiptPrint ref="receiptPrintRef" />
  </div>
</template>

<script setup name="SupplierDeliveryInbound" lang="ts">
import { translateMessage } from '@/utils/i18n';
import { batchScanSupplierDeliveryInbound, getSupplierDeliveryOrderByCode } from '@/api/srm/supplierDeliveryOrder';
import type { SupplierDeliveryDetail, SupplierDeliveryOrder } from '@/api/srm/supplierDeliveryOrder/types';
import ReceiptPrint from '@/views/srm/supplierDeliveryOrder/components/ReceiptPrint.vue';

interface StagedRow extends SupplierDeliveryDetail { supplierCode: string; supplierName?: string; locationCode: string; }
interface Anomaly { time: string; code: string; message: string; }

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const defaultLocation = ref('');
const scanCode = ref('');
const resolving = ref(false);
const receiving = ref(false);
const scannerRef = ref();
const locationRef = ref();
const stagedRows = ref<StagedRow[]>([]);
const orderMap = reactive(new Map<string, SupplierDeliveryOrder>());
const verifiedOrders = reactive(new Set<string>());
const anomalies = ref<Anomaly[]>([]);
const receivedOrders = ref<SupplierDeliveryOrder[]>([]);
const resultVisible = ref(false);
const receiptPrintRef = ref<InstanceType<typeof ReceiptPrint>>();

const scanHelp = '系统自动识别二维码类型：可先扫一张或多张收货单再扫标签，也可先连续扫标签、最后逐一扫描对应收货单完成对照；同一批次可处理多家供应商。';

const orderProgress = computed(() => Array.from(orderMap.values()).map((order) => {
  const details = order.details || [];
  const received = details.filter((line) => line.status === 2).length;
  const scanned = stagedRows.value.filter((line) => line.deliveryOrderNo === order.deliveryOrderNo).length;
  const total = details.length;
  return {
    supplierCode: order.supplierCode, supplierName: order.supplierName, deliveryOrderNo: order.deliveryOrderNo!,
    verified: verifiedOrders.has(order.deliveryOrderNo!), total, received, scanned,
    pending: Math.max(total - received - scanned, 0), percent: total ? Math.min(Math.round(((received + scanned) / total) * 100), 100) : 0
  };
}));

const supplierGroups = computed(() => {
  const groups = new Map<string, any>();
  orderProgress.value.forEach((order) => {
    const key = order.supplierCode;
    const group = groups.get(key) || { key, supplierCode: key, supplierName: order.supplierName, orderCount: 0, planCount: 0, scannedCount: 0, receivedCount: 0 };
    group.orderCount += 1; group.planCount += order.total; group.scannedCount += order.scanned; group.receivedCount += order.received; groups.set(key, group);
  });
  return Array.from(groups.values());
});

const planRows = computed(() => Array.from(orderMap.values()).flatMap((order) => (order.details || []).map((line) => {
  const staged = stagedRows.value.find((item) => item.labelCode === line.labelCode);
  const received = line.status === 2;
  return {
    ...line, supplierCode: order.supplierCode, supplierName: order.supplierName,
    progressText: received ? translateMessage('srm.auto.inbound_bc7282') : staged ? '本次已扫' : '待扫码',
    progressType: received ? 'success' : staged ? 'primary' : 'info',
    progressLocation: received ? line.locationCode : staged?.locationCode || '-'
  };
})));

const canReceive = computed(() => stagedRows.value.length > 0
  && stagedRows.value.every((line) => !!line.locationCode)
  && stagedRows.value.every((line) => verifiedOrders.has(line.deliveryOrderNo!)));

const focusScanner = () => nextTick(() => scannerRef.value?.focus());
const addAnomaly = (code: string, message: string) => {
  anomalies.value.unshift({ time: new Date().toLocaleString(), code, message });
  proxy?.$modal.msgError(message);
};
const resetSession = () => {
  stagedRows.value = []; orderMap.clear(); verifiedOrders.clear(); anomalies.value = []; scanCode.value = ''; focusScanner();
};
const applyDefaultLocation = () => {
  if (!defaultLocation.value) return proxy?.$modal.msgWarning(translateMessage('srm.supplierDeliveryInbound.enterDefaultHeaderLocationFirst'));
  stagedRows.value.forEach((line) => { line.locationCode = defaultLocation.value; });
};

const resolveCode = async (code: string) => (await getSupplierDeliveryOrderByCode(code)).data;
const handleOrderScan = async (code: string) => {
  const order = await resolveCode(code);
  if (!order.deliveryOrderNo) throw new Error(translateMessage('srm.auto.theReceivingSlipNumber_27bce8'));
  orderMap.set(order.deliveryOrderNo, order);
  verifiedOrders.add(order.deliveryOrderNo);
  proxy?.$modal.msgSuccess(translateMessage('common.message.loadedReceiveOrder', { no: order.deliveryOrderNo, name: order.supplierName || order.supplierCode }));
};
const handleLabelScan = async (code: string) => {
  if (stagedRows.value.some((line) => line.labelCode === code)) throw new Error(translateMessage('srm.auto.thisLabelHasAlready_e13b8d'));
  const order = await resolveCode(code);
  const line = order.details.find((item) => item.labelCode === code);
  if (!line) throw new Error(translateMessage('srm.auto.tagDetailsNotFound_f6afde'));
  if (line.status === 2) throw new Error(`${translateMessage('srm.auto.theTagHasBeen_38b7e6')}${line.locationCode || '-'}`);
  if (line.status !== 1) throw new Error(translateMessage('srm.auto.theDeliveryOrderCorresponding_f1a92a'));
  if (!orderMap.has(order.deliveryOrderNo!)) orderMap.set(order.deliveryOrderNo!, order);
  stagedRows.value.push({ ...line, supplierCode: order.supplierCode, supplierName: order.supplierName, locationCode: defaultLocation.value });
  proxy?.$modal.msgSuccess(translateMessage('common.message.labelAdded', { code: order.supplierCode, material: line.materialCode, qty: line.quantity, unit: line.unit || '' }));
};
const handleScan = async () => {
  const code = scanCode.value.trim(); if (!code) return;
  resolving.value = true;
  try {
    if (code.startsWith('SRMDO:')) await handleOrderScan(code);
    else if (code.startsWith('SRMLB:')) await handleLabelScan(code);
    else throw new Error(translateMessage('srm.auto.qrCodeCannotBe_b33f3e'));
  } catch (error: any) {
    addAnomaly(code, error?.message || '扫码解析失败');
  } finally {
    resolving.value = false; scanCode.value = ''; focusScanner();
  }
};

const confirmReceive = async () => {
  if (!canReceive.value) return;
  const supplierCount = new Set(stagedRows.value.map((line) => line.supplierCode)).size;
  await proxy?.$modal.confirm(translateMessage('common.message.confirmStagedInbound', { boxes: stagedRows.value.length, suppliers: supplierCount }));
  receiving.value = true;
  try {
    const response = await batchScanSupplierDeliveryInbound(stagedRows.value.map((line) => ({ code: line.labelCode!, locationCode: line.locationCode })));
    receivedOrders.value = response.data;
    resultVisible.value = true;
    proxy?.$modal.msgSuccess(translateMessage('srm.supplierDeliveryInbound.stockReceiptComplete'));
    stagedRows.value = [];
    receivedOrders.value.forEach((order) => orderMap.set(order.deliveryOrderNo!, order));
    if (receivedOrders.value.length === 1) {
      await nextTick(); receiptPrintRef.value?.printReceipt(receivedOrders.value[0]);
    }
  } finally { receiving.value = false; }
};
const rowClassName = ({ row }: { row: StagedRow }) => `supplier-${String(row.supplierCode).replace(/[^a-zA-Z0-9]/g, '')}`;
onMounted(() => locationRef.value?.focus());
</script>

<style scoped>
.receive-workbench{width:100%;max-width:none;margin:0;box-sizing:border-box}.header-row{display:flex;align-items:center;justify-content:space-between;gap:16px}.sub-title{margin-left:14px;color:#909399;font-size:12px}.supplier-summary{display:flex;gap:10px;flex-wrap:wrap;min-height:110px}.supplier-card{border:1px solid var(--el-border-color);border-left:5px solid var(--el-color-primary);border-radius:6px;padding:10px 14px;display:grid;grid-template-columns:repeat(2,minmax(110px,1fr));gap:7px;background:var(--el-fill-color-lighter)}.supplier-name{grid-column:1/-1;font-weight:700;color:var(--el-color-primary)}.anomaly-card{border-color:var(--el-color-danger-light-5)}
</style>
