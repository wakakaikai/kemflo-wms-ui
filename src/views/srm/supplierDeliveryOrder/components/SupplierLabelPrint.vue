<template>
  <div :id="printId" class="print-host">
    <section v-for="line in printableLines" :key="line.labelCode" class="supplier-label">
      <header>{{ $t('srm.auto.kohlerSupplierMaterialLabel_dcb85f') }}</header>
      <div class="label-body">
        <div class="fields">
          <p><b>{{ $t('srm.auto.materialName_c5b943') }}</b>{{ line.materialDesc || '-' }}</p>
          <p><b>{{ $t('srm.auto.materialPartNumber_ce06b2') }}</b>{{ line.materialCode }}</p>
          <p><b>{{ $t('srm.auto.materialBatchNumber_1577b6') }}</b>{{ line.batchCode }}</p>
          <p><b>{{ $t('srm.auto.productionDate_43784b') }}</b>{{ line.productionDate || '-' }}</p>
          <p><b>{{ $t('common.label.quantity') }}</b>{{ line.quantity }} {{ line.unit || '' }}</p>
          <p><b>{{ $t('srm.auto.purchaseOrderNumber_1c31cd') }}</b>{{ line.poNumber }}</p>
        </div>
        <img class="qr" :src="line.qrCode" :alt="$t('srm.auto.packagingLabelQrCode_dd8b33')" />
      </div>
      <div class="meta-grid">
        <span><b>{{ $t('srm.auto.specifications_42599b') }}</b>{{ line.specification || '-' }}</span>
        <span><b>{{ $t('srm.auto.packagingMethod_f36ba3') }}</b>{{ line.packageMethod || '-' }}</span>
        <span><b>{{ $t('srm.auto.boxNo_7172f8') }}</b>{{ line.packageNo }}/{{ line.packageCount }}</span>
        <span><b>{{ $t('srm.auto.versionNo_ba357d') }}</b>V01</span>
      </div>
      <footer><b>{{ $t('srm.auto.supplierName_5e6f91') }}</b>{{ order?.supplierName || order?.supplierCode }}</footer>
    </section>
  </div>
</template>

<script setup lang="ts">
import QRCode from 'qrcode';
import printJS from 'print-js';
import type { SupplierDeliveryOrder } from '@/api/srm/supplierDeliveryOrder/types';

const props = defineProps<{ order?: SupplierDeliveryOrder }>();
const printId = `supplier-label-${Math.random().toString(36).slice(2)}`;
const printableLines = ref<any[]>([]);

const printLabels = async (ids?: Array<string | number>) => {
  const source = props.order?.details || [];
  const lines = ids?.length ? source.filter((line) => line.id && ids.includes(line.id)) : source;
  printableLines.value = await Promise.all(
    lines.map(async (line) => ({ ...line, qrCode: await QRCode.toDataURL(line.labelCode || '', { width: 220, margin: 0 }) }))
  );
  await nextTick();
  printJS({
    printable: printId,
    type: 'html',
    targetStyles: ['*'],
    scanStyles: false,
    style: `
      @page { size: 97mm 84mm; margin: 0; }
      .print-host { display:block!important; position:static!important; }
      .supplier-label { box-sizing:border-box; width:97mm; height:84mm; padding:4mm; page-break-after:always; font-family:"Microsoft YaHei",sans-serif; color:#000; }
      .supplier-label header { text-align:center; font-size:15pt; font-weight:700; border-bottom:1px solid #000; padding-bottom:2mm; }
      .label-body { display:flex; min-height:47mm; padding-top:2mm; }
      .fields { flex:1; min-width:0; }
      .fields p { margin:0 0 2mm; font-size:10.5pt; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .qr { width:29mm; height:29mm; margin:3mm 0 0 2mm; }
      .meta-grid { display:grid; grid-template-columns:1fr 1fr; gap:1.2mm 3mm; font-size:9pt; border-top:1px solid #000; padding-top:1.5mm; }
      .supplier-label footer { margin-top:2mm; font-size:9.5pt; white-space:nowrap; overflow:hidden; }
    `
  });
};

defineExpose({ printLabels });
</script>

<style scoped>
.print-host {
  position: fixed;
  left: -20000px;
  top: 0;
}
</style>
