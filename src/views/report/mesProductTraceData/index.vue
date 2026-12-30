<template>
  <div class="mes-product-trace-page">
    <div ref="captureRef" class="p-2 mes-product-trace" :class="{ 'is-capturing': capturing }">
      <el-card shadow="hover">
        <el-form ref="queryFormRef" :model="queryParams" :rules="queryRules" :inline="true" label-width="auto" class="trace-query-form" @submit.prevent>
          <el-form-item :label="$t('report.auto.traceabilityBarcode_0e2394')" prop="sfc" class="trace-query-sfc">
            <HistoryInput v-model.trim="queryParams.sfc" :config="traceSfcConfig" :placeholder="$t('report.auto.productBarcodeCriticalPart_a07968')" clearable @keyup.enter="handleQuery" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" icon="Search" :loading="loading" @click="handleQuery">{{ $t('common.fields.search') }}</el-button>
            <el-button icon="Refresh" @click="resetQuery">{{ $t('common.action.reset') }}</el-button>
          </el-form-item>
        </el-form>

        <div
          v-loading="loading"
          :element-loading-text="$t('report.auto.loadingData_de357c')"
          class="trace-result-area"
          :class="{ 'is-loading': loading }"
        >
          <template v-if="hasTraceData">
            <div v-for="(item, index) in resultData" :key="index" class="trace-result-block">
              <el-divider content-position="left">{{ $t('common.label.basicInformation') }}</el-divider>
              <el-descriptions :column="3" border class="trace-descriptions">
                <el-descriptions-item :label="$t('common.fields.productBarcode')">{{ item.transferSfc }}</el-descriptions-item>
                <el-descriptions-item :label="$t('report.auto.traceabilityCode_68df7c')">{{ item.oldSfc }}</el-descriptions-item>
                <el-descriptions-item :label="$t('report.auto.palletCodeOuterBox_edff41')">{{ item.palletSnVo?.palletNo || '' }}</el-descriptions-item>
                <el-descriptions-item :label="$t('report.auto.barcodeStatus_376350')">{{ item.sfcStatusDesc || item.sfcStatus || '' }}</el-descriptions-item>
                <el-descriptions-item :label="$t('common.label.destination')">{{ formatTraceDestWarehouse(item) }}</el-descriptions-item>
                <el-descriptions-item :label="$t('common.fields.workOrderNumber')">{{ item.shopOrderVo?.shopOrder }}</el-descriptions-item>
                <el-descriptions-item :label="$t('common.fields.itemNumber')">{{ item.shopOrderVo?.itemBo }}</el-descriptions-item>
                <el-descriptions-item :label="$t('common.fields.description')">{{ item.itemDesc }}</el-descriptions-item>
                <el-descriptions-item :label="$t('common.fields.plannedRouting')">{{ item.shopOrderVo?.plannedRouterBo }}</el-descriptions-item>
                <el-descriptions-item :label="$t('common.label.actualRouting')">{{ item.shopOrderVo?.routerBo }}</el-descriptions-item>
                <el-descriptions-item :label="$t('common.fields.workCenter')">{{ item.shopOrderVo?.plannedWorkCenterBo }}</el-descriptions-item>
                <el-descriptions-item :label="$t('common.label.barcodeCount')">{{ formatTraceQty(item.qty) }}</el-descriptions-item>
                <el-descriptions-item :label="$t('common.fields.plannedQuantity')">{{ formatTraceQty(item.shopOrderVo?.qtyToBuild) }}</el-descriptions-item>
                <el-descriptions-item :label="$t('common.fields.completedQuantity')">{{ formatTraceQty(item.shopOrderVo?.qtyDone) }}</el-descriptions-item>
                <el-descriptions-item label="FQC">{{ item.fqcSfc || '' }}</el-descriptions-item>
              </el-descriptions>

              <template v-if="item.palletOutboundVoList?.length">
                <el-divider content-position="left">{{ $t('report.auto.shipmentInformation_29f527') }}</el-divider>
                <trace-table :columns="palletOutboundColumns" :data="item.palletOutboundVoList">
                  <template #outboundStatus="{ row }">
                    <el-tag :type="getOutboundBindStatusMeta(row.status).type" size="small">
                      {{ getOutboundBindStatusMeta(row.status).label }}
                    </el-tag>
                  </template>
                </trace-table>
              </template>

              <el-divider content-position="left">{{ $t('common.fields.routing') }}</el-divider>
              <el-steps :active="item.sfcStep ?? 0" finish-status="success" size="small" class="trace-steps">
                <el-step v-for="(step, stepIdx) in item.sfcStepVoList || []" :key="stepIdx" :title="step.operation" :description="step.operationDescription" hollow="true" />
              </el-steps>

              <template v-if="item.bomComponentVoList?.length">
                <el-divider content-position="left">{{ $t('common.entity.workOrderBom') }}</el-divider>
                <trace-table :columns="bomColumns" :data="item.bomComponentVoList" />
              </template>

              <template v-if="(item.shopOrderVoList?.length ?? 0) > 1">
                <el-divider content-position="left">{{ $t('report.auto.workOrderCirculationHistory_bdf7e0') }}</el-divider>
                <div class="trace-toolbar">
                  <el-button plain size="small" @click="shopOrderReverse = !shopOrderReverse">{{ $t('common.label.sortOrder') }}</el-button>
                </div>
                <el-timeline class="trace-timeline">
                  <el-timeline-item v-for="(shopOrderItem, shopOrderIdx) in getShopOrderHistory(item.shopOrderVoList)" :key="shopOrderIdx" hollow>
                    <span class="trace-meta-text">{{ $t('report.auto.workOrderNo_5ec49d') }}{{ shopOrderItem.shopOrder }}</span>
                    <span class="trace-meta-text trace-meta-text--gap">{{ $t('report.auto.barcodeCreationTime_3d7b58') }}{{ shopOrderItem.createTime }}</span>
                  </el-timeline-item>
                </el-timeline>
              </template>

              <el-divider content-position="left">{{ $t('report.auto.traceabilityRecord_8e2e4b') }}</el-divider>
              <div class="trace-toolbar">
                <el-button type="primary" size="small" @click="openComponentModal(index)">{{ $t('report.mesProductTraceData.keyComponents') }}</el-button>
                <el-button type="primary" size="small" @click="openNcDataModal(index)">{{ $t('report.mesProductTraceData.defectRecords') }}</el-button>
                <el-button type="primary" size="small" @click="openActivityLogModal(index)">{{ $t('report.mesProductTraceData.operationHistory') }}</el-button>
                <el-button plain size="small" @click="traceReverse = !traceReverse">{{ $t('common.label.sortOrder') }}</el-button>
              </div>

              <el-timeline class="trace-timeline trace-operation-timeline">
                <el-timeline-item v-for="(operActivityLogItem, operIdx) in getOperationActivityLogs(item.operationActivityLogVoList)" :key="operIdx" hollow>
                  <div class="trace-operation-block">
                    <div class="trace-operation-title">{{ formatOperationTitle(operActivityLogItem[0]) }}</div>
                    <el-divider content-position="left">{{ $t('report.auto.operationLog_6fcdba') }}</el-divider>
                    <trace-table :columns="activityLogColumns" :data="operActivityLogItem" :bordered="false" />
                    <template v-if="getOperAssyList(item, operActivityLogItem).length">
                      <el-divider content-position="left">{{ $t('report.mesProductTraceData.keyComponentRecords') }}</el-divider>
                      <trace-table :columns="componentColumns" :data="getOperAssyList(item, operActivityLogItem)" :bordered="false">
                        <template #removed="{ row }">
                          <el-icon v-if="row.removed === 'true'" color="#f56c6c"><CircleCloseFilled /></el-icon>
                          <el-icon v-else color="#67c23a"><CircleCheckFilled /></el-icon>
                        </template>
                      </trace-table>
                    </template>
                    <template v-for="(operTestDataItem, testIdx) in getOperTestDataList(item, operActivityLogItem)" :key="testIdx">
                      <el-divider content-position="left">{{ $t('report.auto.testRecord_69b0f7') }}</el-divider>
                      <div class="trace-test-status" :class="getTotalTestStatus(operTestDataItem) === 'PASS' ? 'is-pass' : 'is-fail'"> {{ $t('report.auto.overallTestResults_32e89c') }} <trace-status-tag :status="getTotalTestStatus(operTestDataItem)" :label="getTotalTestStatus(operTestDataItem) === 'PASS' ? $t('report.auto.pass_dcc423') : $t('common.label.failed')" />
                      </div>
                      <trace-table :columns="testDataColumns" :data="operTestDataItem" :bordered="false">
                        <template #measureStatus="{ row }">
                          <trace-status-tag :status="row.measureStatus" />
                        </template>
                        <template #actual="{ row }">
                          <template v-if="isFileMeasure(row)">
                            <div v-if="getFileList(row).length" class="trace-file-preview-list">
                              <el-image v-for="file in getFileList(row)" :key="String(file.ossId)" :src="file.url" fit="cover" class="trace-file-preview" @click="handleFilePreview(row, file)" />
                            </div>
                            <span v-else>{{ row.actual || '' }}</span>
                          </template>
                          <span v-else>{{ row.actual ?? '' }}</span>
                        </template>
                      </trace-table>
                    </template>
                  </div>
                </el-timeline-item>
              </el-timeline>
            </div>
          </template>

          <template v-else-if="hasComponentOnlyData">
            <el-divider content-position="left">{{ $t('report.mesProductTraceData.keyComponentRecords') }}</el-divider>
            <trace-table v-for="(item, idx) in resultData" :key="idx" :columns="componentColumns" :data="item.sfcAssyVoList || []">
              <template #removed="{ row }">
                <el-icon v-if="row.removed === 'true'" color="#f56c6c"><CircleCloseFilled /></el-icon>
                <el-icon v-else color="#67c23a"><CircleCheckFilled /></el-icon>
              </template>
            </trace-table>
          </template>

          <el-empty v-else-if="!loading" :description="$t('report.auto.noHistoricalDataAvailable_fea5f4')" class="trace-empty" />
        </div>
      </el-card>

      <el-dialog v-model="activityLogVisible" :title="$t('report.auto.operationLog_6fcdba')" width="92%" destroy-on-close append-to-body>
        <trace-table :columns="activityLogColumns" :data="currentItem?.activityLogVoList || []" bordered />
      </el-dialog>

      <el-dialog v-model="componentVisible" :title="$t('report.mesProductTraceData.keyComponentRecords')" width="92%" destroy-on-close append-to-body>
        <trace-table :columns="componentColumns" :data="currentItem?.sfcAssyVoList || []" bordered>
          <template #removed="{ row }">
            <el-icon v-if="row.removed === 'true'" color="#f56c6c"><CircleCloseFilled /></el-icon>
            <el-icon v-else color="#67c23a"><CircleCheckFilled /></el-icon>
          </template>
        </trace-table>
      </el-dialog>

      <el-dialog v-model="ncDataVisible" :title="$t('report.mesProductTraceData.defectRecords')" width="92%" destroy-on-close append-to-body>
        <trace-table :columns="ncDataColumns" :data="currentItem?.ncDataVoList || []" bordered />
      </el-dialog>

      <OssFilePreview ref="ossPreviewRef" />
    </div>

    <el-tooltip :content="$t('report.auto.saveLongScreenshot_32c790')" placement="left">
      <el-button class="trace-capture-btn" type="primary" circle icon="Camera" :loading="capturing" :disabled="!canCapture" @click="handleCapture" />
    </el-tooltip>
  </div>
