<template>
  <div class="p-2">
    <el-card shadow="hover" class="mb-2">
      <el-form :model="query" inline label-width="auto">
        <el-form-item :label="$t('srm.common.deliveryNoteNumber')"><el-input v-model="query.deliveryOrderNo" clearable @keyup.enter="loadList" /></el-form-item>
        <el-form-item :label="$t('common.fields.supplier')"><el-input v-model="query.supplierCode" clearable @keyup.enter="loadList" /></el-form-item>
        <el-form-item :label="$t('common.label.status')">
          <el-select v-model="query.status" clearable style="width: 130px"><el-option v-for="item in statuses" :key="item.value" v-bind="item" /></el-select>
        </el-form-item>
        <el-form-item><el-button type="primary" icon="Search" @click="loadList">{{ $t('common.fields.search') }}</el-button><el-button icon="Refresh" @click="resetQuery">{{ $t('common.action.reset') }}</el-button></el-form-item>
      </el-form>
    </el-card>
    <el-card shadow="never">
      <template #header>
        <el-button v-hasPermi="['srm:supplierDeliveryOrder:add']" type="primary" icon="Plus" @click="openCreate">{{ $t('srm.supplierDeliveryOrder.newDeliveryNote') }}</el-button>
      </template>
      <el-table v-loading="loading" :data="rows">
        <el-table-column prop="deliveryOrderNo" :label="$t('srm.common.deliveryNoteNumber')" min-width="180" />
        <el-table-column prop="supplierCode" :label="$t('common.fields.supplierCode')" width="120" />
        <el-table-column prop="supplierName" :label="$t('common.fields.supplierName')" min-width="180" show-overflow-tooltip />
        <el-table-column prop="shippingDate" :label="$t('common.fields.shippingDate')" width="110" />
        <el-table-column prop="plannedArrivalDate" :label="$t('srm.auto.estimatedArrivalDate_5daebb')" width="110" />
        <el-table-column prop="totalPackages" :label="$t('srm.auto.numberOfPackages_d04190')" width="85" align="right" />
        <el-table-column prop="totalQuantity" :label="$t('common.fields.deliveryQuantity')" width="110" align="right" />
        <el-table-column :label="$t('common.label.status')" width="100"><template #default="{ row }"><el-tag :type="statusMeta(row.status).type">{{ statusMeta(row.status).label }}</el-tag></template></el-table-column>
        <el-table-column prop="receiptNo" :label="$t('common.fields.receiptNumber')" min-width="150" />
        <el-table-column :label="$t('common.label.operations')" fixed="right" width="410">
          <template #default="{ row }">
            <el-button link type="primary" @click="viewOrder(row)">{{ $t('common.fields.details') }}</el-button>
            <el-button v-if="row.status === 0" v-hasPermi="['srm:supplierDeliveryOrder:edit']" link type="primary" @click="editOrder(row)">{{ $t('common.fields.edit') }}</el-button>
            <el-button v-hasPermi="['srm:supplierDeliveryOrder:label:print']" link type="primary" @click="printOrderLabels(row)">{{ $t('srm.supplierDeliveryOrder.labelPrinting') }}</el-button>
            <el-button v-hasPermi="['srm:supplierDeliveryOrder:deliveryNote:print']" link type="primary" @click="printDeliveryNote(row)">{{ $t('srm.supplierDeliveryOrder.a4DeliveryNote') }}</el-button>
            <el-button v-if="row.status === 0" v-hasPermi="['srm:supplierDeliveryOrder:submit']" link type="success" @click="submitOrder(row)">{{ $t('srm.supplierDeliveryOrder.confirmShipment') }}</el-button>
            <el-button v-if="row.status === 2 || row.status === 3" v-hasPermi="['srm:supplierDeliveryOrder:receipt:print']" link type="primary" @click="printReceipt(row)">{{ $t('srm.auto.a4InboundOrder_efdb0e') }}</el-button>
            <el-button v-if="row.status === 0" v-hasPermi="['srm:supplierDeliveryOrder:remove']" link type="danger" @click="removeOrder(row)">{{ $t('common.action.delete') }}</el-button>
          </template>
        </el-table-column>
      </el-table>
      <pagination v-show="total > 0" v-model:page="query.pageNum" v-model:limit="query.pageSize" :total="total" @pagination="loadList" />
    </el-card>

    <el-dialog v-model="editorVisible" :title="readonly ? $t('srm.auto.deliveryNoteDetails_0e95ea') : form.id ? $t('srm.auto.editDeliveryNote_ad2215') : $t('srm.supplierDeliveryOrder.newDeliveryNote')" width="92%" top="3vh" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="95px" :disabled="readonly">
        <el-row :gutter="16">
          <el-col :span="6"><el-form-item :label="$t('common.fields.supplierCode')" prop="supplierCode"><el-input v-model="form.supplierCode" readonly :placeholder="$t('srm.auto.automaticallyPopulatedAfterSelecting_e28815')" /></el-form-item></el-col>
          <el-col :span="6"><el-form-item :label="$t('common.fields.supplierName')"><el-input v-model="form.supplierName" readonly /></el-form-item></el-col>
          <el-col :span="6"><el-form-item :label="$t('common.fields.shippingDate')" prop="shippingDate"><el-date-picker v-model="form.shippingDate" value-format="YYYY-MM-DD" style="width:100%" /></el-form-item></el-col>
          <el-col :span="6"><el-form-item :label="$t('srm.auto.estimatedArrivalDate_5daebb')"><el-date-picker v-model="form.plannedArrivalDate" value-format="YYYY-MM-DD" style="width:100%" /></el-form-item></el-col>
          <el-col :span="6"><el-form-item :label="$t('common.fields.contact')"><el-input v-model="form.contactPerson" /></el-form-item></el-col>
          <el-col :span="6"><el-form-item :label="$t('common.fields.contactNumber')"><el-input v-model="form.contactPhone" /></el-form-item></el-col>
          <el-col :span="6"><el-form-item :label="$t('srm.auto.carrier_700285')"><el-input v-model="form.carrier" /></el-form-item></el-col>
          <el-col :span="6"><el-form-item :label="$t('srm.auto.shippingTrackingNumber_c2ece8')"><el-input v-model="form.trackingNo" /></el-form-item></el-col>
          <el-col :span="6"><el-form-item :label="$t('srm.auto.licensePlateNumber_1b02e4')"><el-input v-model="form.vehicleNo" /></el-form-item></el-col>
          <el-col :span="18"><el-form-item :label="$t('common.label.remark')"><el-input v-model="form.remark" /></el-form-item></el-col>
        </el-row>
      </el-form>
      <div class="detail-toolbar">
        <b>{{ $t('srm.auto.packagingLabelDetailsEach_56c8ed') }}</b>
        <el-button v-if="!readonly" type="primary" icon="Plus" @click="purchaseVisible = true">{{ $t('srm.supplierDeliveryOrder.selectPurchaseOrder') }}</el-button>
      </div>
      <el-table :data="form.details" border max-height="420">
        <el-table-column type="index" label="#" width="50" />
        <el-table-column prop="poNumber" :label="$t('common.entity.purchaseOrder')" min-width="130" />
        <el-table-column prop="itemNumber" :label="$t('common.label.rows')" width="65" />
        <el-table-column prop="scheduleNumber" :label="$t('srm.common.scheduleLine')" width="75" />
        <el-table-column prop="materialCode" :label="$t('common.fields.materialCode')" min-width="120" />
        <el-table-column prop="materialDesc" :label="$t('common.fields.materialDescription')" min-width="160" show-overflow-tooltip />
        <el-table-column :label="$t('srm.auto.quantityInThisBox_11d924')" width="130"><template #default="{ row }"><el-input-number v-model="row.quantity" :disabled="readonly" :min="0.001" :precision="3" :controls="false" style="width:100%" /></template></el-table-column>
        <el-table-column prop="unit" :label="$t('common.fields.unit')" width="65" />
        <el-table-column :label="$t('common.fields.supplierBatch')" min-width="135"><template #default="{ row }"><el-input v-model="row.batchCode" :disabled="readonly" /></template></el-table-column>
        <el-table-column :label="$t('common.fields.productionDate')" width="145"><template #default="{ row }"><el-date-picker v-model="row.productionDate" :disabled="readonly" value-format="YYYY-MM-DD" style="width:125px" /></template></el-table-column>
        <el-table-column :label="$t('common.fields.expirationDate')" width="145"><template #default="{ row }"><el-date-picker v-model="row.expiryDate" :disabled="readonly" value-format="YYYY-MM-DD" style="width:125px" /></template></el-table-column>
        <el-table-column :label="$t('srm.auto.specifications_53af00')" width="125"><template #default="{ row }"><el-input v-model="row.specification" :disabled="readonly" /></template></el-table-column>
        <el-table-column :label="$t('srm.auto.packagingMethod_93a5c5')" width="125"><template #default="{ row }"><el-input v-model="row.packageMethod" :disabled="readonly" /></template></el-table-column>
        <el-table-column v-if="!readonly" :label="$t('common.label.operations')" fixed="right" width="150"><template #default="{ row, $index }"><el-button link type="primary" @click="splitLine(row, $index)">{{ $t('srm.supplierDeliveryOrder.splitByCount') }}</el-button><el-button link type="danger" @click="form.details.splice($index, 1)">{{ $t('common.action.delete') }}</el-button></template></el-table-column>
      </el-table>
      <template #footer><el-button @click="editorVisible = false">{{ $t('common.action.close') }}</el-button><el-button v-if="!readonly" :loading="saving" type="primary" @click="saveOrder">{{ $t('srm.supplierDeliveryOrder.saveDraftAction') }}</el-button></template>
    </el-dialog>

    <el-dialog v-model="labelVisible" :title="$t('srm.auto.labelPrintingReprinting84mm_f145e6')" width="80%" append-to-body>
      <el-alert :title="$t('srm.auto.selectThePackagingLabels_752f47')" type="info" :closable="false" class="mb-3" />
      <el-table :data="printTarget?.details || []" border @selection-change="labelSelection = $event">
        <el-table-column type="selection" width="50" /><el-table-column prop="lineNo" :label="$t('srm.auto.labelRow_ce0551')" width="80" /><el-table-column prop="poNumber" :label="$t('common.entity.purchaseOrder')" width="135" />
        <el-table-column prop="itemNumber" :label="$t('common.fields.lineItem')" width="70" /><el-table-column prop="scheduleNumber" :label="$t('srm.common.scheduleLine')" width="75" /><el-table-column prop="materialCode" :label="$t('common.fields.material')" width="130" />
        <el-table-column prop="batchCode" :label="$t('common.entity.batch')" width="130" /><el-table-column prop="quantity" :label="$t('common.fields.quantity')" width="90" /><el-table-column :label="$t('srm.common.cartonNumber')" width="80"><template #default="{row}">{{ row.packageNo }}/{{ row.packageCount }}</template></el-table-column>
        <el-table-column prop="printCount" :label="$t('srm.auto.numberOfPrints_0de866')" width="90" /><el-table-column prop="lastPrintTime" :label="$t('srm.auto.lastPrintTime_29e5c6')" min-width="165" />
      </el-table>
      <template #footer><el-button @click="labelVisible=false">{{ $t('common.action.close') }}</el-button><el-button type="primary" :disabled="!labelSelection.length" @click="confirmLabelPrint">{{ $t('srm.supplierDeliveryOrder.printSelectedLabels') }}</el-button></template>
    </el-dialog>

    <el-dialog v-model="purchaseVisible" :title="$t('srm.auto.selectThePurchaseOrder_9317d6')" width="85%" append-to-body>
      <el-form :model="purchaseQuery" inline><el-form-item :label="$t('common.entity.purchaseOrder')"><el-input v-model="purchaseQuery.poNumber" clearable /></el-form-item><el-form-item :label="$t('common.fields.material')"><el-input v-model="purchaseQuery.materialCode" clearable /></el-form-item><el-button type="primary" @click="loadPurchaseLines">{{ $t('common.fields.search') }}</el-button></el-form>
      <el-table ref="purchaseTable" v-loading="purchaseLoading" :data="purchaseRows" row-key="id" @selection-change="purchaseSelection = $event">
        <el-table-column type="selection" width="50" /><el-table-column prop="poNumber" :label="$t('common.entity.purchaseOrder')" width="130" /><el-table-column prop="itemNumber" :label="$t('common.label.rows')" width="65" />
        <el-table-column prop="materialCode" :label="$t('common.fields.material')" width="130" /><el-table-column prop="materialDesc" :label="$t('common.fields.materialDescription')" min-width="180" />
        <el-table-column prop="supplierCode" :label="$t('common.fields.supplier')" width="110" /><el-table-column prop="deliveryDate" :label="$t('common.fields.deliveryDate')" width="110" />
        <el-table-column prop="openQuantity" :label="$t('srm.auto.remainingQuantity_0ca280')" width="110" align="right" /><el-table-column prop="orderUnit" :label="$t('common.fields.unit')" width="70" />
      </el-table>
      <pagination v-show="purchaseTotal > 0" v-model:page="purchaseQuery.pageNum" v-model:limit="purchaseQuery.pageSize" :total="purchaseTotal" @pagination="loadPurchaseLines" />
      <template #footer><el-button @click="purchaseVisible = false">{{ $t('common.action.cancel') }}</el-button><el-button type="primary" @click="appendPurchaseLines">{{ $t('common.action.confirm') }}</el-button></template>
    </el-dialog>

    <SupplierLabelPrint ref="labelPrintRef" :order="printTarget" />
    <DeliveryNotePrint ref="deliveryNotePrintRef" />
    <ReceiptPrint ref="receiptPrintRef" />
  </div>
