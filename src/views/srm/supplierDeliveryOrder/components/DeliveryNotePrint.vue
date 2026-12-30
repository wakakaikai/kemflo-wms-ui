<template>
  <div :id="printId" class="print-host">
    <article v-if="printOrder" class="delivery-sheet">
      <div class="title-row">
        <div><h1>{{ $t('srm.auto.supplierDeliveryNote_3e88a2') }}</h1><p>{{ $t('srm.auto.deliveryNoteNumber_7544a9') }}{{ printOrder.deliveryOrderNo }}</p><p>{{ $t('srm.auto.estimatedArrivalDate_f260be') }}{{ printOrder.plannedArrivalDate || '-' }}</p></div>
        <img :src="qrCode" class="document-qr" :alt="$t('srm.auto.deliveryNoteQrCode_212d59')" />
      </div>
      <div class="summary">
        <span>{{ $t('srm.auto.supplier_c8536b') }}{{ printOrder.supplierCode }} {{ printOrder.supplierName }}</span><span>{{ $t('srm.auto.shipmentDate_058020') }}{{ printOrder.shippingDate || '-' }}</span>
        <span>{{ $t('srm.auto.contactPerson_76c1db') }}{{ printOrder.contactPerson || '-' }} {{ printOrder.contactPhone || '' }}</span><span>{{ $t('srm.auto.freight_03a8e7') }}{{ printOrder.carrier || '-' }} / {{ printOrder.trackingNo || '-' }}</span>
        <span>{{ $t('srm.auto.licensePlateNumber_2212d4') }}{{ printOrder.vehicleNo || '-' }}</span><span>{{ $t('srm.auto.totalNumberOfPackages_a80a9a') }}{{ printOrder.totalPackages || printOrder.details.length }}</span>
      </div>
      <table>
        <thead><tr><th>{{ $t('srm.auto.labelRow_ce0551') }}</th><th>{{ $t('common.entity.purchaseOrder') }}</th><th>{{ $t('srm.auto.itemPlannedLine_f18de4') }}</th><th>{{ $t('common.fields.material') }}</th><th>{{ $t('common.fields.supplierBatch') }}</th><th>{{ $t('common.fields.quantity') }}</th><th>{{ $t('srm.common.cartonNumber') }}</th></tr></thead>
        <tbody><tr v-for="line in printOrder.details" :key="line.labelCode"><td>{{ line.lineNo }}</td><td>{{ line.poNumber }}</td><td>{{ line.itemNumber }}/{{ line.scheduleNumber || '-' }}</td><td>{{ line.materialCode }}<br />{{ line.materialDesc }}</td><td>{{ line.batchCode }}</td><td>{{ line.quantity }} {{ line.unit }}</td><td>{{ line.packageNo }}/{{ line.packageCount }}</td></tr></tbody>
      </table>
      <div class="signatures"><span>{{ $t('srm.auto.consignor_b9bba6') }}</span><span>{{ $t('srm.auto.carrier_7cbe54') }}</span><span>{{ $t('srm.auto.supplierSSeal_44b619') }}</span><span>{{ $t('srm.auto.date_b2778a') }}</span></div>
      <p class="hint">{{ $t('srm.auto.receivingModeUponArrival_96e9f1') }}</p>
    </article>
  </div>
</template>

<script setup lang="ts">
import QRCode from 'qrcode';
import printJS from 'print-js';
import type { SupplierDeliveryOrder } from '@/api/srm/supplierDeliveryOrder/types';
const printId = `supplier-delivery-note-${Math.random().toString(36).slice(2)}`;
const printOrder = ref<SupplierDeliveryOrder>(); const qrCode = ref('');
const printDeliveryNote = async (order: SupplierDeliveryOrder) => {
  printOrder.value = order; qrCode.value = await QRCode.toDataURL(`SRMDO:${order.deliveryOrderNo}`, { width: 240, margin: 0 }); await nextTick();
  printJS({ printable: printId, type: 'html', targetStyles: ['*'], scanStyles: false, style: `
    @page{size:A4 portrait;margin:12mm}.print-host{display:block!important;position:static!important}.delivery-sheet{font-family:"Microsoft YaHei",sans-serif;color:#000;font-size:10pt}.title-row{display:flex;justify-content:space-between}.title-row h1{font-size:22pt;margin:0 0 5mm}.title-row p{margin:1mm 0}.document-qr{width:30mm;height:30mm}.summary{display:grid;grid-template-columns:1fr 1fr;gap:2mm;border:1px solid #000;padding:3mm;margin:4mm 0}table{width:100%;border-collapse:collapse}th,td{border:1px solid #000;padding:2mm;text-align:center;word-break:break-all}th{background:#eee}.signatures{display:grid;grid-template-columns:repeat(4,1fr);margin-top:12mm}.hint{text-align:right;margin-top:8mm;font-size:8pt}` });
};
defineExpose({ printDeliveryNote });
</script>
<style scoped>.print-host{position:fixed;left:-20000px;top:0}</style>