</template>

<script setup lang="ts" name="MesProductTraceData">
import { translateMessage, validationMessage } from '@/utils/i18n';
import { computed, getCurrentInstance, reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { CircleCheckFilled, CircleCloseFilled } from '@element-plus/icons-vue';
import { traceSfc } from '@/api/mes/trace';
import { listByIds } from '@/api/system/oss';
import type { ActivityLogVO, ParametricMeasureVO, ProductTraceVO, ShopOrderHistoryVO } from '@/api/mes/trace/types';
import TraceTable from './components/TraceTable.vue';
import TraceStatusTag from './components/TraceStatusTag.vue';
import OssFilePreview from '@/components/OssFilePreview/index.vue';
import HistoryInput from '@/components/HistoryInput/index.vue';
import type { HistoryConfig } from '@/types/history';
import html2canvas from 'html2canvas';
import FileSaver from 'file-saver';

// ===== captureReadResult (inlined) =====

type StyleSnapshot = {
  el: HTMLElement;
  styles: Record<string, string>;
};

const STYLE_KEYS = ['maxHeight', 'height', 'overflow', 'overflowX', 'overflowY'] as const;

function snapshotAndExpand(el: HTMLElement): StyleSnapshot {
  const styles: Record<string, string> = {};
  STYLE_KEYS.forEach((key) => {
    styles[key] = el.style[key];
  });
  el.style.maxHeight = 'none';
  el.style.height = 'auto';
  el.style.overflow = 'visible';
  el.style.overflowX = 'visible';
  el.style.overflowY = 'visible';
  return { el, styles };
}

function restoreStyles(snapshots: StyleSnapshot[]) {
  snapshots.forEach(({ el, styles }) => {
    STYLE_KEYS.forEach((key) => {
      el.style[key] = styles[key] || '';
    });
  });
}

function waitFrames(times = 2) {
  return new Promise<void>((resolve) => {
    const step = (left: number) => {
      if (left <= 0) {
        resolve();
        return;
      }
      requestAnimationFrame(() => step(left - 1));
    };
    step(times);
  });
}

/**
 * �Բɼ��������������ͼ����ʱչ���������򣬱���ֻ�ص���������
 */
async function captureReadResultScreenshot(options: {
  root: HTMLElement;
  fileName?: string;
  scale?: number;
  onclone?: (clonedRoot: HTMLElement) => void;
}): Promise<void> {
  const { root, fileName = `�ɼ����_${Date.now()}.png`, scale = 2, onclone } = options;
  const snapshots: StyleSnapshot[] = [];
  const dialog = (root.closest('.el-dialog') as HTMLElement) || root;

  dialog.classList.add('is-capturing');

  const targets = [
    dialog,
    root,
    ...Array.from(
      root.querySelectorAll<HTMLElement>(
        '.el-dialog__body, .el-table, .el-table__inner-wrapper, .el-table__body-wrapper, .el-table__header-wrapper, .el-scrollbar, .el-scrollbar__wrap, .el-scrollbar__view'
      )
    )
  ];

  Array.from(new Set(targets)).forEach((el) => snapshots.push(snapshotAndExpand(el)));
  await waitFrames(2);

  try {
    const canvas = await html2canvas(root, {
      scale,
      logging: false,
      useCORS: true,
      backgroundColor: '#ffffff',
      scrollX: 0,
      scrollY: -window.scrollY,
      windowWidth: Math.max(root.scrollWidth, root.clientWidth),
      windowHeight: Math.max(root.scrollHeight, root.clientHeight),
      onclone: (_doc, clonedElement) => {
        onclone?.(clonedElement as HTMLElement);
      }
    });

    await new Promise<void>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (!blob) {
          reject(new Error('��ͼ����ʧ��'));
          return;
        }
        FileSaver.saveAs(blob, fileName);
        resolve();
      }, 'image/png');
    });
  } finally {
    restoreStyles(snapshots);
    dialog.classList.remove('is-capturing');
  }
}

