<template>
  <el-dialog :title="$t('wms.auto.rePrintSettings_8a2fa7')" v-model="visible" width="600px" append-to-body @close="handleClose">
    <el-alert :title="$t('wms.auto.pleaseSelectAPrint_386095')" type="info" show-icon />
    <div style="margin-top: 15px">
      <el-form>
        <el-form-item :label="$t('wms.auto.printTemplate_698652')">
          <el-select v-model="currentTemplate" :placeholder="$t('wms.auto.pleaseSelectAPrint_a2e23a')" style="width: 100%" @change="handleTemplateChange">
            <el-option v-for="template in printTemplates" :key="template.value" :label="template.label" :value="template.value" />
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('wms.auto.printRecord_3959d3')">
          <div> {{ $t('wms.auto.numberOfSelectedRecords_223474') }} <strong>{{ selectedRecords.length }}</strong> {{ $t('common.label.records') }}
          </div>
        </el-form-item>
      </el-form>
    </div>

    <!-- 打印预览区域 -->
    <div class="print-preview-container" v-if="selectedRecords.length > 0">
      <div class="preview-content-wrapper">
        <div class="preview-content">
          <!-- 生产入库单模板预览 -->
          <div v-if="currentTemplate === 'receiptOrderTemplate'" :class="['production-receipt', getPaperSizeClass(currentTemplate)]" ref="printPreviewContent">
            <div class="receipt-header">
              <div class="company-name-container">
                <span class="company-name">{{ $t('wms.common.semiFinishedAndFinishedGoodsReceipt') }}</span>
              </div>
            </div>
            <hr class="top-hr" />
            <div class="receipt-body">
              <div class="content-section">
                <div class="info-row full-row">
                  <label>{{ $t('common.fields.workOrderNumberField') }}</label>
                  <span class="work-order-content">
                    <span>{{ workOrderInfo.workOrderNo }}</span>
                    <span class="version-text">V{{ workOrderInfo.version }}</span>
                  </span>
                </div>
                <div class="info-row full-row">
                  <label>{{ $t('common.label.productNumber') }}</label>
                  <span>{{ workOrderInfo.material }}</span>
                </div>
                <div class="info-row product-description">
                  <label>{{ $t('common.fields.productDescription') }}</label>
                  <span>{{ workOrderInfo.materialDesc }}</span>
                </div>
                <div class="info-with-qr">
                  <div class="info-column">
                    <div class="info-row">
                      <label>{{ $t('common.fields.inboundQuantity') }}</label>
                      <span>{{ formattedQty(workOrderInfo.qty) }} {{ workOrderInfo.unit }}</span>
                      <span>{{ workOrderInfo.remark }}</span>
                    </div>
                    <div class="info-row">
                      <label>{{ $t('common.fields.productionDate') }}</label>
                      <span>{{ workOrderInfo.productDate }}</span>
                    </div>
                    <div class="info-row">
                      <label>{{ $t('wms.common.productionLine') }}</label>
                      <span>{{ workOrderInfo.productLine }}</span>
                    </div>
                    <div class="info-row">
                      <label>{{ $t('wms.auto.operator_239c9a') }}</label>
                      <span>{{ workOrderInfo.operator }}</span>
                    </div>
                    <div class="info-row">
                      <label>{{ $t('wms.auto.inspector_a19589') }}</label>
                      <span>{{ workOrderInfo.inspector }}</span>
                    </div>
                  </div>
                  <div class="qr-section">
                    <div class="qr-info">
                      <p>{{ workOrderInfo.sn }}</p>
                    </div>
                    <canvas ref="previewQrCodeCanvas9784"></canvas>
                  </div>
                </div>
              </div>
            </div>
            <hr class="bottom-hr" />
          </div>

          <!-- 生产入库单模板97*84-2 -->
          <div v-if="currentTemplate === 'receiptOrderTemplate2'" :class="['size9784-2']" ref="printPreviewContent">
            <div class="receipt-header">
              <div class="company-name-container">
                <span class="company-name">{{ $t('wms.common.semiFinishedAndFinishedGoodsReceipt') }}</span>
                <span>{{ $t('wms.auto.no_dae828') }}{{ workOrderInfo.sequence }}{{ $t('wms.auto.sheetsTotal_b091dd') }}{{ workOrderInfo.printTotal }}{{ $t('common.label.sheets') }}</span>
              </div>
            </div>
            <hr class="top-hr" />
            <div class="receipt-body">
              <div class="content-section">
                <div class="info-row">
                  <label>{{ $t('common.fields.workOrderNumberField') }}</label>
                  <span class="work-order-content">
                    <span class="work-order-main">
                      <span class="work-order-no">{{ workOrderInfo.workOrderNo }}</span>
                      <span class="sfc-content">{{ workOrderInfo.sn }}</span>
                    </span>
                    <span class="version-text">V{{ workOrderInfo.version }}</span>
                  </span>
                </div>
                <div class="info-with-qr">
                  <div class="info-column">
                    <div class="info-row">
                      <label>{{ $t('common.label.customerOrder') }}</label>
                      <span class="work-order-content">
                        <span>{{ workOrderInfo.salesOrderNo }}</span>
                      </span>
                    </div>
                    <div class="info-row">
                      <label>{{ $t('wms.auto.deliveryDate_bdccff') }}</label>
                      <span class="work-order-content">
                        <span>{{ parseTime(workOrderInfo.soDeliveryDate, '{y}-{m}-{d}') }}</span>
                      </span>
                    </div>
                    <div class="info-row">
                      <label>{{ $t('common.label.orderQuantity') }}</label>
                      <span class="work-order-content">
                        <span>{{ Number(workOrderInfo.plannedQty) }}&nbsp;{{ workOrderInfo.unit }}</span>
                      </span>
                    </div>
                    <div class="info-row">
                      <label>{{ $t('common.label.productNumber') }}</label>
                      <span>{{ workOrderInfo.material }}</span>
                    </div>
                  </div>
                  <div class="info-column">
                    <div class="qr-section horizontal-qr">
                      <canvas ref="previewQrCodeCanvas97842" v-if="workOrderInfo.sn" />
                      <div v-else style="width: 80px"></div>
                      <div class="qr-info border-qty">
                        <div style="display: flex; flex-direction: column; justify-content: center; height: 100%">
                          <p style="margin: 0; padding: 0">{{ $t('wms.auto.numberOfCards_8d5a89') }}</p>
                          <p style="margin: 20px 0 0 0; padding: 0">{{ Number(workOrderInfo.qty) }} {{ workOrderInfo.unit }}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="info-row product-description">
                  <label>{{ $t('common.fields.productDescription') }}</label>
                  <span>{{ workOrderInfo.materialDesc }}</span>
                </div>
                <hr class="split-line" />
                <div class="info-with-qr">
                  <div class="info-column">
                    <div class="info-row">
                      <label>{{ $t('wms.auto.currentProcess_ad3641') }}</label>
                      <span class="span-content-hidden">{{ workOrderInfo.curProcess }}</span>
                    </div>
                    <div class="info-row">
                      <label>{{ $t('wms.common.productionLine') }}</label>
                      <span>{{ workOrderInfo.productLine }}</span>
                    </div>
                    <div class="info-row">
                      <label>{{ $t('common.label.plannedStart') }}</label>
                      <span>{{ parseTime(workOrderInfo.plannedStartDate) }}</span>
                    </div>
                    <div class="info-row">
                      <label>{{ $t('common.label.plannedFinish') }}</label>
                      <span>{{ parseTime(workOrderInfo.plannedEndDate) }}</span>
                    </div>
                  </div>
                  <div class="info-column">
                    <div class="info-row">
                      <label>{{ $t('common.fields.standardCapacity') }}</label>
                      <span class="standard-capacity-main">
                        <span class="standard-capacity">{{ workOrderInfo.standardPersonCapacity ? Number(workOrderInfo.standardPersonCapacity) : '' }}PCS/H</span>
                        <span class="standard-person">{{ workOrderInfo.standardPersonNumber ? Number(workOrderInfo.standardPersonNumber) : '' }}{{ $t('wms.common.people') }}</span>
                      </span>
                    </div>
                    <div class="info-row">
                      <label>{{ $t('common.label.actualCapacity') }}</label>
                      <span>{{ workOrderInfo.actualCapacity }}</span>
                    </div>
                    <div class="info-row">
                      <label>{{ $t('common.label.actualStart') }}</label>
                      <span>{{ workOrderInfo.actualStartTime }}</span>
                    </div>
                    <div class="info-row">
                      <label>{{ $t('common.label.actualFinish') }}</label>
                      <span>{{ workOrderInfo.actualEndTime }}</span>
                    </div>
                  </div>
                </div>
                <hr class="split-line" />
                <div class="info-with-qr">
                  <div class="info-column">
                    <div class="info-row">
                      <label>{{ $t('wms.auto.previousProcess_3d7941') }}</label>
                      <span>{{ formatPreviousOrderNo(workOrderInfo.previousOrderNo) }} {{ workOrderInfo.previousWorkCenter }}</span>
                    </div>
                    <div class="info-row">
                      <label>{{ $t('common.label.nextProcess') }}</label>
                      <span>{{ formatPreviousOrderNo(workOrderInfo.nextOrderNo) }} {{ workOrderInfo.nextWorkCenter }}</span>
                    </div>
                  </div>
                  <div class="info-column">
                    <div class="info-row">
                      <label>{{ $t('common.fields.completionTime') }}</label>
                      <span>{{ workOrderInfo.previousEndDate }}</span>
                    </div>
                    <div class="info-row">
                      <label>{{ $t('common.label.plannedStart') }}</label>
                      <span>{{ parseTime(workOrderInfo.nextPlannedStartDate) }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <hr class="bottom-hr" />
            <div class="receipt-bottom">
              <div class="bottom-info-row">
                <div class="bottom-item operator-item">
                  <span class="bottom-label">{{ $t('wms.common.operatorLabel') }}</span>
                  <span class="bottom-value">{{ workOrderInfo.operator }}</span>
                </div>
                <div class="bottom-item inspector-item">
                  <span class="bottom-label">{{ $t('wms.common.inspector') }}</span>
                  <span class="bottom-value">{{ workOrderInfo.inspector }}</span>
                </div>
                <div class="bottom-item date-item">
                  <span class="bottom-label">{{ $t('wms.common.reportDate') }}</span>
                  <span class="bottom-value">{{ workOrderInfo.makeDate }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 生产入库单模板97*84-3 -->
          <div v-if="currentTemplate === 'receiptOrderTemplate3'" :class="['size9784-3']" ref="printPreviewContent">
            <div class="receipt-header">
              <div class="company-name-container">
                <span class="company-name">{{ $t('wms.common.semiFinishedAndFinishedGoodsReceipt') }}</span>
              </div>
            </div>
            <hr class="top-hr" />
            <div class="receipt-body">
              <div class="content-section">
                <div class="info-row full-row">
                  <label>{{ $t('common.fields.workOrderNumberField') }}</label>
                  <span class="work-order-content">
                    <span>{{ workOrderInfo.workOrderNo }}</span>
                    <span class="version-text">V{{ workOrderInfo.version }}</span>
                  </span>
                </div>
                <div class="info-row-container">
                  <div class="info-column">
                    <div class="info-row">
                      <label>{{ $t('common.label.customerOrder') }}</label>
                      <span>{{ workOrderInfo.salesOrderNo }}</span>
                    </div>
                    <div class="info-row">
                      <label>{{ $t('wms.auto.deliveryDate_bdccff') }}</label>
                      <span>{{ parseTime(workOrderInfo.soDeliveryDate, '{y}-{m}-{d}') }}</span>
                    </div>
                    <div class="info-row">
                      <label>{{ $t('common.label.productNumber') }}</label>
                      <span>{{ workOrderInfo.material }}</span>
                    </div>
                  </div>
                  <div class="info-column">
                    <div class="info-row">
                      <div class="seal-stamp-container">
                        <div class="seal-stamp seal-intensive" v-if="workOrderInfo.intensiveProductionFlag">{{ $t('wms.auto.set_2e5f0b') }}</div>
                        <div class="seal-stamp seal-mantissa" v-if="workOrderInfo.mantissaOrderFlag">{{ $t('wms.auto.end_06303b') }}</div>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="info-row product-description">
                  <label>{{ $t('common.fields.productDescription') }}</label>
                  <span>{{ workOrderInfo.materialDesc }}</span>
                </div>
                <div class="info-row-container">
                  <div class="info-column">
                    <div class="info-row">
                      <label>{{ $t('common.label.orderQuantity') }}</label>
                      <span>{{ Number(workOrderInfo.plannedQty) }}&nbsp;{{ workOrderInfo.unit }}</span>
                    </div>
                    <div class="info-row">
                      <label>{{ $t('common.fields.inboundQuantity') }}</label>
                      <span>{{ workOrderInfo.qty }} {{ inboundUnitDisplay }}</span>
                      <span>{{ workOrderInfo.remark }}</span>
                    </div>
                    <div class="info-row">
                      <label>{{ $t('common.fields.productionDate') }}</label>
                      <span>{{ workOrderInfo.productDate }}</span>
                    </div>
                    <div class="info-row">
                      <label>{{ $t('wms.common.productionLine') }}</label>
                      <span>{{ workOrderInfo.productLine }}</span>
                    </div>
                    <div class="info-row">
                      <label>{{ $t('wms.auto.batchNumber_32b122') }}</label>
                      <span></span>
                    </div>
                  </div>
                  <div class="qr-section">
                    <div class="qr-info">
                      <span>{{ workOrderInfo.sfcContent }}</span>
                    </div>
                    <canvas ref="previewQrCodeCanvas97843" v-if="workOrderInfo.sfcContent"></canvas>
                    <div v-else style="width: 80px"></div>
                  </div>
                </div>
                <hr class="split-line" />
                <div class="info-row-container">
                  <div class="info-column">
                    <div class="info-row">
                      <label style="font-size: 12px">{{ $t('common.label.nextProcess') }}</label>
                      <span style="font-size: 12px">{{ formatPreviousOrderNo(workOrderInfo.nextOrderNo) }} {{ workOrderInfo.nextWorkCenter }}</span>
                    </div>
                  </div>
                  <div class="info-column">
                    <div class="info-row">
                      <label style="font-size: 12px">{{ $t('common.label.plannedStart') }}</label>
                      <span style="font-size: 12px">{{ parseTime(workOrderInfo.nextPlannedStartDate) }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <hr class="bottom-hr" />
            <div class="receipt-bottom">
              <div class="bottom-info-row">
                <div class="bottom-item operator-item">
                  <span class="bottom-label">{{ $t('wms.common.operatorLabel') }}</span>
                  <span class="bottom-value">{{ workOrderInfo.operator }}</span>
                </div>
                <div class="bottom-item inspector-item">
                  <span class="bottom-label">{{ $t('wms.common.inspector') }}</span>
                  <span class="bottom-value">{{ workOrderInfo.inspector }}</span>
                </div>
                <div class="bottom-item date-item">
                  <span class="bottom-label">{{ $t('wms.common.reportDate') }}</span>
                  <span class="bottom-value">{{ workOrderInfo.makeDate }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 工业二维码模板预览 (80×60mm) -->
          <div v-else-if="currentTemplate === 'qr8060'" class="qr-template qr8060 size8060" ref="printPreviewContent">
            <div class="qr-container">
              <canvas ref="previewQrCodeCanvas8060"></canvas>
              <div class="qr-info">
                <p>{{ workOrderInfo.workOrderNo }}</p>
                <p>{{ workOrderInfo.sn }}</p>
                <p>{{ workOrderInfo.qty }} {{ workOrderInfo.unit }}</p>
              </div>
            </div>
          </div>

          <!-- 工业二维码模板预览 (50×60mm) -->
          <div v-else-if="currentTemplate === 'qr5060'" class="qr-template qr5060 size5060" ref="printPreviewContent">
            <div class="qr-container">
              <canvas ref="previewQrCodeCanvas5060"></canvas>
              <div class="qr-info">
                <p>{{ workOrderInfo.workOrderNo }}</p>
                <p>{{ workOrderInfo.sn }}</p>
                <p>{{ workOrderInfo.qty }} {{ workOrderInfo.unit }}</p>
              </div>
            </div>
          </div>

          <!-- 工业二维码模板预览 (30×40mm) -->
          <div v-else-if="currentTemplate === 'qr3040'" class="qr-template qr3040 size3040" ref="printPreviewContent">
            <div class="qr-container">
              <canvas ref="previewQrCodeCanvas3040"></canvas>
              <div class="qr-info">
                <p>{{ workOrderInfo.workOrderNo }}</p>
                <p>{{ workOrderInfo.sn }}</p>
                <p>{{ workOrderInfo.qty }} {{ workOrderInfo.unit }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="visible = false">{{ $t('common.action.cancel') }}</el-button>
        <el-button :loading="printLoading" type="primary" @click="handleBatchPrint">{{ $t('wms.common.confirmPrint') }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { translateMessage } from '@/utils/i18n';
import { computed, ref, watch, nextTick, onMounted } from 'vue';
import QRCode from 'qrcode';
import { parseTime } from '@/utils/ruoyi';
import { getUserProfile } from '@/api/system/user';
import type { WorkOrderSnVO } from '@/api/wms/workOrderSn/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const props = defineProps<{
  modelValue: boolean;
  selectedRecords: WorkOrderSnVO[];
}>();

const emit = defineEmits(['update:modelValue', 'print-success']);

const visible = ref(false);
const printLoading = ref(false);
const PRINT_RECEIVED_MESSAGE = 'WMS_PRINT_RECEIVED';
let printWaitCleanup: (() => void) | null = null;
const currentTemplate = ref('receiptOrderTemplate3');
const operator = ref('');

const previewQrCodeCanvas = ref<HTMLCanvasElement | null>(null);
const previewQrCodeCanvas9784 = ref<HTMLCanvasElement | null>(null);
const previewQrCodeCanvas97842 = ref<HTMLCanvasElement | null>(null);
const previewQrCodeCanvas97843 = ref<HTMLCanvasElement | null>(null);
const previewQrCodeCanvas8060 = ref<HTMLCanvasElement | null>(null);
const previewQrCodeCanvas5060 = ref<HTMLCanvasElement | null>(null);
const previewQrCodeCanvas3040 = ref<HTMLCanvasElement | null>(null);
const printPreviewContent = ref<HTMLElement | null>(null);

const workOrderInfo = ref<Record<string, any>>({
  companyName: '溢泰（南京）环保科技有限公司',
  workOrderNo: '',
  salesOrderNo: '',
  soDeliveryDate: '',
  curProcess: '',
  plannedStartDate: '',
  plannedEndDate: '',
  previousOrderNo: '',
  previousWorkCenter: '',
  nextOrderNo: '',
  nextWorkCenter: '',
  nextPlannedStartDate: '',
  standardPersonCapacity: '',
  standardPersonNumber: '',
  actualCapacity: '',
  actualStartTime: '',
  actualEndTime: '',
  previousEndDate: '',
  sfcContent: '',
  sn: '',
  material: '',
  materialDesc: '',
  qty: null,
  plannedQty: null,
  unit: 'PCS',
  inboundUnit: 'PCS',
  productDate: '',
  makeDate: '',
  productLine: '',
  operator: '',
  inspector: '',
  version: 1,
  remark: '',
  printPageNum: 1,
  printTotal: 1,
  sequence: undefined as number | undefined,
  intensiveProductionFlag: false,
  mantissaOrderFlag: false
});

/** 入库数量单位取标签单位，工单数量仍用工单单位 */
const inboundUnitDisplay = computed(() => workOrderInfo.value.inboundUnit || workOrderInfo.value.unit || '');

const printTemplates = ref([
  // { value: 'receiptOrderTemplate', label: '生产入库单模板1(97×84mm)' },
  // { value: 'receiptOrderTemplate2', label: '生产入库单模板2(97×84mm)' },
  { value: 'receiptOrderTemplate3', label: translateMessage('wms.auto.productionInboundOrderTemplate_68612b') }
]);

watch(
  () => props.modelValue,
  (val) => {
    visible.value = val;
    if (val && props.selectedRecords.length > 0) {
      initPreviewData();
    }
  }
);

watch(visible, (val) => {
  emit('update:modelValue', val);
});

watch(
  () => props.selectedRecords,
  () => {
    if (props.selectedRecords.length > 0) {
      nextTick(() => {
        generatePreviewQRCode();
      });
    }
  },
  { deep: true }
);

/** 用工单资料铺底，标签料号、入库单位和条码以已下达记录为准。 */
const applyPrintRecord = (record: WorkOrderSnVO & Record<string, any>) => {
  const workOrder = record.wmsWorkOrderVo || {};
  workOrderInfo.value = {
    ...workOrderInfo.value,
    ...workOrder,
    ...record,
    unit: workOrder.unit || record.unit || 'PCS',
    inboundUnit: record.unit || workOrder.unit || '',
    sfcContent: record.sn || '',
    material: record.materialCode || record.item || '',
    materialDesc: record.materialName || record.itemDesc || '',
    productDate: record.productDate ? proxy?.parseTime(record.productDate, '{y}-{m}-{d}') : '',
    makeDate: parseTime(new Date(), '{y}-{m}-{d}'),
    operator: operator.value,
    intensiveProductionFlag: !!workOrder.intensiveProductionFlag,
    mantissaOrderFlag: !!workOrder.mantissaOrderFlag,
    sequence: record.sequence,
    printTotal: record.printTotal
  };
};

const initPreviewData = () => {
  applyPrintRecord(props.selectedRecords[0]);
  nextTick(() => {
    void generatePreviewQRCode();
  });
};

const handleTemplateChange = () => {
  nextTick(() => {
    generatePreviewQRCode();
  });
};

const getPaperSizeClass = (template: string) => {
  switch (template) {
    case 'qr5060':
      return 'size5060';
    case 'qr3040':
      return 'size3040';
    case 'qr8060':
      return 'size8060';
    case 'receiptOrderTemplate':
      return 'size9784';
    case 'receiptOrderTemplate2':
      return 'size9784-2';
    case 'receiptOrderTemplate3':
      return 'size9784-3';
    default:
      return 'size9784';
  }
};

const generatePreviewQRCode = async () => {
  if (props.selectedRecords.length === 0) return;

  const content = workOrderInfo.value.sfcContent || workOrderInfo.value.sn;
  if (!content) return;

  let qrCanvasRef = null;
  let qrSize = 100;

  switch (currentTemplate.value) {
    case 'qr8060':
      qrCanvasRef = previewQrCodeCanvas8060.value;
      qrSize = 180;
      break;
    case 'qr5060':
      qrCanvasRef = previewQrCodeCanvas5060.value;
      qrSize = 150;
      break;
    case 'qr3040':
      qrCanvasRef = previewQrCodeCanvas3040.value;
      qrSize = 120;
      break;
    case 'receiptOrderTemplate':
      qrCanvasRef = previewQrCodeCanvas9784.value;
      qrSize = 100;
      break;
    case 'receiptOrderTemplate2':
      qrCanvasRef = previewQrCodeCanvas97842.value;
      qrSize = 80;
      break;
    case 'receiptOrderTemplate3':
      qrCanvasRef = previewQrCodeCanvas97843.value;
      qrSize = 80;
      break;
    default:
      qrCanvasRef = previewQrCodeCanvas.value;
      qrSize = 100;
  }

  if (qrCanvasRef) {
    await QRCode.toCanvas(qrCanvasRef, content, {
      width: qrSize,
      margin: 1,
      color: { dark: '#000000', light: '#ffffff' }
    });
  }
};

const formatPreviousOrderNo = (orderNo) => {
  if (orderNo && orderNo.length >= 3 && orderNo.substring(0, 3) === '000') {
    return orderNo.substring(3);
  }
  return orderNo;
};

const formattedQty = (qty: number | string | null | undefined): string => {
  if (qty === null || qty === undefined || qty === '') {
    return '';
  }
  const num = Number(qty);
  if (isNaN(num)) {
    return '';
  }
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 3
  }).format(num);
};

const resolvePaperSize = () => {
  switch (currentTemplate.value) {
    case 'qr8060':
      return '8060';
    case 'qr5060':
      return '5060';
    case 'qr3040':
      return '3040';
    default:
      return '9784';
  }
};

const startPrintLoading = (text = '正在准备打印，请稍候...') => {
  printLoading.value = true;
  proxy?.$modal.loading(text);
};

const stopPrintLoading = () => {
  printLoading.value = false;
  proxy?.$modal.closeLoading();
  if (printWaitCleanup) {
    printWaitCleanup();
    printWaitCleanup = null;
  }
};

/** 等待打印窗口完成打印接收（afterprint / 关闭窗口）后再结束 loading */
const waitPrintReceived = (printWindow: Window) =>
  new Promise<void>((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.removeEventListener('message', onMessage);
      window.clearInterval(closeTimer);
      window.clearTimeout(fallbackTimer);
      if (printWaitCleanup === finish) {
        printWaitCleanup = null;
      }
      resolve();
    };
    const onMessage = (event: MessageEvent) => {
      if (event.source === printWindow && event.data?.type === PRINT_RECEIVED_MESSAGE) {
        finish();
      }
    };
    window.addEventListener('message', onMessage);
    const closeTimer = window.setInterval(() => {
      if (printWindow.closed) {
        finish();
      }
    }, 300);
    const fallbackTimer = window.setTimeout(finish, 120000);
    printWaitCleanup = finish;
  });

const buildPrintWindowScript = () => `
  window.onload = function () {
    var notified = false;
    function notifyParent() {
      if (notified) return;
      notified = true;
      try {
        if (window.opener) {
          window.opener.postMessage({ type: '${PRINT_RECEIVED_MESSAGE}' }, '*');
        }
      } catch (e) {}
    }
    window.onafterprint = function () {
      notifyParent();
      setTimeout(function () { window.close(); }, 100);
    };
    window.addEventListener('beforeunload', notifyParent);
    window.focus();
    window.print();
  };
`;

/** 复制当前标签 DOM，并把 Canvas 二维码转换为可在打印窗口显示的图片。 */
const serializePrintContent = () => {
  if (!printPreviewContent.value) return '';
  const source = printPreviewContent.value;
  const clone = source.cloneNode(true) as HTMLElement;
  const sourceCanvases = source.querySelectorAll('canvas');
  const clonedCanvases = clone.querySelectorAll('canvas');

  sourceCanvases.forEach((canvas, index) => {
    const clonedCanvas = clonedCanvases[index];
    if (!clonedCanvas) return;
    const image = document.createElement('img');
    Array.from(clonedCanvas.attributes).forEach((attribute) => image.setAttribute(attribute.name, attribute.value));
    const rect = canvas.getBoundingClientRect();
    image.src = canvas.toDataURL('image/png');
    image.alt = '';
    image.width = canvas.width;
    image.height = canvas.height;
    image.style.width = `${rect.width || canvas.width}px`;
    image.style.height = `${rect.height || canvas.height}px`;
    image.style.objectFit = 'contain';
    clonedCanvas.replaceWith(image);
  });

  return clone.outerHTML;
};

/** 复用当前页面已经加载的样式，保留 scoped 样式生成的属性选择器。 */
const collectPrintStyleResources = () =>
  Array.from(document.head.querySelectorAll<HTMLStyleElement | HTMLLinkElement>('style, link[rel="stylesheet"]'))
    .map((element) => {
      if (element instanceof HTMLLinkElement) {
        const clone = element.cloneNode(true) as HTMLLinkElement;
        clone.href = element.href;
        return clone.outerHTML;
      }
      return element.outerHTML;
    })
    .join('');

const buildPrintPageStyles = () => {
  let pageSize = '';
  let pageWidth = '';
  let pageHeight = '';
  let printableHeight = '';
  switch (resolvePaperSize()) {
    case '9784':
      pageSize = '97mm 84mm';
      pageWidth = '97mm';
      pageHeight = '84mm';
      printableHeight = '83mm';
      break;
    case '8060':
      pageSize = '80mm 60mm';
      pageWidth = '80mm';
      pageHeight = '60mm';
      printableHeight = '59mm';
      break;
    case '5060':
      pageSize = '50mm 60mm';
      pageWidth = '50mm';
      pageHeight = '60mm';
      printableHeight = '59mm';
      break;
    case '3040':
      pageSize = '30mm 40mm';
      pageWidth = '30mm';
      pageHeight = '40mm';
      printableHeight = '39mm';
      break;
  }

  return `
    @page {
      ${pageSize ? `size: ${pageSize};` : ''}
      margin: 0;
    }
    html, body {
      margin: 0;
      padding: 0;
      background: #fff;
    }
    .print-page {
      ${pageWidth ? `width: ${pageWidth};` : ''}
      ${printableHeight ? `height: ${printableHeight};` : pageHeight ? `height: ${pageHeight};` : ''}
      margin: 0;
      padding: 0;
      box-sizing: border-box;
      overflow: hidden;
      break-inside: avoid;
      page-break-inside: avoid;
      break-after: auto;
      page-break-after: auto;
    }
    .print-page > * {
      width: 100% !important;
      height: 100% !important;
      max-width: 100% !important;
      max-height: 100% !important;
      margin-left: 0 !important;
      margin-right: 0 !important;
      box-sizing: border-box !important;
      overflow: hidden !important;
    }
    .print-page + .print-page {
      break-before: page;
      page-break-before: always;
    }
    .print-page,
    .print-page * {
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    .print-page .top-hr,
    .print-page .bottom-hr {
      height: 0 !important;
      border: 0 !important;
      border-top: 2px solid #000 !important;
      background: transparent !important;
      opacity: 1 !important;
    }
    .print-page .split-line {
      height: 0 !important;
      border: 0 !important;
      border-top: 1px solid #000 !important;
      background: transparent !important;
      opacity: 1 !important;
    }
  `;
};

const handleBatchPrint = async () => {
  if (props.selectedRecords.length === 0) {
    proxy?.$modal.msgWarning(translateMessage('wms.common.noRecordsToPrint'));
    return;
  }
  if (!printPreviewContent.value || printLoading.value) return;

  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    proxy?.$modal.msgError(translateMessage('wms.common.printWindowBlockedAllowPopUpsAndRetry'));
    return;
  }
  printWindow.document.write('<!doctype html><html><head><title>正在准备打印</title></head><body>正在准备打印数据，请稍候...</body></html>');
  printWindow.document.close();

  startPrintLoading();
  let printDispatched = false;
  const previewRecord = props.selectedRecords[0];
  try {
    let printContentHTML = '';
    for (const record of props.selectedRecords) {
      applyPrintRecord(record);
      await nextTick();
      await generatePreviewQRCode();
      printContentHTML += `<div class="print-page">${serializePrintContent()}</div>`;
    }

    applyPrintRecord(previewRecord);
    await nextTick();
    await generatePreviewQRCode();

    if (printWindow.closed) {
      throw new Error(translateMessage('wms.auto.printWindowClosed_ff234b'));
    }

    printWindow.document.open();
    printWindow.document.write(`
      <!doctype html>
      <html>
        <head>
          <title>批量打印预览</title>
          ${collectPrintStyleResources()}
          <style>
            ${buildPrintPageStyles()}
          </style>
        </head>
        <body>
          ${printContentHTML}
          <script>
            ${buildPrintWindowScript()}
          <\/script>
        </body>
      </html>
    `);
    printWindow.document.close();
    printDispatched = true;
    proxy?.$modal.closeLoading();
    await waitPrintReceived(printWindow);
    emit('print-success');
    visible.value = false;
  } catch (error) {
    console.error('打印失败:', error);
    proxy?.$modal.msgError(error instanceof Error ? error.message : translateMessage('common.message.printFailedRetry'));
  } finally {
    if (!printDispatched && !printWindow.closed) {
      printWindow.close();
    }
    stopPrintLoading();
  }
};

const handleClose = () => {
  visible.value = false;
};

const getUser = async () => {
  const res = await getUserProfile();
  operator.value = res.data.user.nickName;
};

onMounted(() => {
  workOrderInfo.value.makeDate = parseTime(new Date(), '{y}-{m}-{d}');
  getUser();
});
</script>

<style lang="scss" scoped>
.preview-content {
  flex: 1;
  padding: 16px 30px;
  overflow: auto;
  display: flex;
  justify-content: center;
  align-items: flex-start;
}

.production-receipt {
  width: 100%;
  padding: 5px;
  box-sizing: border-box;
  background-color: #fff;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  justify-content: center;
}

.product-description span {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  overflow: hidden;
  text-overflow: ellipsis;
}

.thermal-size {
  width: 80mm;
  height: 60mm;
  font-size: 10px;
}

.size5060 {
  width: 50mm;
  height: 60mm;
  font-size: 10px;
}

.size3040 {
  width: 30mm;
  height: 40mm;
  font-size: 8px;
}

.size8060 {
  width: 80mm;
  height: 60mm;
  font-size: 10px;
}

.size9784 {
  width: 97mm;
  height: 84mm;
  font-size: 12px;
  overflow: hidden;
  box-sizing: border-box;
}

.size9784 .receipt-header {
  margin: 0 3mm;
}

.size9784 .receipt-body {
  margin: 0 3mm;
}

.size9784 .company-name {
  font-size: 18px;
  font-weight: bold;
}

.size9784 .info-row label {
  font-size: 13px;
  margin-right: 1mm;
}

.size9784 .info-row span {
  font-size: 13px;
  line-height: 1.5;
}

.size9784 .qr-section canvas {
  max-width: 90%;
  max-height: 90%;
}

.size9784 .top-hr,
.size9784 .bottom-hr {
  margin: 6px 3mm 6px 3mm;
  height: 2px;
}

.receipt-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 5px;
}

