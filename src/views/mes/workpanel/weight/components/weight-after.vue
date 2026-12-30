<template>
  <div class="serial-debugger weight-after-container">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="true" class="mb-[10px]">
        <el-card shadow="hover">
          <div class="flex items-center">
            <div class="flex-1 flex items-center gap-6 flex-wrap">
              <div class="flex items-center group">
                <div class="flex items-center min-w-[80px]">
                  <span class="text-red-500 mr-1.5">*</span>
                  <span class="text-sm font-medium text-gray-600 flex items-center min-w-[40px]">
                    <el-icon class="mr-1.5 text-purple-500"><Operation /></el-icon>
                    {{ $t('mes.common.operation') }}
                  </span>
                </div>
                <div class="flex items-center gap-1">
                  <el-button class="dashed-blue-btn min-w-[120px]" size="small">
                    {{ podConfig.operation || '' }}
                  </el-button>
                </div>
              </div>

              <div class="flex items-center group">
                <div class="flex items-center min-w-[80px]">
                  <span class="text-red-500 mr-1.5">*</span>
                  <span class="text-sm font-medium text-gray-600 flex items-center">
                    <el-icon class="mr-1.5 text-blue-500"><Cpu /></el-icon>
                    {{ $t('mes.common.resource') }}
                  </span>
                </div>
                <div class="flex items-center gap-1">
                  <el-button @click="openResourceDialog" class="dashed-blue-btn min-w-[120px]" size="small">
                    {{ podConfig.resource || $t('mes.auto.clickToSelectResources_0e2f05') }}
                  </el-button>
                  <el-button v-if="podConfig.resource" @click="clearSelection('resource')" text size="small" class="!text-gray-400 hover:!text-red-500">
                    <el-icon>
                      <Close />
                    </el-icon>
                  </el-button>
                </div>
              </div>
            </div>
          </div>
        </el-card>
      </div>
    </transition>

    <el-card shadow="hover" class="barcode-input-card">
      <div class="weight-toolbar mb-3">
        <div class="weight-toolbar-row">
          <el-form @submit.prevent class="barcode-scan-form">
            <el-form-item :label="$t('common.fields.barcode')" label-width="80px" class="barcode-form-item">
              <el-input ref="sfcInputRef" v-model="sfcInput" :placeholder="$t('mes.auto.pleaseScanOrEnter_dd9345')" clearable class="barcode-input-sn" @keydown.tab.prevent="handleSfcEnter" @keydown.enter.prevent="handleSfcEnter" />
            </el-form-item>
          </el-form>
          <button type="button" class="serial-port-switch" :class="{ 'is-connected': isConnected, 'is-connecting': connecting }" :disabled="connecting" @click="handleConnect">
            <span class="serial-led" aria-hidden="true" />
            <span class="serial-status-label">
              <span class="serial-status-title">{{ connecting ? $t('mes.auto.connecting_699ade') : isConnected ? $t('mes.auto.connected_65fe35') : $t('mes.auto.notConnected_f2f3e9') }}</span>
              <span class="serial-status-hint">{{ connecting ? $t('mes.auto.pleaseWait_cc4403') : isConnected ? $t('mes.auto.tapToDisconnect_9e4808') : $t('mes.auto.tapToConnect_652062') }}</span>
            </span>
          </button>
          <div class="weight-toolbar-actions">
            <button type="button" class="weight-toolbar-chip weight-toolbar-chip-warning" @click="clearFormData">{{ $t('common.fields.clear') }}</button>
            <label class="mode-chip" :class="{ 'is-on': scanBeforeWeight }">
              <el-checkbox v-model="scanBeforeWeight" />
              <span class="mode-chip-flow">
                <span class="mode-chip-n">1</span>
                <span>{{ $t('mes.auto.scanQrCode_b8a8fe') }}</span>
                <span class="mode-chip-arrow">→</span>
                <span class="mode-chip-n">2</span>
                <span>{{ $t('mes.weight.weighing') }}</span>
              </span>
            </label>
          </div>
        </div>
        <div v-if="frontendMessage">
          <el-alert show-icon center :title="frontendMessage" type="error" :closable="false" />
        </div>
        <div v-if="resultMessage">
          <el-alert show-icon center :title="resultMessage" :type="resultStatus ? 'success' : 'error'" :closable="false">
            <template #icon>
              <Bell />
            </template>
          </el-alert>
        </div>
      </div>

      <el-steps v-show="steps.length" :active="stepActive" finish-status="success" class="py-2">
        <el-step v-for="item in steps" :key="item.stepId" :title="item.operation" :description="item.operationDesc" />
      </el-steps>

      <el-form ref="queryFormRef" :model="formData" label-width="auto">
        <el-row :gutter="24">
          <el-col :lg="6" :md="8" :sm="24">
            <el-form-item :label="$t('common.fields.workOrderNumber')" prop="shopOrder">
              <el-button class="dashed-blue-btn w-[100%]" :title="$t('mes.weight.clickToCopy')" @click="copyText(formData.shopOrder)">
                {{ formData.shopOrder || '' }}
              </el-button>
            </el-form-item>
          </el-col>
          <el-col :lg="6" :md="8" :sm="24">
            <el-form-item :label="$t('common.label.productCode')" prop="item">
              <el-button class="dashed-blue-btn w-[100%]" :title="$t('mes.weight.clickToCopy')" @click="copyText(formData.item)">
                {{ formData.item || '' }}
              </el-button>
            </el-form-item>
          </el-col>
          <el-col :lg="12" :md="8" :sm="24">
            <el-form-item :label="$t('common.fields.productDescription')" prop="itemDesc">
              <el-button class="dashed-blue-btn w-[100%] text-ellipsis" :title="$t('mes.weight.clickToCopy')" @click="copyText(formData.itemDesc)">
                {{ formData.itemDesc || '' }}
              </el-button>
            </el-form-item>
          </el-col>

          <el-col :lg="12" :md="12" :sm="24">
            <el-form-item :label="$t('common.fields.barcode')" prop="sfc">
              <el-button class="dashed-blue-btn w-[100%]" :title="$t('mes.weight.clickToCopy')" @click="copyText(formData.sfc)">
                {{ formData.sfc || '' }}
              </el-button>
            </el-form-item>
          </el-col>
          <el-col :lg="12" :md="12" :sm="24">
            <el-form-item :label="$t('mes.auto.collectionGroup_c8f70b')" prop="dcGroup">
              <el-button class="dashed-blue-btn w-[100%]" :title="$t('mes.weight.clickToCopy')" @click="copyText(formData.dcGroup)">
                {{ formData.dcGroup || '' }}
              </el-button>
            </el-form-item>
          </el-col>

          <el-col :lg="8" :md="8" :sm="24">
            <el-form-item :label="$t('mes.weight.weight')" prop="actualWeight">
              <el-button class="dashed-blue-btn w-[100%]" :title="$t('mes.weight.clickToCopy')" @click="copyText(formData.actualWeight)">
                <span class="font-semibold">{{ formData.actualWeight || '' }}</span>
              </el-button>
            </el-form-item>
          </el-col>
          <el-col :lg="8" :md="8" :sm="24">
            <el-form-item :label="$t('common.label.lowerLimit')" prop="lowLimit">
              <el-button class="dashed-blue-btn w-[100%]" :title="$t('mes.weight.clickToCopy')" @click="copyText(formData.lowLimit)">
                {{ formatNumber(formData.lowLimit) }}
              </el-button>
            </el-form-item>
          </el-col>
          <el-col :lg="8" :md="8" :sm="24">
            <el-form-item :label="$t('common.label.upperLimit')" prop="hightLimit">
              <el-button class="dashed-blue-btn w-[100%]" :title="$t('mes.weight.clickToCopy')" @click="copyText(formData.hightLimit)">
                {{ formatNumber(formData.hightLimit) }}
              </el-button>
            </el-form-item>
          </el-col>

          <el-col :lg="6" :md="6" :sm="24">
            <el-form-item :label="$t('mes.auto.preTestWeight_843cc5')" prop="beforeWeight">
              <el-button class="dashed-blue-btn w-[100%]" :title="$t('mes.weight.clickToCopy')" @click="copyText(formData.beforeWeight)">
                {{ formatNumber(formData.beforeWeight) }}
              </el-button>
            </el-form-item>
          </el-col>
          <el-col :lg="6" :md="6" :sm="24">
            <el-form-item :label="$t('mes.auto.residualWaterValue_93cb3f')" prop="residualWater">
              <el-button class="dashed-blue-btn highlight-field w-[100%]" :title="$t('mes.weight.clickToCopy')" @click="copyText(formData.residualWater)">
                <span class="font-semibold">{{ formatNumber(formData.residualWater) }}</span>
              </el-button>
            </el-form-item>
          </el-col>
          <el-col :lg="6" :md="6" :sm="24">
            <el-form-item :label="$t('common.label.lowerLimit')" prop="residualLowLimit">
              <el-button class="dashed-blue-btn w-[100%]" :title="$t('mes.weight.clickToCopy')" @click="copyText(formData.residualLowLimit)">
                {{ formatNumber(formData.residualLowLimit) }}
              </el-button>
            </el-form-item>
          </el-col>
          <el-col :lg="6" :md="6" :sm="24">
            <el-form-item :label="$t('common.label.upperLimit')" prop="residualHighLimit">
              <el-button class="dashed-blue-btn w-[100%]" :title="$t('mes.weight.clickToCopy')" @click="copyText(formData.residualHighLimit)">
                {{ formatNumber(formData.residualHighLimit) }}
              </el-button>
            </el-form-item>
          </el-col>

          <el-col v-if="latestHistoryRow" :lg="24" :md="24" :sm="24">
            <div
              class="latest-history-summary"
              :class="{
                'is-pass': latestHistoryRow.result === 'PASS',
                'is-fail': latestHistoryRow.result === 'FAIL',
                'is-pending': latestHistoryRow.result !== 'PASS' && latestHistoryRow.result !== 'FAIL'
              }"
            >
              <span class="summary-title">{{ $t('mes.weight.latestWeight') }}</span>
              <span class="summary-time">{{ latestHistoryRow.timestamp }}</span>
              <span class="summary-sep" aria-hidden="true" />
              <span class="summary-inline-label">{{ $t('common.fields.barcode') }}</span>
              <span class="hero-sfc" :title="$t('mes.weight.clickToCopy')" @click="copyText(latestHistoryRow.sfc)">{{ latestHistoryRow.sfc }}</span>
              <span class="summary-sep" aria-hidden="true" />
              <span class="summary-inline-label">{{ $t('mes.weight.weight') }}</span>
              <span class="hero-weight">{{ latestHistoryRow.actualWeight }}</span>
              <span class="summary-sep" aria-hidden="true" />
              <span class="summary-inline-label">{{ $t('mes.auto.residualWaterValue_93cb3f') }}</span>
              <span class="hero-weight hero-weight-residual">{{ latestHistoryRow.residualWater }}</span>
              <span class="summary-meta">
                {{ $t('mes.weight.weight') }} <span class="limit-num">{{ latestHistoryRow.lowLimit }}</span
                >~<span class="limit-num">{{ latestHistoryRow.hightLimit }}</span> {{ $t('mes.auto.preTestWeight_09206e') }} <span class="limit-num">{{ latestHistoryRow.beforeWeight }}</span> {{ $t('mes.auto.residualWater_a09edd') }} <span class="limit-num">{{ latestHistoryRow.residualLowLimit }}</span
                >~<span class="limit-num">{{ latestHistoryRow.residualHighLimit }}</span>
              </span>
              <el-tag class="summary-result-tag" size="small" :type="latestHistoryRow.result === 'PASS' ? 'success' : latestHistoryRow.result === 'FAIL' ? 'danger' : 'warning'">
                {{ latestHistoryRow.result === 'PASS' ? $t('common.label.success') : latestHistoryRow.result === 'FAIL' ? $t('common.label.failed') : latestHistoryRow.result }}
              </el-tag>
            </div>
          </el-col>
        </el-row>
      </el-form>
    </el-card>

    <el-card shadow="never" class="mt-2 history-card">
      <template #header>
        <div class="history-card-header">
          <div class="history-header-left" @click="historyExpanded = !historyExpanded">
            <el-icon class="history-collapse-icon" :class="{ 'is-expanded': historyExpanded }">
              <ArrowRight />
            </el-icon>
            <span class="history-header-title">{{ $t('mes.common.historicalData') }}</span>
            <span v-if="pagination.total" class="text-gray-400 text-sm font-normal">（{{ pagination.total }} {{ $t('common.label.recordsLabel') }}</span>
          </div>
          <el-button type="info" size="small" @click.stop="clearHistoryData">{{ $t('common.label.clearHistory') }}</el-button>
        </div>
      </template>

      <div v-show="historyExpanded" class="history-card-body">
        <el-table :data="paginatedHistoryData" style="width: 100%" size="small" max-height="300" border>
          <el-table-column prop="timestamp" :label="$t('common.fields.time')" min-width="160" />
          <el-table-column prop="sfc" :label="$t('common.fields.barcode')" min-width="140" />
          <el-table-column prop="item" :label="$t('common.label.productCode')" min-width="120" />
          <el-table-column prop="itemDesc" :label="$t('common.fields.materialDescription')" min-width="150" />
          <el-table-column prop="actualWeight" :label="$t('mes.weight.weight')" min-width="90" />
          <el-table-column prop="lowLimit" :label="$t('common.label.lowerLimit')" min-width="80" />
          <el-table-column prop="hightLimit" :label="$t('common.label.upperLimit')" min-width="80" />
          <el-table-column prop="beforeWeight" :label="$t('mes.auto.preTestWeight_843cc5')" min-width="90" />
          <el-table-column prop="residualWater" :label="$t('mes.auto.residualWaterValue_93cb3f')" min-width="90" />
          <el-table-column prop="residualLowLimit" :label="$t('mes.auto.residualWaterLowerLimit_ade753')" min-width="90" />
          <el-table-column prop="residualHighLimit" :label="$t('mes.auto.residualWaterUpperLimit_d42e3a')" min-width="90" />
          <el-table-column :label="$t('common.label.result')" min-width="80">
            <template #default="scope">
              <el-tag :type="scope.row.result === 'PASS' ? 'success' : scope.row.result === 'FAIL' ? 'danger' : 'warning'">
                {{ scope.row.result === 'PASS' ? $t('common.label.success') : scope.row.result === 'FAIL' ? $t('common.label.failed') : scope.row.result }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>

        <el-pagination v-model:current-page="pagination.currentPage" v-model:page-size="pagination.pageSize" :page-sizes="[10, 20, 50, 100]" :total="pagination.total" layout="total, sizes, prev, pager, next, jumper" @size-change="handleSizeChange" @current-change="handleCurrentChange" style="margin-top: 10px; justify-content: flex-end" />
      </div>
    </el-card>

    <ResourceDialog ref="resourceDialogRef" @resource-call-back="resourceCallBack" />
  </div>
</template>

<script lang="ts" setup>
import { translateMessage } from '@/utils/i18n';
import type { OperationObj, ResourceObj } from '@/components/common-type';
import ResourceDialog from '@/views/mes/workpanel/components/resourceDialog.vue';
import { ArrowRight, Bell, Close, Cpu, Operation } from '@element-plus/icons-vue';
import { dataCollectPassSfc, queryDataCollectionBySfc, querySfcProcessList, querySfcQueueInfo } from '@/api/mes/workpanel';
import { buildDataCollectPassPayload, findResidualDcParameter, findWeightDcParameter, formatWeightValue } from '@/api/mes/workpanel/dataCollection/weight-pass';
import { parseTime } from '@/utils/ruoyi';
import { copyText } from '@/utils/copy';
import { weightHistoryDB } from '@/utils/indexedDB';
import { v4 as uuidv4 } from 'uuid';
import { audioPlayer } from '@/utils/audioPlayer';
import { useSerialPort } from '@/hooks/useSerialPort';

const { currentRoute } = useRouter();
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const resourceDialogRef = ref<InstanceType<typeof ResourceDialog>>();
const sfcInputRef = ref();
const queryFormRef = ref<ElFormInstance>();

const resultMessage = ref('');
const resultStatus = ref(false);
const frontendMessage = ref('');
const loading = ref(false);
const scanBeforeWeight = ref(true);
const sfcInput = ref('');
const podConfig = ref<{ [key: string]: any }>({});
/** 重量/残水超范围失败后保留页面；收到新重量时用于清空条码信息 */
let pendingRangeFail = false;
/** 防止串口连续上报同一条码+重量时反复自动提交 */
let lastAutoSubmitKey = '';

const steps = ref<any[]>([]);
const stepActive = ref(0);

interface FormData {
  sfc?: string;
  shopOrder?: string;
  item?: string;
  itemDesc?: string;
  dcGroup?: string;
  dcGroupRevision?: string;
  actualWeight?: string;
  weightUnit?: string;
  lowLimit?: string | number;
  hightLimit?: string | number;
  beforeWeight?: string | number;
  residualWater?: string | number;
  residualLowLimit?: string | number;
  residualHighLimit?: string | number;
  uuid?: string;
  itemBo?: string;
  itemGroupBo?: string;
  weightParam?: any;
  residualParam?: any;
  dcParameterBoList?: any[];
}

const formatNumber = (val: string | number | undefined | null) => {
  return formatWeightValue(val);
};

const extractDcDetailList = (dcRes: any) => {
  const detailList: any[] = [];
  const dcGroupVoList = dcRes.data?.dcGroupVoList || [];
  dcGroupVoList.forEach((group: any) => {
    (group.dcParameterVoList || []).forEach((item: any) => {
      detailList.push({
        ...item,
        dcGroup: group.dcGroup || item.dcGroup,
        dcGroupRevision: item.dcGroupRevision || group.revision,
        firstDescription: group.description
      });
    });
  });
  return detailList;
};

const calcResidualWater = () => {
  const before = parseFloat(String(formData.value.beforeWeight));
  const after = parseFloat(String(formData.value.actualWeight));
  if (isNaN(before) || isNaN(after)) {
    formData.value.residualWater = undefined;
    return;
  }
  // 残水值 =  测试后重 - 测试前重
  formData.value.residualWater = formatWeightValue(after - before);
};

const formData = ref<FormData>({});

interface HistoryRow {
  timestamp: string;
  uuid: string;
  sfc: string;
  actualWeight: string;
  lowLimit: string | number;
  hightLimit: string | number;
  beforeWeight?: string | number;
  residualWater?: string | number;
  residualLowLimit?: string | number;
  residualHighLimit?: string | number;
  result: 'PASS' | 'FAIL' | 'PENDING';
  itemDesc: string;
  item: string;
}

const historyData = ref<HistoryRow[]>([]);
/** 历史明细展开状态，默认收起 */
const historyExpanded = ref(false);

const latestHistoryRow = computed(() => {
  const list = historyData.value;
  return list.length ? list[list.length - 1] : null;
});

const pagination = ref({
  currentPage: 1,
  pageSize: 10,
  total: 0
});

/** 历史数据本地数据库：按路由隔离，仅保留近 7 天（IndexedDB） */
const HISTORY_DAYS = 7;

/** 过滤出近 HISTORY_DAYS 天的记录 */
const filterHistoryByDays = (list: HistoryRow[]) => {
  const cutoff = Date.now() - HISTORY_DAYS * 24 * 60 * 60 * 1000;
  return (list || []).filter((row: HistoryRow) => {
    const time = row.timestamp ? new Date(String(row.timestamp).replace(/-/g, '/')).getTime() : 0;
    return Number.isFinite(time) && time >= cutoff;
  });
};

const historyStoreKey = () => currentRoute.value.fullPath;

const loadHistoryFromDb = async () => {
  try {
    const list = (await weightHistoryDB.get<HistoryRow[]>(historyStoreKey())) || [];
    return filterHistoryByDays(list);
  } catch (e) {
    return [];
  }
};

const saveHistoryToDb = () => {
  try {
    void weightHistoryDB.set(historyStoreKey(), filterHistoryByDays(historyData.value));
  } catch (e) {
    // ignore
  }
};

let submitting = false;

const warnVoice = () => audioPlayer.playWarning();
const successVoice = () => audioPlayer.playSuccess();

const focusSfcInput = async () => {
  await nextTick();
  const input = sfcInputRef.value;
  if (input?.focus) {
    input.focus();
    input.select?.();
  }
};

const clearFormData = () => {
  pendingRangeFail = false;
  lastAutoSubmitKey = '';
  formData.value = {};
  steps.value = [];
  stepActive.value = 0;
  sfcInput.value = '';
  resultMessage.value = '';
  resultStatus.value = false;
  void focusSfcInput();
};

const RESOURCE_TYPE = 'WGT-AF';

const openResourceDialog = () => {
  resourceDialogRef.value.openDialog({ resourceType: RESOURCE_TYPE });
};

const resourceCallBack = (data: any) => {
  podConfig.value.resource = data.resrce;
  podConfig.value.resourceDesc = data.description;
  saveResourceToLocalStorage({
    resource: data.resrce,
    resourceDesc: data.description,
    resourceType: RESOURCE_TYPE
  });
};

const clearSelection = (type: string) => {
  podConfig.value[type] = '';
  switch (type) {
    case 'resource':
      removeResourceInLocalStorage();
      break;
    case 'operation':
      removeOperationInLocalStorage();
      break;
  }
};

const findPodConfig = () => {
  const resourceCacheObj = getResourceFromLocalStorage();
  if (resourceCacheObj) {
    const { resource, resourceDesc } = resourceCacheObj;
    podConfig.value.resource = resource;
    podConfig.value.resourceDesc = resourceDesc;
  }

  const resOperationObj = getOperationFromLocalStorage();
  if (resOperationObj) {
    const { operation, operationDesc } = resOperationObj;
    podConfig.value.operation = operation;
    podConfig.value.operationDesc = operationDesc;
  }
};

const saveResourceToLocalStorage = (resourceObj: ResourceObj) => {
  const localResource = localStorage.getItem('workPanelResource');
  const preObj = JSON.parse(localResource || '{}');
  const currentObj = {
    ...preObj,
    [currentRoute.value.fullPath]: resourceObj
  };
  localStorage.setItem('workPanelResource', JSON.stringify(currentObj));
};

const getResourceFromLocalStorage = () => {
  const localResource = localStorage.getItem('workPanelResource');
  return localResource ? JSON.parse(localResource)[currentRoute.value.fullPath] : null;
};

const removeResourceInLocalStorage = () => {
  saveResourceToLocalStorage(null);
};

const saveOperationToLocalStorage = (operationObj: OperationObj) => {
  const localOperation = localStorage.getItem('workPanelOperation');
  const preObj = JSON.parse(localOperation || '{}');
  const currentObj = {
    ...preObj,
    [currentRoute.value.fullPath]: operationObj
  };
  localStorage.setItem('workPanelOperation', JSON.stringify(currentObj));
};

const getOperationFromLocalStorage = () => {
  const localOperation = localStorage.getItem('workPanelOperation');
  return localOperation ? JSON.parse(localOperation)[currentRoute.value.fullPath] : null;
};

const removeOperationInLocalStorage = () => {
  saveOperationToLocalStorage(null);
};

const SCAN_WEIGHT_AFTER_KEY = 'workPanelTestAfterWeight';
const loadScanBeforeWeight = () => {
  try {
    const cache = JSON.parse(localStorage.getItem(SCAN_WEIGHT_AFTER_KEY) || '{}');
    if (typeof cache[currentRoute.value.fullPath] === 'boolean') {
      scanBeforeWeight.value = cache[currentRoute.value.fullPath];
    }
  } catch (e) {
    // ignore
  }
};
const saveScanBeforeWeight = () => {
  const cache = JSON.parse(localStorage.getItem(SCAN_WEIGHT_AFTER_KEY) || '{}');
  cache[currentRoute.value.fullPath] = scanBeforeWeight.value;
  localStorage.setItem(SCAN_WEIGHT_AFTER_KEY, JSON.stringify(cache));
};
watch(scanBeforeWeight, () => {
  saveScanBeforeWeight();
  // 开关切换时清空真实重量，避免模式切换后沿用旧读数
  formData.value.actualWeight = undefined;
  formData.value.weightUnit = undefined;
  formData.value.residualWater = undefined;
  lastAutoSubmitKey = '';
  frontendMessage.value = '';
});

const isApiSuccess = (res: any) => res?.code === 200 || res?.success === true;

/** 扫描条码后查询工单信息与数据收集组 */
const handleSfcEnter = async () => {
  const sfc = (sfcInput.value || '').trim();
  sfcInput.value = sfc;
  frontendMessage.value = '';
  resultMessage.value = '';
  resultStatus.value = true;
  pendingRangeFail = false;
  lastAutoSubmitKey = '';
  // 开始新的扫描：清空上次条码的排队步骤与采集属性，避免残留旧值
  steps.value = [];
  stepActive.value = 0;
  // 先扫码后称重：扫描新条码时自动清空上次重量，等待重新称重
  if (scanBeforeWeight.value) {
    formData.value.actualWeight = undefined;
    formData.value.weightUnit = undefined;
  }
  formData.value.sfc = undefined;
  formData.value.shopOrder = undefined;
  formData.value.item = undefined;
  formData.value.itemDesc = undefined;
  formData.value.dcGroup = undefined;
  formData.value.dcGroupRevision = undefined;
  formData.value.lowLimit = undefined;
  formData.value.hightLimit = undefined;
  formData.value.dcParameterBoList = [];
  formData.value.uuid = undefined;
  formData.value.itemBo = undefined;
  formData.value.itemGroupBo = undefined;
  formData.value.beforeWeight = undefined;
  formData.value.residualWater = undefined;
  formData.value.residualLowLimit = undefined;
  formData.value.residualHighLimit = undefined;
  formData.value.weightParam = undefined;
  formData.value.residualParam = undefined;

  if (!podConfig.value.operation) {
    resultMessage.value = '请选择对应的工序';
    resultStatus.value = false;
    warnVoice();
    return;
  }
  if (!podConfig.value.resource) {
    resultMessage.value = '请选择对应的资源';
    resultStatus.value = false;
    warnVoice();
    return;
  }
  if (!sfc) {
    resultMessage.value = '请输入产品条码';
    resultStatus.value = false;
    warnVoice();
    return;
  }
  if (!isConnected.value) {
    resultMessage.value = '串口未连接，请先打开串口';
    resultStatus.value = false;
    warnVoice();
    return;
  }

  loading.value = true;
  try {
    const queueRes: any = await querySfcQueueInfo({ sfc }).catch((e) => {
      resultMessage.value = e?.msg || e?.message || '条码查询失败';
      resultStatus.value = false;
      warnVoice();
    });
    const [processListRes, dcRes]: any[] = await Promise.all([querySfcProcessList({ sfc }).catch(() => null), queryDataCollectionBySfc({ sfc, operation: podConfig.value.operation, resource: podConfig.value.resource }).catch(() => null)]);

    const queueOk = !!queueRes && isApiSuccess(queueRes);
    const queueInfo = queueOk ? queueRes.data || {} : {};
    const dcOk = !!dcRes && isApiSuccess(dcRes);

    // 有结果后先都赋值：队列头部（工单号/产品编码/产品描述/条码）
    formData.value.sfc = queueInfo.sfc || sfc;
    formData.value.shopOrder = queueInfo.shopOrder;
    formData.value.item = queueInfo.item;
    formData.value.itemDesc = queueInfo.itemDesc;
    formData.value.beforeWeight = undefined;
    const keepWeight = !scanBeforeWeight.value && !!formData.value.actualWeight;
    if (!keepWeight) {
      formData.value.actualWeight = undefined;
      formData.value.weightUnit = undefined;
      formData.value.residualWater = undefined;
    }
    formData.value.uuid = undefined;

    // 工艺路线排队步骤（接口异常时保持空）
    steps.value = processListRes?.data || [];
    let stepIndex = steps.value.findIndex((item: any) => parseInt(item.qtyInQueue) === 1);
    if (stepIndex === -1) {
      stepIndex = steps.value.length;
    }
    stepActive.value = stepIndex;

    // 数据收集参数（成功才赋值，失败保持空）
    if (dcOk) {
      formData.value.itemBo = dcRes.data?.itemBo;
      formData.value.itemGroupBo = dcRes.data?.itemGroupBo;

      const detailList = extractDcDetailList(dcRes);
      const weightParam = detailList.length ? findWeightDcParameter(detailList) : undefined;
      const residualParam = findResidualDcParameter(detailList);
      formData.value.weightParam = weightParam;
      formData.value.residualParam = residualParam;

      if (weightParam) {
        formData.value.dcGroup = weightParam.dcGroup || (weightParam.dcGroupAndRevision || '').split('/')[0] || '';
        formData.value.dcGroupRevision = weightParam.dcGroupRevision;
        formData.value.lowLimit = weightParam.minValue;
        formData.value.hightLimit = weightParam.maxValue;
        formData.value.residualLowLimit = residualParam?.minValue;
        formData.value.residualHighLimit = residualParam?.maxValue;
        formData.value.dcParameterBoList = detailList;
        formData.value.weightUnit = weightParam.units || '';
      } else {
        formData.value.dcParameterBoList = [];
      }

      // 测试前重量由后端在 WGT-AF 查询时一并返回
      const beforeWeight = dcRes.data?.beforeWeight;
      formData.value.beforeWeight = beforeWeight === null || beforeWeight === undefined || beforeWeight === '' ? undefined : formatWeightValue(beforeWeight);
    }

    if (queueInfo.status === 'DONE') {
      resultMessage.value = `条码${formData.value.sfc || sfc}已完工`;
      resultStatus.value = false;
      warnVoice();
      return;
    }

    if (queueInfo.operation && podConfig.value.operation && queueInfo.operation !== podConfig.value.operation) {
      const queueOpDesc = queueInfo.operationDesc ? `（${queueInfo.operationDesc}）` : '';
      const currentOp = podConfig.value.operation;
      const currentOpDesc = podConfig.value.operationDesc ? `(${podConfig.value.operationDesc})` : '';
      resultMessage.value = `条码${formData.value.sfc || sfc}当前排队工序为：${queueInfo.operation}${queueOpDesc}，与当前工序${currentOp}${currentOpDesc}不一致`;
      resultStatus.value = false;
      warnVoice();
      return;
    }

    if (!dcRes) {
      resultMessage.value = '数据收集组查询异常，请检查数据收集参数';
      resultStatus.value = false;
      warnVoice();
      return;
    }
    if (!dcOk) {
      resultMessage.value = dcRes?.msg || dcRes?.message || '数据收集组查询失败';
      resultStatus.value = false;
      warnVoice();
      return;
    }
    if (!(formData.value.dcParameterBoList || []).length) {
      resultMessage.value = '数据收集参数列表为空，请联系QE维护资料';
      resultStatus.value = false;
      warnVoice();
      return;
    }

    // 测试前重量必须存在（测试后称重依赖）
    if (formData.value.beforeWeight === undefined || formData.value.beforeWeight === null || formData.value.beforeWeight === '') {
      resultMessage.value = '未获取到测试前重量，请确认已完成测试前称重';
      resultStatus.value = false;
      warnVoice();
      return;
    }

    sfcInput.value = '';
    if (formData.value.actualWeight) {
      resultMessage.value = '条码校验成功，正在上传';
      resultStatus.value = true;
      await submitForm(true);
    } else {
      resultMessage.value = '';
      resultStatus.value = true;
    }
  } catch (error: any) {
    resultMessage.value = error?.message || '条码处理失败';
    resultStatus.value = false;
    warnVoice();
  } finally {
    loading.value = false;
    void focusSfcInput();
  }
};

const pushHistory = (result: HistoryRow['result']) => {
  const uuid = formData.value.uuid || uuidv4();
  historyData.value.push({
    timestamp: parseTime(new Date(), '{y}-{m}-{d} {h}:{i}:{s}'),
    uuid,
    sfc: formData.value.sfc || '',
    actualWeight: formData.value.actualWeight || '',
    lowLimit: formData.value.lowLimit ?? '',
    hightLimit: formData.value.hightLimit ?? '',
    beforeWeight: formData.value.beforeWeight ?? '',
    residualWater: formData.value.residualWater ?? '',
    residualLowLimit: formData.value.residualLowLimit ?? '',
    residualHighLimit: formData.value.residualHighLimit ?? '',
    result,
    itemDesc: formData.value.itemDesc || '',
    item: formData.value.item || ''
  });
  pagination.value.total = historyData.value.length;
  saveHistoryToDb();
  return uuid;
};

const validateBeforeSubmit = () => {
  resultStatus.value = true;
  resultMessage.value = '';

  if (!podConfig.value.operation) {
    resultMessage.value = '请选择对应的工序';
    resultStatus.value = false;
    return false;
  }
  if (!podConfig.value.resource) {
    resultMessage.value = '请选择对应的资源';
    resultStatus.value = false;
    return false;
  }
  if (!formData.value.sfc) {
    resultMessage.value = '请先扫描产品条码';
    resultStatus.value = false;
    return false;
  }
  if (!(formData.value.dcParameterBoList || []).length) {
    resultMessage.value = '未获取到数据收集组，请联系QE维护资料';
    resultStatus.value = false;
    return false;
  }
  if (!formData.value.actualWeight) {
    resultMessage.value = '未获取到重量数据，请检查电子秤是否正常';
    resultStatus.value = false;
    return false;
  }
  if (formData.value.beforeWeight === undefined || formData.value.beforeWeight === null || formData.value.beforeWeight === '') {
    resultMessage.value = '未获取到测试前重量，请确认已完成测试前称重';
    resultStatus.value = false;
    return false;
  }

  calcResidualWater();

  const actualWeight = parseFloat(String(formData.value.actualWeight));
  const lowLimit = parseFloat(String(formData.value.lowLimit));
  const highLimit = parseFloat(String(formData.value.hightLimit));

  if (!isNaN(actualWeight) && !isNaN(lowLimit) && !isNaN(highLimit)) {
    if (actualWeight < lowLimit || actualWeight > highLimit) {
      resultMessage.value = `条码${formData.value.sfc || ''} 重量${actualWeight}超出范围[${lowLimit}~${highLimit}]`;
      resultStatus.value = false;
      pendingRangeFail = true;
      return false;
    }
  }

  const residualWater = parseFloat(String(formData.value.residualWater));
  const residualLow = parseFloat(String(formData.value.residualLowLimit));
  const residualHigh = parseFloat(String(formData.value.residualHighLimit));
  if (!isNaN(residualWater) && !isNaN(residualLow) && !isNaN(residualHigh)) {
    if (residualWater < residualLow || residualWater > residualHigh) {
      resultMessage.value = `条码${formData.value.sfc || ''} 残水值${residualWater}超出范围[${residualLow}~${residualHigh}]`;
      resultStatus.value = false;
      pendingRangeFail = true;
      return false;
    }
  }
  return true;
};

/** 清空条码及相关列表属性（超范围后收到新重量时调用） */
const clearBarcodeInfo = () => {
  formData.value.sfc = undefined;
  formData.value.shopOrder = undefined;
  formData.value.item = undefined;
  formData.value.itemDesc = undefined;
  formData.value.dcGroup = undefined;
  formData.value.dcGroupRevision = undefined;
  formData.value.lowLimit = undefined;
  formData.value.hightLimit = undefined;
  formData.value.beforeWeight = undefined;
  formData.value.residualWater = undefined;
  formData.value.residualLowLimit = undefined;
  formData.value.residualHighLimit = undefined;
  formData.value.weightParam = undefined;
  formData.value.residualParam = undefined;
  formData.value.dcParameterBoList = [];
  formData.value.uuid = undefined;
  formData.value.itemBo = undefined;
  formData.value.itemGroupBo = undefined;
  steps.value = [];
  stepActive.value = 0;
  sfcInput.value = '';
};

const resetAfterCycle = (clearForm = true) => {
  const msg = resultMessage.value;
  const status = resultStatus.value;
  if (clearForm) {
    // 仅提交成功后清空页面属性；失败时保留供比对数量
    pendingRangeFail = false;
    lastAutoSubmitKey = '';
    formData.value = {};
    steps.value = [];
    stepActive.value = 0;
  }
  // 失败时保留页面属性；串口同读数仍会更新重量，但不重复自动提交
  sfcInput.value = '';
  resultMessage.value = msg;
  resultStatus.value = status;
};

const submitForm = async (_auto = false) => {
  if (submitting) {
    return;
  }
  if (!validateBeforeSubmit()) {
    pushHistory('FAIL');
    warnVoice();
    // 校验失败保留页面属性，方便比对数量
    resetAfterCycle(false);
    void focusSfcInput();
    return;
  }

  submitting = true;
  loading.value = true;
  try {
    calcResidualWater();
    const sourceList = formData.value.dcParameterBoList || [];
    const weightDetail = formData.value.weightParam || findWeightDcParameter(sourceList);
    const residualDetail = formData.value.residualParam;
    const weightValue = formatWeightValue(formData.value.actualWeight);
    const residualValue = formatWeightValue(formData.value.residualWater);
    const detailList = sourceList.map((item: any) => {
      let actualValue = item.actualValue;
      if (item === weightDetail || item.handle === weightDetail?.handle) {
        actualValue = weightValue;
      } else if (residualDetail && (item === residualDetail || item.handle === residualDetail?.handle)) {
        actualValue = residualValue;
      }
      return {
        ...item,
        actualValue
      };
    });

    const payload = buildDataCollectPassPayload(
      {
        sfc: formData.value.sfc,
        shopOrder: formData.value.shopOrder,
        operation: podConfig.value.operation,
        resource: podConfig.value.resource,
        itemBo: formData.value.itemBo,
        itemGroupBo: formData.value.itemGroupBo
      },
      detailList
    );
    if (!(payload.dcParameterBoList || []).length) {
      resultMessage.value = '数据收集参数实际值不能为空';
      resultStatus.value = false;
      pushHistory('FAIL');
      warnVoice();
      resetAfterCycle(false);
      return;
    }

    const res: any = await dataCollectPassSfc(payload);

    if (isApiSuccess(res)) {
      pushHistory('PASS');
      resultStatus.value = true;
      resultMessage.value = `条码${formData.value.sfc || ''}${res.msg || res.message || '数据上传成功'}`;
      successVoice();
      resetAfterCycle(true);
    } else {
      pushHistory('FAIL');
      resultMessage.value = `条码${formData.value.sfc || ''}${res.msg || res.message || '数据上传失败'}`;
      resultStatus.value = false;
      warnVoice();
      resetAfterCycle(false);
    }
  } catch (error: any) {
    pushHistory('FAIL');
    resultMessage.value = error?.message || '数据上传失败';
    resultStatus.value = false;
    warnVoice();
    resetAfterCycle(false);
  } finally {
    loading.value = false;
    submitting = false;
    void focusSfcInput();
  }
};

const processDataPacket = (packet: string) => {
  let processedWeight: string;
  let unit = '';
  const trimmedData = packet.trim();

  if (trimmedData.startsWith('=')) {
    const reversedStr = trimmedData.split('').reverse().join('');
    processedWeight = reversedStr.replace(/[=+\s]/g, '');
  } else {
    processedWeight = trimmedData.replace(/[a-z\s]/g, '');
    unit = trimmedData.replace(/[^a-zA-Z]/g, '');
  }

  if (processedWeight && !isNaN(Number(processedWeight))) {
    processedWeight = formatWeightValue(processedWeight);
  }

  // 超范围失败后：仅当收到与当前不同的新重量时，才清空条码列表信息
  if (pendingRangeFail && String(processedWeight) !== String(formData.value.actualWeight ?? '')) {
    pendingRangeFail = false;
    clearBarcodeInfo();
    lastAutoSubmitKey = '';
  }

  if (scanBeforeWeight.value && !formData.value.sfc) {
    // 先扫码再称重开启时收到重量：清空残留读数，避免未扫码却展示重量
    formData.value.actualWeight = undefined;
    formData.value.weightUnit = undefined;
    formData.value.residualWater = undefined;
    frontendMessage.value = '请先扫描条码再称重';
    return;
  }

  // 每次串口数据都更新实际重量
  formData.value.actualWeight = processedWeight;
  formData.value.weightUnit = unit || formData.value.weightUnit;
  formData.value.uuid = uuidv4();
  calcResidualWater();

  if (formData.value.sfc && processedWeight) {
    const submitKey = `${formData.value.sfc}::${processedWeight}`;
    // 同一条码+同一重量不重复自动提交（串口可能连续上报）
    if (submitKey !== lastAutoSubmitKey) {
      lastAutoSubmitKey = submitKey;
      submitForm(true);
    }
  }
};

const { isConnected, connecting, handleConnect, disconnect, checkBrowserSupport, setupListeners, teardownListeners } = useSerialPort(processDataPacket);

const paginatedHistoryData = computed(() => {
  const start = (pagination.value.currentPage - 1) * pagination.value.pageSize;
  const end = start + pagination.value.pageSize;
  return historyData.value.slice().reverse().slice(start, end);
});

const handleSizeChange = (val: number) => {
  pagination.value.pageSize = val;
  pagination.value.currentPage = 1;
};

const handleCurrentChange = (val: number) => {
  pagination.value.currentPage = val;
};

const clearHistoryData = () => {
  historyData.value = [];
  pagination.value.total = 0;
  pagination.value.currentPage = 1;
  void weightHistoryDB.remove(historyStoreKey());
};

onMounted(() => {
  const routerPath = currentRoute.value.fullPath;
  const lastSegment = routerPath.split('/').pop();
  const resOperationObj = getOperationFromLocalStorage();
  if (!resOperationObj) {
    if (lastSegment === 'WGT-AF' || lastSegment === 'weight-after') {
      saveOperationToLocalStorage({
        operation: 'WGT-AF',
        operationDesc: translateMessage('mes.auto.postTestWeighing_e17c2b')
      });
    }
  }

  findPodConfig();
  loadScanBeforeWeight();
  loadHistoryFromDb().then((list) => {
    historyData.value = list;
    pagination.value.total = list.length;
  });
  disconnect(true);
  checkBrowserSupport();
  setupListeners();
  void focusSfcInput();
});

onBeforeUnmount(async () => {
  await teardownListeners();
});
</script>

<style scoped lang="scss">
@use '../styles/latest-history-summary.scss';
@use '../styles/weight-toolbar.scss';

.dashed-blue-btn.text-ellipsis {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dashed-blue-btn {
  border: 1px dashed #3b82f6 !important;
  color: #3b82f6 !important;
  background-color: rgba(59, 130, 246, 0.05) !important;
  justify-content: flex-start;
  user-select: text !important;
}

.dashed-blue-btn:hover {
  border-color: #2563eb !important;
  color: #2563eb !important;
  background-color: rgba(59, 130, 246, 0.1) !important;
}

.highlight-field {
  background-color: #fff8dc !important;
  border-color: #e6c35c !important;
  color: #92400e !important;
}

.serial-debugger {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.history-card :deep(.el-card__body) {
  padding: 0;
}

.history-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.history-header-left {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  user-select: none;
}

.history-collapse-icon {
  font-size: 14px;
  color: var(--el-text-color-secondary);
  transition: transform 0.2s;
}

.history-collapse-icon.is-expanded {
  transform: rotate(90deg);
}

.history-header-title {
  font-size: 14px;
  font-weight: 600;
}

.history-card-body {
  padding: 0 0 12px;
}

.mode-chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 32px;
  margin-left: 4px;
  padding: 0 10px 0 8px;
  border: 1px solid var(--el-border-color);
  border-radius: 6px;
  background: var(--el-fill-color-blank);
  cursor: pointer;
  user-select: none;
  color: var(--el-text-color-regular);
  transition:
    border-color 0.15s ease,
    background-color 0.15s ease,
    color 0.15s ease;
}

.mode-chip.is-on {
  border-color: #93c5fd;
  background: #eff6ff;
  color: #1d4ed8;
}

.mode-chip-flow {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  font-weight: 500;
  line-height: 1;
}

.mode-chip-n {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  font-size: 11px;
  font-weight: 700;
  background: #e5e7eb;
  color: #4b5563;
}

.mode-chip.is-on .mode-chip-n {
  background: #3b82f6;
  color: #fff;
}

.mode-chip-arrow {
  margin: 0 2px;
  color: #9ca3af;
}

.mode-chip.is-on .mode-chip-arrow {
  color: #60a5fa;
}

.mode-chip :deep(.el-checkbox) {
  height: auto;
  margin-right: 0;
}

.mode-chip :deep(.el-checkbox__label) {
  display: none;
}

.text-white {
  color: white !important;
}
</style>