function buildReadResultFileName(title?: string) {
  const safeTitle = (title || '�ɼ����').replace(/[\\/:*?"<>|]/g, '_');
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  return `${safeTitle}_${stamp}.png`;
}
// ===== end captureReadResult =====

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const ossPreviewRef = ref<InstanceType<typeof OssFilePreview>>();

const activityLogColumns = [
  { label: translateMessage('common.label.actionTime'), prop: 'dateTime', width: 160 },
  { label: translateMessage('report.auto.taskCode_4f72d5'), prop: 'actionCode', width: 120 },
  { label: translateMessage('report.auto.taskDescription_463404'), prop: 'actionDetail', width: 160 },
  { label: translateMessage('common.entity.material'), prop: 'item', width: 140 },
  { label: translateMessage('common.entity.operation'), prop: 'operation', width: 120 },
  { label: translateMessage('common.fields.operationDescription'), prop: 'operationDesc', width: 140 },
  { label: translateMessage('common.entity.resource'), prop: 'resrce', width: 120 },
  { label: translateMessage('common.entity.workCenter'), prop: 'workCenter', width: 120 },
  { label: translateMessage('common.fields.workOrder'), prop: 'shopOrderBo', width: 140 },
  { label: translateMessage('report.auto.operator_0c0211'), prop: 'userId', width: 100 }
];

const componentColumns = [
  { label: translateMessage('report.auto.componentVersion_c77e5a'), prop: 'componentBo', width: 140 },
  { label: translateMessage('common.fields.description'), prop: 'componentDesc', minWidth: 200 },
  { label: translateMessage('report.auto.componentBarcode_15aa30'), prop: 'inventoryBo', width: 160 },
  { label: translateMessage('report.auto.quantityAssembled_71c76a'), prop: 'qty', width: 100 },
  { label: translateMessage('report.auto.assemblyProcess_33ca8c'), prop: 'operationBo', width: 100 },
  { label: translateMessage('report.auto.bindingStatus_5fb216'), prop: 'removed', width: 90, slot: 'removed' }
];

const ncDataColumns = [
  { label: translateMessage('common.entity.productBarcode'), prop: 'sfc', width: 160 },
  { label: translateMessage('common.entity.operation'), prop: 'operation', width: 100 },
  { label: translateMessage('report.auto.nonconformityRecordTime_3ef5d9'), prop: 'dateTime', width: 160 },
  { label: translateMessage('common.label.nonconformanceCodes'), prop: 'ncCode', width: 120 },
  { label: translateMessage('report.auto.nonconformityCodeDescription_c1ce34'), prop: 'ncCodeDescription', minWidth: 160 },
  { label: translateMessage('report.auto.operator_0c0211'), prop: 'userId', width: 100 },
  { label: translateMessage('common.fields.remark'), prop: 'remark', minWidth: 160 }
];

const testDataColumns = [
  { label: translateMessage('report.auto.testResults_1554a8'), prop: 'measureStatus', width: 90, slot: 'measureStatus' },
  { label: translateMessage('report.auto.inspectionTime_711a46'), prop: 'testDateTime', width: 160 },
  { label: translateMessage('report.auto.testingPersonnel_ee9d17'), prop: 'userId', width: 100 },
  { label: translateMessage('report.auto.parameterCode_a29ad2'), prop: 'measureName', width: 120 },
  { label: translateMessage('common.fields.parameterDescription'), prop: 'measureNameDesc', width: 140 },
  { label: translateMessage('common.label.upperLimit'), prop: 'highLimit', width: 100 },
  { label: translateMessage('common.label.lowerLimit'), prop: 'lowLimit', width: 100 },
  { label: translateMessage('report.auto.testValue_7e467b'), prop: 'actual', width: 160, slot: 'actual' }
];

const bomColumns = [
  { label: translateMessage('mes.common.sequence'), prop: 'sequence', width: 70 },
  { label: translateMessage('report.auto.componentVersion_c77e5a'), prop: 'componentGbo', width: 140 },
  { label: translateMessage('common.fields.description'), prop: 'componentDesc', minWidth: 200 },
  { label: translateMessage('common.entity.operation'), prop: 'assemblyOperationBo', width: 100 },
  { label: translateMessage('common.fields.operationDescription'), prop: 'operationDesc', width: 140 },
  { label: translateMessage('report.auto.assemblyQuantity_9095e5'), prop: 'qty', width: 90 }
];

const palletOutboundColumns = [
  { label: translateMessage('wms.palletOutboundBind.shipmentNumber'), prop: 'shippingNo', width: 160 },
  { label: translateMessage('common.fields.palletNumberAlt'), prop: 'palletNo', width: 180 },
  { label: translateMessage('common.label.destination'), prop: 'destWarehouseName', minWidth: 160 },
  { label: translateMessage('report.auto.destinationWarehouseCode_32f977'), prop: 'destWarehouseCode', width: 120 },
  { label: translateMessage('common.fields.status'), prop: 'status', width: 100, slot: 'outboundStatus' },
  { label: translateMessage('wms.common.confirmationTime'), prop: 'confirmTime', width: 170 }
];

const getOutboundBindStatusMeta = (status?: number) => {
  const map: Record<number, { label: string; type: 'info' | 'primary' | 'success' | 'danger' }> = {
    0: { label: translateMessage('report.auto.draft_0f4368'), type: 'info' },
    1: { label: translateMessage('report.auto.binding_87d39f'), type: 'primary' },
    2: { label: translateMessage('home.confirmedTag'), type: 'success' },
    3: { label: translateMessage('common.message.cancelled'), type: 'danger' }
  };
  if (status == null) {
    return { label: '-', type: 'info' as const };
  }
  return map[status] || { label: translateMessage('report.auto.unknown_d9c32a'), type: 'info' as const };
};

/** 基本信息「目的地」：优先已确认出货单，否则取最新一条 */
const formatTraceDestWarehouse = (item: ProductTraceVO) => {
  const list = item.palletOutboundVoList || [];
  if (!list.length) {
    return '';
  }
  const confirmed = list.find((row) => row.status === 2 && row.destWarehouseName);
  if (confirmed?.destWarehouseName) {
    return confirmed.destWarehouseName;
  }
  const names = [...new Set(list.map((row) => row.destWarehouseName).filter(Boolean))] as string[];
  return names.join(' / ');
};

/** 追溯数量展示：去掉小数位 */
const formatTraceQty = (value?: number | string | null) => {
  if (value == null || value === '') {
    return '';
  }
  const num = Number(value);
  if (Number.isNaN(num)) {
    return String(value);
  }
  return String(Math.trunc(num));
};

const queryFormRef = ref<ElFormInstance>();
const captureRef = ref<HTMLElement>();
const capturing = ref(false);
const loading = ref(false);
const resultData = ref<ProductTraceVO[]>([]);
const traceReverse = ref(false);
const shopOrderReverse = ref(true);
const curIndex = ref(0);
const activityLogVisible = ref(false);
const componentVisible = ref(false);
const ncDataVisible = ref(false);

const queryParams = reactive({ sfc: '' });

const traceSfcConfig: HistoryConfig = {
  key: 'traceSfc',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'mesProductTraceData',
  autoSave: true,
  component: {
    showDropdown: true,
    showTime: false,
    showDelete: true
  }
};

const queryRules = {
  sfc: [{ required: true, message: validationMessage('common.validation.enterTraceabilityBarcode'), trigger: 'blur' }]
};

const hasTraceData = computed(() => resultData.value.length > 0 && !!resultData.value[0].transferSfc);

const hasComponentOnlyData = computed(() => {
  const first = resultData.value[0];
  return resultData.value.length > 0 && !first?.transferSfc && (first?.sfcAssyVoList?.length ?? 0) > 0;
});

const canCapture = computed(() => hasTraceData.value || hasComponentOnlyData.value);

const currentItem = computed(() => resultData.value[curIndex.value]);

const getShopOrderHistory = (list: ShopOrderHistoryVO[] = []) => {
  const items = [...list];
  return shopOrderReverse.value ? items.reverse() : items;
};

const getOperationActivityLogs = (list: ActivityLogVO[][] = []) => {
  const items = [...list];
  return traceReverse.value ? items.reverse() : items;
};

const formatOperationTitle = (log?: ActivityLogVO) => {
  if (!log) return '';
  const operation = log.operation == null ? '工单下达' : log.operation;
  const desc = log.operationDesc == null ? '' : `   (${log.operationDesc})`;
  return `${operation}${desc}`;
};

const getOperAssyList = (item: ProductTraceVO, operActivityLogItem: ActivityLogVO[]) => {
  const operation = operActivityLogItem[0]?.operation;
  return (item.sfcAssyVoList || []).filter((sfcAssyItem) => sfcAssyItem.operationBo === operation);
};

const getOperTestDataList = (item: ProductTraceVO, operActivityLogItem: ActivityLogVO[]) => {
  const operation = operActivityLogItem[0]?.operation;
  return (item.operationParametricMeasureVoList || []).filter((testGroup) => testGroup[0]?.operation === operation);
};

const isPassStatus = (status?: string) => {
  const s = String(status || '')
    .trim()
    .toUpperCase();
  return s === 'PASS' || s === 'OK' || s === 'SUCCESS' || s === '良' || s === '合格';
};

const getTotalTestStatus = (group: ParametricMeasureVO[] = []): 'PASS' | 'FAIL' => {
  if (!group.length) return 'FAIL';
  return group.every((row) => isPassStatus(row.testStatus)) ? 'PASS' : 'FAIL';
};

const isLikelyOssId = (value: unknown) => /^\d{12,}$/.test(String(value || '').trim());

const isFileMeasure = (row: ParametricMeasureVO) => {
  const fileRow = row as ParametricMeasureVO & { unitOfMeas?: string; fileList?: TraceOssFile[] };
  return String(fileRow.unitOfMeas || '').toLowerCase() === 'file' || !!fileRow.fileList?.length || isLikelyOssId(row.actual);
};

const getFileUrls = (row: ParametricMeasureVO): string[] => {
  if (!isFileMeasure(row) || row.actual == null) return [];
  return String(row.actual)
    .split(',')
    .map((url) => url.trim())
    .filter((url) => /^https?:\/\//i.test(url))
    .filter(Boolean);
};

type TraceOssFile = {
  ossId: string | number;
  fileName?: string;
  originalName?: string;
  url?: string;
};

const getFileList = (row: ParametricMeasureVO): TraceOssFile[] => {
  const fileList = (row as ParametricMeasureVO & { fileList?: TraceOssFile[] }).fileList;
  if (fileList?.length) return fileList.filter((file) => !!file?.ossId && !!file?.url);
  return getFileUrls(row).map((url, index) => ({ ossId: `${row.measureName || 'file'}-${index}`, url }));
};

const handleFilePreview = (row: ParametricMeasureVO, file: TraceOssFile) => {
  const fileList = getFileList(row).filter((item) => typeof item.ossId === 'number' || /^\d+$/.test(String(item.ossId)));
  if (!fileList.length || (typeof file.ossId !== 'number' && !/^\d+$/.test(String(file.ossId)))) {
    window.open(file.url, '_blank', 'noopener,noreferrer');
    return;
  }
  ossPreviewRef.value?.open(file, fileList);
};

const hydrateTraceFiles = async (data: ProductTraceVO[]) => {
  const rows: (ParametricMeasureVO & { fileList?: TraceOssFile[] })[] = [];
  data.forEach((item) => item.operationParametricMeasureVoList?.forEach((group) => group.forEach((row) => rows.push(row))));
  const ids = rows
    .flatMap((row) => String(row.actual || '').split(','))
    .map((value) => value.trim())
    .filter(isLikelyOssId);
  if (!ids.length) return;
  const response = await listByIds([...new Set(ids)].join(','));
  const fileMap = new Map(response.data.map((file) => [String(file.ossId), file]));
  rows.forEach((row) => {
    if (!isFileMeasure(row) && !isLikelyOssId(row.actual)) return;
    row.fileList = String(row.actual || '')
      .split(',')
      .map((value) => fileMap.get(value.trim()))
      .filter((file): file is TraceOssFile => !!file?.ossId && !!file?.url);
  });
};

const handleQuery = async () => {
  const valid = await queryFormRef.value?.validate().catch(() => false);
  if (!valid) return;

  loading.value = true;
  try {
    const res: any = await traceSfc({ sfc: queryParams.sfc.trim() });
    if (res.code === 200 || res.success) {
      resultData.value = res.data || [];
      await hydrateTraceFiles(resultData.value);
    } else {
      resultData.value = [];
      proxy?.$modal.msgError(res.msg || res.message || '查询异常');
    }
  } catch {
    resultData.value = [];
  } finally {
    loading.value = false;
  }
};

const resetQuery = () => {
  queryFormRef.value?.resetFields();
  queryParams.sfc = '';
  resultData.value = [];
  traceReverse.value = false;
  shopOrderReverse.value = true;
};

const openActivityLogModal = (index: number) => {
  curIndex.value = index;
  activityLogVisible.value = true;
};

const openComponentModal = (index: number) => {
  curIndex.value = index;
  componentVisible.value = true;
};

const openNcDataModal = (index: number) => {
  curIndex.value = index;
  ncDataVisible.value = true;
};

function applyStatusTagStyles(tag: HTMLElement) {
  tag.style.display = 'inline-block';
  tag.style.opacity = '1';
  tag.style.padding = '0 9px';
  tag.style.height = '22px';
  tag.style.lineHeight = '20px';
  tag.style.fontSize = '12px';
  tag.style.borderRadius = '4px';
  tag.style.border = '1px solid';
  tag.style.whiteSpace = 'nowrap';
  tag.style.verticalAlign = 'middle';

  if (tag.classList.contains('is-pass')) {
    tag.style.color = '#fff';
    tag.style.backgroundColor = '#67c23a';
    tag.style.borderColor = '#67c23a';
  } else {
    tag.style.color = '#fff';
    tag.style.backgroundColor = '#f56c6c';
    tag.style.borderColor = '#f56c6c';
  }
}

function prepareTraceClone(clonedRoot: HTMLElement) {
  clonedRoot.querySelectorAll<HTMLElement>('.el-table__fixed, .el-table__fixed-right').forEach((el) => {
    el.style.display = 'none';
  });

  clonedRoot.querySelectorAll<HTMLElement>('.el-table__inner-wrapper, .trace-table-wrap').forEach((el) => {
    el.style.width = '100%';
  });

  clonedRoot.querySelectorAll<HTMLElement>('.el-table__header table, .el-table__body table').forEach((table) => {
    table.style.width = '100%';
    table.style.tableLayout = 'fixed';
  });

  clonedRoot.querySelectorAll<HTMLElement>('.el-table__header, .el-table__body').forEach((table) => {
    table.style.width = '100%';
  });

  clonedRoot.querySelectorAll<HTMLElement>('.trace-status-tag').forEach(applyStatusTagStyles);
}

async function captureTraceScreenshot(root: HTMLElement, sfc?: string) {
  const safeSfc = (sfc || 'trace').replace(/[\\/:*?"<>|]/g, '_').slice(0, 80);
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  await captureReadResultScreenshot({
    root,
    fileName: `产品追溯_${safeSfc}_${stamp}.png`,
    scale: 2,
    onclone: prepareTraceClone
  });
}

const handleCapture = async () => {
  if (!captureRef.value || !canCapture.value) {
    ElMessage.warning(translateMessage('report.mesProductTraceData.noDataToCapture'));
    return;
  }

  capturing.value = true;
  try {
    await new Promise((resolve) => setTimeout(resolve, 80));
    await captureTraceScreenshot(captureRef.value, queryParams.sfc.trim());
    ElMessage.success(translateMessage('common.message.screenshotSaved'));
  } catch (error) {
    console.error(error);
    ElMessage.error(translateMessage('common.message.screenshotFailed'));
  } finally {
    capturing.value = false;
  }
};
</script>

<style scoped lang="scss">
.mes-product-trace-page {
  position: relative;
  min-height: calc(100vh - 112px);
}

.mes-product-trace {
  min-height: calc(100vh - 112px);

  & > :deep(.el-card) {
    min-height: calc(100vh - 112px);
  }

  .trace-result-block + .trace-result-block {
    margin-top: 24px;
  }

  .trace-query-form {
  .trace-query-sfc {
    flex: 1 1 520px;
    min-width: 420px;
    max-width: 720px;
    margin-right: 12px;

    :deep(.el-form-item__content) {
      width: 100%;
    }

    :deep(.el-input),
    :deep(.history-input-container) {
      width: 100%;
    }
  }
  }

  .trace-result-area {
    margin-top: 8px;
    min-height: 48px;

    &.is-loading {
      min-height: min(48vh, 520px);
    }
  }

  :deep(.el-divider__text.is-left) {
    left: 0;
    padding-left: 0;
  }

  .trace-descriptions {
    :deep(.el-descriptions__content) {
      word-break: break-all;
    }
  }

  .trace-steps {
    /*    margin: 12px 0 20px;*/
  }

  .trace-toolbar {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-bottom: 12px;
    padding: 8px 12px;
  }

  .trace-timeline {
    margin-top: 8px;

    :deep(.el-timeline) {
      padding-left: 0;
    }

    :deep(.el-timeline-item__wrapper) {
      padding-left: 20px;
    }

    :deep(.el-timeline-item__node) {
      background: var(--el-color-primary);
      border-color: var(--el-color-primary);
    }

    :deep(.el-timeline-item__node.is-hollow) {
      background: var(--el-color-white);
    }
  }

  .trace-operation-timeline {
    :deep(.el-timeline-item__wrapper) {
      padding-left: 0;
    }

    :deep(.el-timeline-item__tail) {
      left: -30px;
    }

    :deep(.el-timeline-item__node) {
      left: -36px;
    }

    :deep(.el-divider__text.is-left) {
      left: 20px;
      padding-left: 20px;
    }
  }

  /*
  .trace-operation-block {
    padding: 14px 16px 16px;
    border-radius: 10px;
    background: var(--el-fill-color-blank);
    border: 1px solid var(--el-border-color-light);
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
  }
  */

  .trace-operation-title {
    /*   display: inline-flex;
    align-items: center;
    padding: 4px 12px;
    border-radius: 6px;*/
    color: var(--el-color-primary);
    /*    background: var(--el-color-primary-light-9);*/
    margin-bottom: 12px;
    font-weight: 600;
    font-size: 14px;
  }

  .trace-test-status {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 12px;
    padding: 6px 12px;
    border-radius: 6px;
    font-weight: 500;
    background: var(--el-fill-color-light);

    &.is-pass {
      color: #67c23a;
      background: rgba(103, 194, 58, 0.08);
    }

    &.is-fail {
      color: #f56c6c;
      background: rgba(245, 108, 108, 0.08);
    }
  }

  .trace-file-preview-list {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    flex-wrap: wrap;
  }

  .trace-file-preview {
    width: 42px;
    height: 42px;
    border-radius: 4px;
    cursor: pointer;
    border: 1px solid var(--el-border-color-lighter);
  }

  .trace-meta-text--gap {
    margin-left: 16px;
  }

  .trace-empty {
    padding: 40px 0;
  }

  &.is-capturing {
    :deep(.el-table__header-wrapper),
    :deep(.el-table__body-wrapper),
    :deep(.el-scrollbar),
    :deep(.el-scrollbar__wrap) {
      max-height: none !important;
      height: auto !important;
      overflow: visible !important;
    }

    :deep(.el-table__fixed),
    :deep(.el-table__fixed-right) {
      display: none !important;
    }
  }
}

.mes-product-trace-page .trace-capture-btn {
  position: fixed;
  right: 28px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 200;
  width: 48px;
  height: 48px;
  box-shadow: 0 6px 16px rgba(64, 158, 255, 0.35);
}
</style>