.company-name-container {
  text-align: center;
  width: 100%;
}

.company-name {
  font-size: 14px;
  font-weight: bold;
  display: block;
}

.receipt-body {
  display: flex;
  flex-direction: row;
}

.content-section {
  flex: 3;
}

.info-row {
  display: flex;
  margin-bottom: 5px;
}

.info-row label {
  width: 18mm;
  font-weight: bold;
  flex-shrink: 0;
  font-size: 12px;
  margin-right: 1mm;
}

.info-row span {
  flex: 1;
  word-break: break-all;
  font-size: 12px;
  line-height: 1.4;
}

.qr-section .qr-info {
  text-align: center;
  margin-bottom: 5px;
  font-size: 12px;
  font-weight: bold;
}

.qr-section .qr-info p {
  margin: 0;
  padding: 0;
  word-break: break-all;
}

.qr-section {
  flex: 1.3;
  padding-left: 5px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
}

.qr-section canvas {
  width: 100%;
  height: auto;
  max-width: 100%;
  max-height: 100%;
}

.top-hr,
.bottom-hr {
  margin: 5px 0;
  border: none;
  height: 2px;
  background-color: #000;
  width: calc(100% - 6mm);
}

.top-hr {
  margin-top: 10px;
}

.bottom-hr {
  margin-bottom: 10px;
}

