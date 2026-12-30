<template>
  <div class="p-2 iqc-documents-page">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" inline label-width="auto">
            <el-form-item :label="$t('common.fields.inspectionOrderNumber')" prop="inspectionNumber">
              <el-input v-model="queryParams.inspectionNumber" clearable :placeholder="$t('common.message.enter', { field: $t('common.fields.inspectionOrderNumber') })" @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.materialCode')" prop="materialNumber">
              <el-input v-model="queryParams.materialNumber" clearable :placeholder="$t('common.message.enter', { field: $t('common.fields.materialCode') })" @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.supplier')" prop="supplierName">
              <el-input v-model="queryParams.supplierName" clearable :placeholder="$t('qms.auto.nameOrKeyword_4a5869')" @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('qms.auto.iqcResults_87c4eb')" prop="iqcResult">
              <el-input v-model="queryParams.iqcResult" clearable :placeholder="$t('qms.auto.judgmentResult_4b7cb7')" @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('qms.iqcDocuments.inspectionTime')">
              <el-date-picker v-model="inspectionTimeRange" type="datetimerange" value-format="YYYY-MM-DD HH:mm:ss" range-separator="-" :start-placeholder="$t('qms.auto.start_79cc87')" :end-placeholder="$t('qms.auto.end_76b988')" />
            </el-form-item>
            <el-form-item :label="$t('qms.common.pushStatus')" prop="pushStatus">
              <el-select v-model="queryParams.pushStatus" clearable :placeholder="$t('common.fields.all')" style="width: 130px">
                <el-option v-for="item in pushStatusOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleQuery">{{ $t('common.fields.search') }}</el-button>
              <el-button icon="Refresh" @click="resetQuery">{{ $t('common.action.reset') }}</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </div>
    </transition>

    <el-card shadow="never">
      <template #header>
        <el-row :gutter="10" class="mb8">
          <right-toolbar v-model:show-search="showSearch" @query-table="getList" />
        </el-row>
      </template>

      <el-table v-loading="loading" :data="documentList" border stripe>
        <el-table-column :label="$t('common.fields.inspectionOrderNumber')" prop="inspectionNumber" fixed="left" min-width="155" show-overflow-tooltip>
          <template #default="{ row }">
            <el-button v-hasPermi="['qms:iqcDocument:query']" link type="primary" @click="handleDetail(row)">
              {{ display(row.inspectionNumber) }}
            </el-button>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.materialCode')" prop="materialNumber" min-width="130" show-overflow-tooltip />
        <el-table-column :label="$t('common.fields.materialName')" prop="materialName" min-width="160" show-overflow-tooltip />
        <el-table-column :label="$t('common.fields.supplier')" prop="supplierName" min-width="150" show-overflow-tooltip />
        <el-table-column :label="$t('qms.auto.quantityOfIncomingMaterials_e16903')" prop="incomingQty" min-width="100" align="right" />
        <el-table-column :label="$t('qms.iqcDocuments.inspectionTime')" prop="inspectionTime" min-width="170" />
        <el-table-column :label="$t('qms.auto.iqcDetermination_09b669')" prop="iqcResult" min-width="100" show-overflow-tooltip />
        <el-table-column :label="$t('common.fields.sampleQuantity')" prop="sampleQty" min-width="100" align="right" />
        <el-table-column :label="$t('qms.common.systemPlant')" prop="factoryName" min-width="140" show-overflow-tooltip />
        <el-table-column :label="$t('qms.common.oemPlant')" prop="oemFactoryName" min-width="150" show-overflow-tooltip />
        <el-table-column :label="$t('qms.auto.sourceUniqueKey_238d2a')" prop="sourceUniqueKey" min-width="140" show-overflow-tooltip />
        <el-table-column :label="$t('qms.common.pushStatus')" prop="pushStatus" min-width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="pushStatusMeta(row.pushStatus).type">{{ pushStatusMeta(row.pushStatus).label }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.label.operations')" fixed="right" width="90" align="center">
          <template #default="{ row }">
            <el-button v-hasPermi="['qms:iqcDocument:query']" link type="primary" @click="handleDetail(row)">{{ $t('common.fields.details') }}</el-button>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>

    <el-drawer v-model="detailVisible" :title="$t('qms.auto.inspectionDocumentDetails_751dcf')" size="92%" destroy-on-close class="iqc-detail-drawer">
      <div v-loading="detailLoading" class="detail-content">
        <template v-if="detail.id">
          <section class="detail-section">
            <div class="section-title">{{ $t('common.label.basicInformation') }}</div>
            <el-descriptions :column="3" border>
              <el-descriptions-item :label="$t('common.fields.inspectionOrderNumber')">{{ display(detail.inspectionNumber) }}</el-descriptions-item>
              <el-descriptions-item :label="$t('common.fields.supplierCodeField')">{{ display(detail.supplierCode) }}</el-descriptions-item>
              <el-descriptions-item :label="$t('common.fields.supplierName')">{{ display(detail.supplierName) }}</el-descriptions-item>
              <el-descriptions-item :label="$t('common.fields.materialCode')">{{ display(detail.materialNumber) }}</el-descriptions-item>
              <el-descriptions-item :label="$t('common.fields.materialName')" :span="2">{{ display(detail.materialName) }}</el-descriptions-item>
              <el-descriptions-item :label="$t('qms.auto.quantityOfIncomingMaterials_e16903')">{{ display(detail.incomingQty) }}</el-descriptions-item>
              <el-descriptions-item :label="$t('qms.iqcDocuments.inspectionTime')">{{ display(detail.inspectionTime) }}</el-descriptions-item>
              <el-descriptions-item :label="$t('qms.auto.iqcDetermination_09b669')">{{ display(detail.iqcResult) }}</el-descriptions-item>
              <el-descriptions-item :label="$t('qms.auto.exemptionFromInspectionMark_15a0ac')">{{ display(detail.exemptFlag) }}</el-descriptions-item>
              <el-descriptions-item :label="$t('common.fields.sampleQuantity')">{{ display(detail.sampleQty) }}</el-descriptions-item>
              <el-descriptions-item :label="$t('qms.auto.qualifiedSampling_3b78f9')">{{ display(detail.qualifiedSampleQty) }}</el-descriptions-item>
              <el-descriptions-item :label="$t('qms.auto.nonconformingSample_200753')">{{ display(detail.unqualifiedSampleQty) }}</el-descriptions-item>
              <el-descriptions-item :label="$t('qms.common.systemPlant')">{{ joinCodeName(detail.factoryCode, detail.factoryName) }}</el-descriptions-item>
              <el-descriptions-item :label="$t('qms.common.oemPlant')">{{ joinCodeName(detail.oemFactoryCode, detail.oemFactoryName) }}</el-descriptions-item>
              <el-descriptions-item :label="$t('qms.auto.dataSource_1f6f90')">{{ display(detail.dataSource) }}</el-descriptions-item>
              <el-descriptions-item :label="$t('qms.auto.sourceDocumentNumber_c14afa')">{{ display(detail.sourceBillNo) }}</el-descriptions-item>
              <el-descriptions-item :label="$t('qms.auto.sourceUniqueKey_238d2a')">{{ display(detail.sourceUniqueKey) }}</el-descriptions-item>
            </el-descriptions>
          </section>

          <section class="detail-section">
            <el-tabs v-model="activeTab" class="detail-tabs">
              <el-tab-pane :label="$t('qms.auto.inspectionReport_5b6639')" name="regular">
                <el-table :data="detail.regularItems || []" border stripe :empty-text="$t('qms.auto.noQualitativeInspectionDetails_45fcd2')">
                  <el-table-column :label="$t('common.fields.sequenceNumber')" prop="serialNumber" width="70" align="center" />
                  <el-table-column :label="$t('qms.common.inspectionItem')" prop="inspectionItem" min-width="140" show-overflow-tooltip />
                  <el-table-column :label="$t('qms.auto.inspectionType_14dff5')" prop="inspectionType" width="110" show-overflow-tooltip />
                  <el-table-column :label="$t('qms.auto.inspectionResults_a48256')" prop="inspectionResult" width="100" />
                  <el-table-column :label="$t('common.label.inspectedQuantity')" prop="inspectionQty" width="100" align="right" />
                  <el-table-column :label="$t('qms.common.rejectedQuantity')" prop="unqualifiedQty" width="110" align="right" />
                </el-table>
              </el-tab-pane>
              <el-tab-pane :label="$t('qms.auto.criticalDimensions_b60fd9')" name="dim">
                <el-table :data="detail.dimItems || []" border stripe :empty-text="$t('qms.auto.noQuantitativeInspectionDetails_fe5aae')">
                  <el-table-column :label="$t('common.fields.sequenceNumber')" prop="serialNumber" width="70" align="center" fixed="left" />
                  <el-table-column :label="$t('qms.auto.measurementItem_88d256')" prop="measureItem" min-width="120" show-overflow-tooltip />
                  <el-table-column :label="$t('qms.auto.standardValue_b5132c')" prop="standardValue" width="100" />
                  <el-table-column :label="$t('common.label.upperLimit')" prop="upperLimit" width="90" />
                  <el-table-column :label="$t('common.label.lowerLimit')" prop="lowerLimit" width="90" />
                  <el-table-column :label="$t('qms.auto.criticalDimensions_b60fd9')" prop="criticalFlag" width="90" />
                  <el-table-column v-for="col in measureColumnLabels" :key="col.key" :label="col.label" min-width="100" align="center">
                    <template #default="{ row }">{{ measureCell(row, col.index) }}</template>
                  </el-table-column>
                  <el-table-column :label="$t('qms.auto.inspectionResults_a48256')" prop="inspectionResult" width="100" fixed="right" />
                </el-table>
              </el-tab-pane>
              <el-tab-pane :label="$t('qms.auto.archivePushNotification_73359c')" name="push">
                <el-descriptions :column="2" border>
                  <el-descriptions-item :label="$t('qms.common.pushStatus')">
                    <el-tag :type="pushStatusMeta(detail.pushStatus).type">{{ pushStatusMeta(detail.pushStatus).label }}</el-tag>
                  </el-descriptions-item>
                  <el-descriptions-item :label="$t('qms.auto.pushTime_e79af7')">{{ display(detail.pushTime) }}</el-descriptions-item>
                  <el-descriptions-item :label="$t('qms.auto.archivingTime_7ac470')">{{ display(detail.createTime) }}</el-descriptions-item>
                  <el-descriptions-item :label="$t('qms.auto.documentStage_342719')">{{ display(detail.docPhase) }}</el-descriptions-item>
                  <el-descriptions-item :label="$t('qms.auto.pushNotification_773d06')" :span="2">
                    <pre class="push-message">{{ display(detail.pushMessage) }}</pre>
                  </el-descriptions-item>
                </el-descriptions>
              </el-tab-pane>
              <el-tab-pane :label="$t('qms.auto.reviewProcess_e3b833')" name="review" disabled />
              <el-tab-pane :label="$t('qms.auto.materialDrawings_fb5d1b')" name="drawing" disabled />
              <el-tab-pane :label="$t('qms.auto.inspectionStandard_864b29')" name="standard" disabled />
              <el-tab-pane :label="$t('qms.auto.sampleConfirmationForm_830db4')" name="sample" disabled />
              <el-tab-pane :label="$t('qms.auto.sampleImages_fa4727')" name="photo" disabled />
              <el-tab-pane :label="$t('qms.auto.pastExceptionRecords_263cfb')" name="exception" disabled />
            </el-tabs>
            <p class="tab-hint">{{ $t('qms.auto.theGrayTabIndicates_08ab93') }}</p>
          </section>
        </template>
      </div>
    </el-drawer>
  </div>
</template>

<script setup name="QmsIqcDocuments" lang="ts">
import { translateMessage } from '@/utils/i18n';
import { getIqcDocument, listIqcDocument } from '@/api/qms/iqcDocument';
import type { QmsIqcDocumentDetailVO, QmsIqcDocumentDimVO, QmsIqcDocumentQuery, QmsIqcDocumentVO } from '@/api/qms/iqcDocument/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const pushStatusOptions = [
  { value: '0', label: translateMessage('qms.auto.pendingPush_f7efc0'), type: 'info' },
  { value: '1', label: translateMessage('common.label.success'), type: 'success' },
  { value: '2', label: translateMessage('common.label.failed'), type: 'danger' }
] as const;

