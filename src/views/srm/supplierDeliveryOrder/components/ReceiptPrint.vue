<template>
  <div :id="printId" class="print-host">
    <article v-if="printOrder" class="receipt-sheet">
      <div class="title-row">
        <div>
          <h1>{{ $t('srm.auto.purchaseInboundOrder_19c5dd') }}</h1>
          <p>{{ $t('srm.auto.inboundOrderNumber_b3a242') }}{{ printOrder.receiptNo || '-' }}</p>
          <p>{{ $t('srm.auto.deliveryNoteNumber_7544a9') }}{{ printOrder.deliveryOrderNo }}</p>
        </div>
        <img :src="qrCode" class="receipt-qr" :alt="$t('srm.auto.qrCodeForInbound_89e879')" />
      </div>
      <div class="summary">
        <span>{{ $t('srm.auto.supplier_c8536b') }}{{ printOrder.supplierCode }} {{ printOrder.supplierName }}</span>
        <span>{{ $t('srm.auto.shipmentDate_058020') }}{{ printOrder.shippingDate || '-' }}</span>
        <span>{{ $t('srm.auto.inboundTime_2b1e87') }}{{ printOrder.receivedTime || printTime }}</span>
        <span>{{ $t('srm.auto.shippingNumber_7d0235') }}{{ printOrder.trackingNo || '-' }}</span>
      </div>
      <table>
        <thead><tr><th>{{ $t('common.fields.sequenceNumber') }}</th><th>{{ $t('srm.auto.purchaseOrderLine_f7d189') }}</th><th>{{ $t('common.fields.material') }}</th><th>{{ $t('common.entity.batch') }}</th><th>{{ $t('common.fields.deliveryQuantity') }}</th><th>{{ $t('srm.auto.actualQuantityReceived_db9e3f') }}</th><th>{{ $t('common.fields.location') }}</th><th>{{ $t('common.label.status') }}</th></tr></thead>
        <tbody>
          <tr v-for="(line, index) in printOrder.details" :key="line.id">
            <td>{{ index + 1 }}</td><td>{{ line.poNumber }}/{{ line.itemNumber }}</td>
            <td>{{ line.materialCode }}<br />{{ line.materialDesc }}</td><td>{{ line.batchCode }}</td>
            <td>{{ line.quantity }} {{ line.unit }}</td><td>{{ line.receivedQuantity || 0 }} {{ line.unit }}</td>
            <td>{{ line.locationCode || '-' }}</td><td>{{ line.status === 2 ? $t('srm.auto.inbound_bc7282') : $t('srm.auto.pendingWarehousing_bf7447') }}</td>
          </tr>
        </tbody>
      </table>
      <div class="signatures"><span>{{ $t('srm.auto.consignor_b9bba6') }}</span><span>{{ $t('srm.auto.consignee_581801') }}</span><span>{{ $t('srm.auto.reviewedBy_bee066') }}</span><span>{{ $t('srm.auto.date_b2778a') }}</span></div>
      <p class="hint">{{ $t('srm.auto.scanTheQrCode_b996e7') }}</p>
    </article>
  </div>
</template>

<script setup lang="ts">
import QRCode from 'qrcode';
import printJS from 'print-js';
import type { SupplierDeliveryOrder } from '@/api/srm/supplierDeliveryOrder/types';

const printId = `supplier-receipt-${Math.random().toString(36).slice(2)}`;
const printOrder = ref<SupplierDeliveryOrder>();
const qrCode = ref('');
const printTime = new Date().toLocaleString();

const printReceipt = async (order: SupplierDeliveryOrder) => {
  printOrder.value = order;
  qrCode.value = await QRCode.toDataURL(`SRMDO:${order.deliveryOrderNo}`, { width: 240, margin: 0 });
  await nextTick();
  printJS({
    printable: printId,
    type: 'html', targetStyles: ['*'], scanStyles: false,
    style: `
      @page { size:A4 portrait; margin:12mm; } .print-host{display:block!important;position:static!important}
      .receipt-sheet{font-family:"Microsoft YaHei",sans-serif;color:#000;font-size:10pt}.title-row{display:flex;justify-content:space-between;align-items:flex-start}
      h1{font-size:22pt;margin:0 0 5mm}.title-row p{margin:1mm 0}.receipt-qr{width:30mm;height:30mm}.summary{display:grid;grid-template-columns:1fr 1fr;gap:2mm;border:1px solid #000;padding:3mm;margin:4mm 0}
      table{width:100%;border-collapse:collapse}th,td{border:1px solid #000;padding:2mm;text-align:center;word-break:break-all}th{background:#eee}.signatures{display:grid;grid-template-columns:repeat(4,1fr);margin-top:12mm}.hint{text-align:right;margin-top:8mm;font-size:8pt}
    `
  });
};
defineExpose({ printReceipt });
</script>

<style scoped>.print-host{position:fixed;left:-20000px;top:0}</style>