</template>

<script setup name="SupplierDeliveryOrder" lang="ts">
import { requiredFieldMessage, translateMessage, validationMessage } from '@/utils/i18n';
import {
  addSupplierDeliveryOrder, deleteSupplierDeliveryOrder, getSupplierDeliveryOrder, listAuthorizedPurchaseLines,
  listSupplierDeliveryOrder, recordSupplierLabelPrint, submitSupplierDeliveryOrder, updateSupplierDeliveryOrder
} from '@/api/srm/supplierDeliveryOrder';
import type { PurchaseLine, SupplierDeliveryDetail, SupplierDeliveryOrder } from '@/api/srm/supplierDeliveryOrder/types';
import SupplierLabelPrint from './components/SupplierLabelPrint.vue';
import DeliveryNotePrint from './components/DeliveryNotePrint.vue';
import ReceiptPrint from './components/ReceiptPrint.vue';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const statuses = [
  { value: 0, label: translateMessage('srm.auto.draft_0f4368') }, { value: 1, label: translateMessage('srm.auto.shipped_434095') }, { value: 2, label: translateMessage('srm.auto.partiallyReceived_0d35da') }, { value: 3, label: translateMessage('srm.auto.inbound_bc7282') }, { value: 4, label: translateMessage('srm.auto.voided_937365') }
];
const statusMeta = (status?: number) => ({
  label: statuses.find((item) => item.value === status)?.label || translateMessage('srm.auto.unknown_d9c32a'),
  type: status === 3 ? 'success' : status === 2 ? 'warning' : status === 4 ? 'danger' : status === 1 ? 'primary' : 'info'
} as any);
const query = reactive<any>({ pageNum: 1, pageSize: 20 });
const rows = ref<SupplierDeliveryOrder[]>([]);
const total = ref(0);
const loading = ref(false);
const editorVisible = ref(false);
const readonly = ref(false);
const saving = ref(false);
const formRef = ref<ElFormInstance>();
const emptyForm = (): SupplierDeliveryOrder => ({ supplierCode: '', details: [], shippingDate: new Date().toISOString().slice(0, 10) });
const form = ref<SupplierDeliveryOrder>(emptyForm());
const rules = { supplierCode: [{ required: true, message: validationMessage('common.validation.selectPurchaseOrder'), trigger: 'change' }], shippingDate: [{ required: true, message: requiredFieldMessage('shippingDate', 'choose'), trigger: 'change' }] };
const purchaseVisible = ref(false);
const purchaseLoading = ref(false);
const purchaseRows = ref<PurchaseLine[]>([]);
const purchaseSelection = ref<PurchaseLine[]>([]);
const purchaseTotal = ref(0);
const purchaseQuery = reactive<any>({ pageNum: 1, pageSize: 10 });
const printTarget = ref<SupplierDeliveryOrder>();
const labelPrintRef = ref<InstanceType<typeof SupplierLabelPrint>>();
const receiptPrintRef = ref<InstanceType<typeof ReceiptPrint>>();
const deliveryNotePrintRef = ref<InstanceType<typeof DeliveryNotePrint>>();
const labelVisible = ref(false);
const labelSelection = ref<SupplierDeliveryDetail[]>([]);