const loading = ref(false);
const showSearch = ref(true);
const total = ref(0);
const documentList = ref<QmsIqcDocumentVO[]>([]);
const queryFormRef = ref<ElFormInstance>();
const inspectionTimeRange = ref<[DateModelType, DateModelType]>(['', '']);
const detailVisible = ref(false);
const detailLoading = ref(false);
const detail = ref<QmsIqcDocumentDetailVO>({ id: '' });
const activeTab = ref('regular');

const queryParams = ref<QmsIqcDocumentQuery>({
  pageNum: 1,
  pageSize: 20,
  docPhase: 'COMPLETED',
  inspectionNumber: undefined,
  materialNumber: undefined,
  supplierName: undefined,
  iqcResult: undefined,
  pushStatus: undefined
});

const display = (value: unknown) => (value === null || value === undefined || value === '' ? '—' : String(value));

const joinCodeName = (code?: string, name?: string) => {
  if (code && name) return `${code} / ${name}`;
  return display(code || name);
};

const pushStatusMeta = (value?: string) => {
  const item = pushStatusOptions.find((option) => option.value === value);
  return item || { label: translateMessage('qms.auto.unknown_d9c32a'), type: 'warning' as const };
};

const measureColumnLabels = computed(() => {
  const dims = detail.value.dimItems || [];
  let max = 0;
  for (const dim of dims) {
    max = Math.max(max, dim.measurements?.length || 0);
  }
  if (max === 0) {
    return [];
  }
  return Array.from({ length: max }, (_, index) => {
    const sample = dims.find((d) => d.measurements && d.measurements.length > index);
    const label = sample?.measurements?.[index]?.label;
    return {
      key: `m-${index}`,
      index,
      label: label?.trim() ? label : `尺寸${index + 1}`
    };
  });
});