.info-with-qr,
.info-row-container {
  display: flex;
  flex-direction: row;
}

.info-column {
  flex: 2;
}

.info-row.full-row {
  display: flex;
  align-items: center;
  position: relative;
}

.info-row.full-row label {
  width: auto;
  display: inline-block;
  margin-right: 20px;
  flex-shrink: 0;
}

.info-row.full-row span {
  display: inline-block;
}

.work-order-content {
  flex: 1;
  position: relative;
  font-size: 12px;
}

.version-text {
  position: absolute;
  right: 0;
  font-weight: bold;
  white-space: nowrap;
}

.qr-template.qr8060 {
  width: 80mm;
  height: 60mm;
  padding: 5mm;
  box-sizing: border-box;
  background-color: #fff;
  display: flex;
  justify-content: center;
  align-items: center;
}

.qr-template.qr8060 .qr-container {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.qr-template.qr8060 .qr-container canvas {
  border: 1px solid #eee;
  padding: 2px;
  background: white;
}

.qr-template.qr8060 .qr-info {
  margin-top: 5px;
  text-align: center;
  font-size: 10px;
}

.qr-template.qr8060 .qr-info p {
  margin: 2px 0;
}

.size9784-2 {
  width: 97mm;
  height: 84mm;
  font-size: 13px;
  padding: 10px 5px;
  overflow: hidden;
  box-sizing: border-box;

  .top-hr,
  .bottom-hr {
    margin: 2px 0;
    border: none;
    height: 2px;
    background-color: #000;
    width: 100%;
  }

  .split-line {
    margin: 2px 0;
    border: none;
    height: 1px;
    background-color: #000;
    width: 100%;
  }

  .receipt-header {
    margin: 0 3mm;
  }

  .receipt-body {
    margin: 0 3mm;
  }

  .receipt-bottom {
    margin: 0 3mm;
    line-height: 15px;

    .bottom-info-row {
      display: flex;
      flex-direction: row;
      justify-content: center;
      align-items: center;
      width: 100%;
    }

    .bottom-item {
      display: flex;
      flex-direction: row;
      align-items: center;
    }

    .operator-item {
      flex: 2;
    }

    .inspector-item {
      flex: 2;
    }

    .date-item {
      flex: 2.5;
    }

    .bottom-label {
      font-weight: bold;
      margin-right: 5px;
      white-space: nowrap;
    }

    .bottom-value {
      flex: 1;
      text-align: center;
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 1;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }

  .company-name-container {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
  }

  .company-name {
    font-size: 17px;
    font-weight: bold;
  }

  .info-row {
    line-height: 15px;
  }

  .info-row label {
    width: 13mm;
    text-align-last: justify;
    font-weight: bold;
    flex-shrink: 0;
    font-size: 12px;
    margin-right: 1mm;
  }

  .span-content-hidden {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 1;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .info-row span {
    font-size: 12px;
    line-height: 15px;
  }

  .qr-section canvas {
    max-width: 90%;
    max-height: 90%;
  }

  .horizontal-qr {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-around;
    min-height: 80px;
    margin: 0 -4px;
  }

  .horizontal-qr .qr-info {
    margin-bottom: 0;
    margin-left: 10px;
  }

  .border-qty {
    border: 1px solid #000;
    height: 80px;
    width: 80px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    text-align: center;
    border-radius: 10px;
  }

  .info-row {
    display: flex;
    margin-bottom: 1px;
  }

  .work-order-content {
    flex: 1;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 12px;
  }

  .work-order-main {
    display: flex;
    align-items: center;
    gap: 5px;
  }

  .work-order-no {
    font-weight: normal;
    flex: 11;
  }

  .sfc-content {
    font-weight: normal;
    flex: 20;
  }

  .standard-capacity-main {
    display: flex;
    gap: 5px;
  }

  .standard-capacity {
    flex: 2;
  }

  .standard-person {
    flex: 1;
  }

  .version-text {
    font-weight: bold;
    white-space: nowrap;
    flex-shrink: 0;
  }
}

.size9784-3 {
  width: 97mm;
  height: 84mm;
  font-size: 13px;
  padding: 10px 5px;

  .receipt-header {
    margin: 0 3mm;
  }

  .receipt-body {
    margin: 0 3mm;
    display: flex;
    flex-direction: row;
  }

  .content-section {
    flex: 3;
  }

  .receipt-bottom {
    margin: 0 3mm;
    line-height: 15px;

    .bottom-info-row {
      display: flex;
      flex-direction: row;
      justify-content: center;
      align-items: center;
      width: 100%;
    }

    .bottom-item {
      display: flex;
      flex-direction: row;
      align-items: center;
    }

    .operator-item {
      flex: 2;
    }

    .inspector-item {
      flex: 2;
    }

    .date-item {
      flex: 2.5;
    }

    .bottom-label {
      font-weight: bold;
      margin-right: 5px;
      white-space: nowrap;
    }

    .bottom-value {
      flex: 1;
      text-align: center;
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 1;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }

  .qr-section canvas {
    max-width: 90%;
    max-height: 90%;
  }

  .top-hr,
  .bottom-hr {
    margin: 4px 3mm 4px 3mm;
    height: 2px;
  }

  .receipt-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 2px;
  }

  .company-name-container {
    text-align: center;
    width: 100%;
  }

  .company-name {
    font-size: 14px;
    font-weight: bold;
    display: block;
  }

  .qr-section {
    flex: 1.5;
    padding-left: 5px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-start;
  }

  .qr-section canvas {
    width: 100%;
    height: auto;
    max-width: 100%;
    max-height: 100%;
  }

  .info-row {
    line-height: 15px;
    margin-bottom: 2px;
  }

  .info-row label {
    width: 13mm;
    text-align-last: justify;
    font-weight: bold;
    flex-shrink: 0;
    font-size: 12px;
    margin-right: 1mm;
  }

  .span-content-hidden {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 1;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .info-row span {
    font-size: 12px;
    line-height: 15px;
  }

  .split-line {
    margin: 5px 0;
    border: none;
    height: 1px;
    background-color: #000;
    width: 100%;
  }
}

.seal-stamp-container {
  position: relative;
  width: 120px;
  height: 30px;
  display: flex;
  align-items: center;
}

.seal-stamp {
  position: absolute;
  font-size: 30px;
  font-weight: bold;
  color: #c00000;
  text-align: center;
  line-height: 1;
  transform: rotate(0deg);
  text-shadow: 2px 2px 2px rgba(0, 0, 0, 0.3);
  background-color: transparent;
  border: 3px solid #c00000;
  border-radius: 50%;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}

.seal-mantissa {
  margin-left: 60px;
}

@media screen and (max-width: 992px) {
  .preview-content {
    padding: 10px;
  }
}
</style>