const loadList = async () => {
  loading.value = true;
  try { const res = await listSupplierDeliveryOrder(query); rows.value = res.rows; total.value = res.total; } finally { loading.value = false; }
};
const resetQuery = () => { Object.assign(query, { pageNum: 1, pageSize: 20, deliveryOrderNo: undefined, supplierCode: undefined, status: undefined }); loadList(); };
const openCreate = () => { form.value = emptyForm(); readonly.value = false; editorVisible.value = true; };
const fetchFullOrder = async (row: SupplierDeliveryOrder) => (await getSupplierDeliveryOrder(row.id!)).data;
const viewOrder = async (row: SupplierDeliveryOrder) => { form.value = await fetchFullOrder(row); readonly.value = true; editorVisible.value = true; };
const editOrder = async (row: SupplierDeliveryOrder) => { form.value = await fetchFullOrder(row); readonly.value = false; editorVisible.value = true; };
const loadPurchaseLines = async () => {
  purchaseLoading.value = true;
  try { const res = await listAuthorizedPurchaseLines(purchaseQuery); purchaseRows.value = res.rows; purchaseTotal.value = res.total; } finally { purchaseLoading.value = false; }
};
watch(purchaseVisible, (value) => value && loadPurchaseLines());
const appendPurchaseLines = () => {
  if (!purchaseSelection.value.length) return proxy?.$modal.msgWarning(translateMessage('srm.supplierDeliveryOrder.selectPurchaseOrderLine'));
  const supplierCode = purchaseSelection.value[0].supplierCode || '';
  if (form.value.supplierCode && form.value.supplierCode !== supplierCode) return proxy?.$modal.msgWarning(translateMessage('srm.supplierDeliveryOrder.aDeliveryCanHaveOnlyOneSupplier'));
  if (purchaseSelection.value.some((line) => line.supplierCode !== supplierCode)) return proxy?.$modal.msgWarning(translateMessage('srm.supplierDeliveryOrder.selectPurchaseOrdersFromTheSameSupplier'));
  form.value.supplierCode = supplierCode;
  form.value.supplierName = purchaseSelection.value[0].supplierName;
  purchaseSelection.value.forEach((line) => form.value.details.push({
    poNumber: line.poNumber, itemNumber: line.itemNumber, scheduleNumber: line.scheduleNumber, materialCode: line.materialCode,
    materialDesc: line.materialDesc, quantity: Number(line.openQuantity || 0), unit: line.orderUnit, batchCode: '', packageMethod: '纸箱'
  }));
  purchaseVisible.value = false;
};
const splitLine = async (row: SupplierDeliveryDetail, index: number) => {
  const result = await ElMessageBox.prompt(translateMessage('srm.auto.enterTheNumberOf_15b261'), translateMessage('srm.supplierDeliveryOrder.splitByCount'), {
    inputValue: '2', inputPattern: /^([2-9]|[1-9]\d)$/, inputErrorMessage: translateMessage('srm.auto.pleaseEnterAnInteger_2e01d3')
  }).catch(() => undefined);
  if (!result) return;
  const count = Number(result.value);
  const totalQty = Number(row.quantity);
  const baseQty = Math.floor((totalQty / count) * 1000) / 1000;
  const parts = Array.from({ length: count }, (_, partIndex) => ({
    ...row, id: undefined, labelCode: undefined,
    quantity: partIndex === count - 1 ? Number((totalQty - baseQty * (count - 1)).toFixed(3)) : baseQty
  }));
  form.value.details.splice(index, 1, ...parts);
};
const validateDetails = () => {
  if (!form.value.details.length) return '请添加包装标签明细';
  if (form.value.details.some((line) => !line.batchCode || !(Number(line.quantity) > 0))) return '每个包装必须填写大于0的数量和供应商批次';
  return '';
};
const saveOrder = async () => {
  const valid = await formRef.value?.validate().catch(() => false); if (!valid) return;
  const message = validateDetails(); if (message) return proxy?.$modal.msgWarning(message);
  saving.value = true;
  try {
    form.value.details.forEach((line, index) => { line.packageNo = index + 1; line.packageCount = form.value.details.length; });
    if (form.value.id) await updateSupplierDeliveryOrder(form.value); else await addSupplierDeliveryOrder(form.value);
    proxy?.$modal.msgSuccess(translateMessage('srm.supplierDeliveryOrder.deliverySaved')); editorVisible.value = false; await loadList();
  } finally { saving.value = false; }
};
const printOrderLabels = async (row: SupplierDeliveryOrder) => { printTarget.value = await fetchFullOrder(row); labelSelection.value = []; labelVisible.value = true; };
const confirmLabelPrint = async () => {
  const ids = labelSelection.value.map((line) => line.id!).filter(Boolean);
  await labelPrintRef.value?.printLabels(ids);
  await recordSupplierLabelPrint(ids);
  proxy?.$modal.msgSuccess(translateMessage(labelSelection.value.some((line) => Number(line.printCount || 0) > 0) ? 'common.message.reprintRecorded' : 'common.message.labelPrintRecorded'));
  const target = printTarget.value;
  if (target?.id) printTarget.value = await fetchFullOrder(target);
};
const printReceipt = async (row: SupplierDeliveryOrder) => receiptPrintRef.value?.printReceipt(await fetchFullOrder(row));
const printDeliveryNote = async (row: SupplierDeliveryOrder) => deliveryNotePrintRef.value?.printDeliveryNote(await fetchFullOrder(row));
const submitOrder = async (row: SupplierDeliveryOrder) => { await proxy?.$modal.confirm(translateMessage('common.message.confirmShipDeliveryOrder', { no: row.deliveryOrderNo })); await submitSupplierDeliveryOrder(row.id!); proxy?.$modal.msgSuccess(translateMessage('srm.supplierDeliveryOrder.dispatchConfirmed')); loadList(); };
const removeOrder = async (row: SupplierDeliveryOrder) => { await proxy?.$modal.confirm(translateMessage('common.message.confirmDeleteDraftDelivery', { no: row.deliveryOrderNo })); await deleteSupplierDeliveryOrder(row.id!); proxy?.$modal.msgSuccess(translateMessage('common.message.deleted')); loadList(); };
onMounted(loadList);
</script>

<style scoped>
.detail-toolbar { display:flex; align-items:center; justify-content:space-between; margin:10px 0; }
</style>