const measureCell = (row: QmsIqcDocumentDimVO, index: number) => {
  const item = row.measurements?.[index];
  if (!item) {
    return '—';
  }
  return display(item.measureValue);
};

const getList = async () => {
  loading.value = true;
  try {
    const params = proxy?.addDateRange(queryParams.value, inspectionTimeRange.value, 'InspectionTime') as QmsIqcDocumentQuery;
    const response = await listIqcDocument(params);
    documentList.value = response.rows || [];
    total.value = response.total || 0;
  } finally {
    loading.value = false;
  }
};

const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
};

const resetQuery = () => {
  inspectionTimeRange.value = ['', ''];
  queryFormRef.value?.resetFields();
  queryParams.value.docPhase = 'COMPLETED';
  handleQuery();
};

const handleDetail = async (row: QmsIqcDocumentVO) => {
  detailVisible.value = true;
  detailLoading.value = true;
  activeTab.value = 'regular';
  detail.value = { id: '' };
  try {
    const response = await getIqcDocument(row.id);
    detail.value = response.data;
  } finally {
    detailLoading.value = false;
  }
};

onMounted(getList);
</script>

<style scoped lang="scss">
.iqc-documents-page :deep(.el-table th.el-table__cell) {
  color: #4b5d73;
  background: #f6f8fb;
}

.detail-content {
  min-height: 240px;
  padding: 0 4px 24px;
}

.detail-section + .detail-section {
  margin-top: 20px;
}

.section-title {
  margin-bottom: 12px;
  padding-left: 10px;
  border-left: 3px solid var(--el-color-primary);
  font-size: 15px;
  font-weight: 600;
  color: #26384d;
}

.detail-tabs :deep(.el-tabs__header) {
  margin-bottom: 12px;
}

.tab-hint {
  margin-top: 8px;
  font-size: 12px;
  color: #909399;
}

.push-message {
  max-height: 120px;
  margin: 0;
  overflow: auto;
  white-space: pre-wrap;
  word-break: break-all;
  font-family: inherit;
}
</style>
