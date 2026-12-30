<template>
  <div class="p-2 inspection-template-page">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" inline label-width="auto">
            <el-form-item :label="$t('wms.printTemplate.templateName')" prop="templateName">
              <el-input v-model="queryParams.templateName" clearable :placeholder="$t('common.validation.enterTemplateName')" @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('qms.inspectionTemplate.plantCode')" prop="factoryCode">
              <el-input v-model="queryParams.factoryCode" clearable :placeholder="$t('common.message.enter', { field: $t('qms.inspectionTemplate.plantCode') })" @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('qms.inspectionTemplate.matchType')" prop="matchType">
              <el-select v-model="queryParams.matchType" clearable :placeholder="$t('common.fields.all')" style="width: 150px">
                <el-option :label="$t('qms.inspectionTemplate.materialNumber')" value="MATERIAL_NUMBER" />
                <el-option :label="$t('qms.inspectionTemplate.materialCategory')" value="MATERIAL_TYPE" />
              </el-select>
            </el-form-item>
            <el-form-item :label="$t('qms.inspectionTemplate.materialNumber')" prop="materialNumber">
              <el-input v-model="queryParams.materialNumber" clearable :placeholder="$t('common.message.enter', { field: $t('qms.inspectionTemplate.materialNumber') })" @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('qms.inspectionTemplate.inspectionExempt')" prop="exemptFlag">
              <el-select v-model="queryParams.exemptFlag" clearable :placeholder="$t('common.fields.all')" style="width: 110px">
                <el-option :label="$t('common.label.yes')" value="1" />
                <el-option :label="$t('common.label.no')" value="0" />
              </el-select>
            </el-form-item>
            <el-form-item :label="$t('qms.inspectionTemplate.usageRules')" prop="useRule">
              <el-select v-model="queryParams.useRule" clearable :placeholder="$t('common.fields.all')" style="width: 110px">
                <el-option :label="$t('common.label.yes')" value="1" />
                <el-option :label="$t('common.label.no')" value="0" />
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

      <el-table v-loading="loading" :data="templateList" border stripe>
        <el-table-column :label="$t('wms.printTemplate.templateName')" prop="templateName" fixed="left" min-width="220" show-overflow-tooltip>
          <template #default="{ row }">
            <el-button v-hasPermi="['qms:inspectionTemplate:query']" link type="primary" @click="handleDetail(row)">
              {{ display(row.templateName) }}
            </el-button>
          </template>
        </el-table-column>
        <el-table-column :label="$t('qms.inspectionTemplate.plantCode')" prop="factoryCode" width="100" />
        <el-table-column :label="$t('qms.inspectionTemplate.matchType')" prop="matchType" width="120">
          <template #default="{ row }">{{ matchTypeName(row.matchType) }}</template>
        </el-table-column>
        <el-table-column :label="$t('qms.inspectionTemplate.materialNumber')" prop="materialNumber" min-width="135" show-overflow-tooltip />
        <el-table-column :label="$t('qms.auto.subMaterialNumber_f7ec53')" prop="subdivisionMaterialNumbers" min-width="145" show-overflow-tooltip />
        <el-table-column :label="$t('qms.inspectionTemplate.materialCategory')" prop="materialType" min-width="130" show-overflow-tooltip />
        <el-table-column :label="$t('qms.inspectionTemplate.inspectionExempt')" width="100" align="center">
          <template #default="{ row }">{{ yesNoName(row.exemptFlag, row.exemptFlagName) }}</template>
        </el-table-column>
        <el-table-column :label="$t('qms.inspectionTemplate.usageRules')" width="100" align="center">
          <template #default="{ row }">{{ yesNoName(row.useRule, row.useRuleName) }}</template>
        </el-table-column>
        <el-table-column :label="$t('qms.auto.notifyPersonnel_b27afc')" prop="notifyUserNames" min-width="130" show-overflow-tooltip />
        <el-table-column :label="$t('qms.auto.formNumber_f14053')" prop="formNumber" min-width="130" show-overflow-tooltip />
        <el-table-column :label="$t('common.label.createdAt')" prop="creationTime" width="170" sortable />
        <el-table-column :label="$t('common.fields.createdByAlt')" prop="creatorName" width="110" show-overflow-tooltip />
        <el-table-column :label="$t('common.fields.versionNumber')" prop="versionNumber" width="90" align="center" />
        <el-table-column :label="$t('common.label.operations')" fixed="right" width="90" align="center">
          <template #default="{ row }">
            <el-button v-hasPermi="['qms:inspectionTemplate:query']" link type="primary" @click="handleDetail(row)">{{ $t('common.fields.details') }}</el-button>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>

    <el-drawer v-model="detailVisible" :title="$t('qms.auto.inspectionTemplateDetails_e3dae2')" size="92%" destroy-on-close>
      <div v-loading="detailLoading" class="detail-content">
        <template v-if="detail.template">
          <section class="detail-section">
            <div class="section-title">{{ $t('common.label.basicInformation') }}</div>
            <el-descriptions :column="3" border>
              <el-descriptions-item :label="$t('wms.printTemplate.templateName')">{{ display(detail.template.templateName) }}</el-descriptions-item>
              <el-descriptions-item :label="$t('qms.inspectionTemplate.plantCode')">{{ display(detail.template.factoryCode) }}</el-descriptions-item>
              <el-descriptions-item :label="$t('qms.inspectionTemplate.matchType')">{{ matchTypeName(detail.template.matchType) }}</el-descriptions-item>
              <el-descriptions-item :label="$t('qms.inspectionTemplate.materialNumber')">{{ display(detail.template.materialNumber) }}</el-descriptions-item>
              <el-descriptions-item :label="$t('common.fields.materialName')">{{ display(detail.template.materialName) }}</el-descriptions-item>
              <el-descriptions-item :label="$t('qms.inspectionTemplate.materialCategory')">{{ display(detail.template.materialType) }}</el-descriptions-item>
              <el-descriptions-item :label="$t('qms.inspectionTemplate.inspectionExempt')">{{ yesNoName(detail.template.exemptFlag) }}</el-descriptions-item>
              <el-descriptions-item :label="$t('qms.inspectionTemplate.usageRules')">{{ yesNoName(detail.template.useRule) }}</el-descriptions-item>
              <el-descriptions-item :label="$t('qms.auto.formNumber_f14053')">{{ display(detail.template.formNumber) }}</el-descriptions-item>
              <el-descriptions-item :label="$t('qms.auto.notifyPersonnel_b27afc')">{{ display(detail.template.notifyUserNames || detail.template.notifyUserIds) }}</el-descriptions-item>
              <el-descriptions-item :label="$t('common.label.createdAt')">{{ display(detail.template.creationTime) }}</el-descriptions-item>
              <el-descriptions-item :label="$t('common.label.updatedAt')">{{ display(detail.template.updateTime) }}</el-descriptions-item>
            </el-descriptions>

            <p class="attachment-hint">{{ $t('qms.auto.theFollowingIsThe_184832') }}</p>
            <div class="attachment-grid">
              <VendorFileIds :label="$t('qms.auto.dimensionalStandard_7c30ce')" :value="detail.template.dimensionStandardFileId" />
              <VendorFileIds :label="$t('qms.auto.inspectionStandard_864b29')" :value="detail.template.inspectionStandardFileIds" />
              <VendorFileIds :label="$t('qms.auto.drawings_fc1ba0')" :value="detail.template.drawingFileIds" />
              <VendorFileIds :label="$t('qms.auto.sampleApprovalForm_a6ca97')" :value="detail.template.approvalFileIds" />
              <VendorFileIds :label="$t('qms.auto.sampleImages_fa4727')" :value="detail.template.samplePhotoIds" />
            </div>
          </section>

          <section v-if="detail.ruleList?.length" class="detail-section">
            <div class="section-title">{{ $t('qms.auto.conversionRules_5fd996') }}</div>
            <el-table :data="detail.ruleList" border>
              <el-table-column :label="$t('common.fields.sequenceNumber')" prop="serialNumber" width="70" align="center" />
              <el-table-column :label="$t('qms.auto.ruleName_1937bc')" prop="conversionRuleName" min-width="140" />
              <el-table-column :label="$t('qms.auto.inspectionLevel_e7cc81')" min-width="160">
                <template #default="{ row }">{{ degreeName(row.inspectionDegreeSource) }} → {{ degreeName(row.inspectionDegreeTarget) }}</template>
              </el-table-column>
              <el-table-column :label="$t('qms.auto.conditions_72f1cf')" min-width="220">
                <template #default="{ row }"> {{ $t('qms.auto.consecutive_5a96e4') }} {{ display(row.lastHowManyBatch) }} {{ $t('qms.auto.inTheBatch_e55b76') }} {{ display(row.conditionalHowManyBatch) }} {{ $t('qms.auto.batch_be706b') }} {{ conditionName(row.conditional) }}
                </template>
              </el-table-column>
            </el-table>
          </section>

          <section class="detail-section">
            <div class="section-title">{{ $t('qms.common.inspectionItem') }}</div>
            <el-table :data="detail.itemList || []" border>
              <el-table-column :label="$t('common.fields.sequenceNumber')" prop="serialNumber" width="70" align="center" />
              <el-table-column :label="$t('qms.auto.inspectionType_14dff5')" prop="inspectionType" min-width="100" show-overflow-tooltip />
              <el-table-column :label="$t('qms.common.inspectionItem')" prop="inspectionItem" min-width="150" show-overflow-tooltip />
              <el-table-column :label="$t('qms.auto.inspectionRequirements_64592f')" prop="inspectionRequirement" min-width="220" show-overflow-tooltip />
              <el-table-column :label="$t('qms.auto.inspectionMethodTool_5c4ade')" prop="inspectionMethod" min-width="160" show-overflow-tooltip />
              <el-table-column :label="$t('qms.auto.inspectionCycle_22bfae')" width="105">
                <template #default="{ row }">{{ cycleName(row.inspectionCycle) }}</template>
              </el-table-column>
              <el-table-column :label="$t('qms.auto.samplingType_f094b3')" width="145">
                <template #default="{ row }">{{ samplingPlanName(row.samplingPlan) }}</template>
              </el-table-column>
              <el-table-column :label="$t('qms.auto.aqlLevel_f5ee77')" prop="aqlLevel" width="100" />
              <el-table-column :label="$t('qms.auto.inspectionLevel_82b823')" prop="inspectionLevel" width="100" />
              <el-table-column :label="$t('common.fields.sampleQuantity')" prop="sampleQty" width="100" align="right" />
              <el-table-column :label="$t('qms.auto.acceptanceCriteria_8f3c30')" prop="ac" width="100" align="right" />
            </el-table>
          </section>

          <section class="detail-section">
            <div class="section-title">{{ $t('qms.auto.revisionHistory_683fb8') }}</div>
            <el-table :data="detail.changeRecordList || []" border>
              <el-table-column :label="$t('common.fields.versionNumber')" prop="versionNumber" width="90" align="center" />
              <el-table-column :label="$t('qms.auto.changeDescription_09b19c')" prop="changeDescription" min-width="220" show-overflow-tooltip />
              <el-table-column :label="$t('qms.auto.dateOfChange_fe73d8')" prop="changeDate" width="120" />
              <el-table-column :label="$t('qms.auto.releaseTime_b410c2')" prop="releaseTime" width="170" />
              <el-table-column :label="$t('qms.auto.personMakingTheChange_c59f1e')" prop="changeUserName" width="120" />
              <el-table-column :label="$t('common.label.remark')" prop="remark" min-width="160" show-overflow-tooltip />
              <el-table-column :label="$t('common.fields.currentVersion')" width="100" align="center">
                <template #default="{ row }">
                  <el-tag v-if="row.currentLatestVersion === '1'" type="success">{{ $t('common.label.yes') }}</el-tag>
                  <span v-else>{{ $t('common.label.no') }}</span>
                </template>
              </el-table-column>
            </el-table>
          </section>
        </template>
      </div>
    </el-drawer>
  </div>
</template>

<script setup name="QmsInspectionTemplate" lang="ts">
import { defineComponent, h } from 'vue';
import { ElTag } from 'element-plus';
import QmsFileTypeIcon from '@/components/QmsFileTypeIcon/index.vue';
import { getInspectionTemplate, listInspectionTemplate } from '@/api/qms/inspectionTemplate';
import type { QmsInspectionTemplateDetail, QmsInspectionTemplateListItem, QmsInspectionTemplateQuery } from '@/api/qms/inspectionTemplate/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const loading = ref(false);
const showSearch = ref(true);
const total = ref(0);
const templateList = ref<QmsInspectionTemplateListItem[]>([]);
const queryFormRef = ref<ElFormInstance>();
const detailVisible = ref(false);
const detailLoading = ref(false);
const detail = ref<QmsInspectionTemplateDetail>({});

const queryParams = ref<QmsInspectionTemplateQuery>({
  pageNum: 1,
  pageSize: 10,
  templateName: undefined,
  factoryCode: undefined,
  matchType: undefined,
  materialNumber: undefined,
  exemptFlag: undefined,
  useRule: undefined
});

const display = (value: unknown) => (value === null || value === undefined || value === '' ? '—' : String(value));
const yesNoName = (value?: string, name?: string) => name || (value === '1' ? '是' : value === '0' ? '否' : '—');
const matchTypeName = (value?: string) => ({ MATERIAL_NUMBER: '物料编号', MATERIAL_TYPE: '物料类别' })[value || ''] || display(value);
const degreeName = (value?: string) => ({ '1': '正常', '2': '加严', '3': '放宽' })[value || ''] || display(value);
const conditionName = (value?: string) => ({ '1': '合格', '2': '不合格' })[value || ''] || display(value);
const cycleName = (value?: string) => ({ '1': '每批', '7': '每五批' })[value || ''] || display(value);
const samplingPlanName = (value?: string) => ({ '1': 'AQL（GB/T2828.1）', '2': '固定数量', '8': '固定比例', '9': '全检' })[value || ''] || display(value);

const VendorFileIds = defineComponent({
  props: { label: { type: String, required: true }, value: { type: String, default: '' } },
  setup(props) {
    return () => h('div', { class: 'attachment-item' }, [h('span', { class: 'attachment-label' }, props.label), h('div', { class: 'attachment-values' }, props.value ? props.value.split(',').map((id) => h('span', { key: id, class: 'vendor-file-chip' }, [h(QmsFileTypeIcon, { kind: 'other' }), h(ElTag, { effect: 'plain', size: 'small' }, () => id.trim())])) : [h('span', { class: 'empty-text' }, '暂无附件')])]);
  }
});

const getList = async () => {
  loading.value = true;
  try {
    const response = await listInspectionTemplate(queryParams.value);
    templateList.value = response.rows || [];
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
  queryFormRef.value?.resetFields();
  handleQuery();
};

const handleDetail = async (row: QmsInspectionTemplateListItem) => {
  detailVisible.value = true;
  detailLoading.value = true;
  detail.value = {};
  try {
    const response = await getInspectionTemplate(row.id);
    detail.value = response.data || {};
  } finally {
    detailLoading.value = false;
  }
};

onMounted(getList);
</script>

<style scoped lang="scss">
.inspection-template-page :deep(.el-table th.el-table__cell) {
  color: #4b5d73;
  background: #f6f8fb;
}

.detail-content {
  min-height: 260px;
  padding: 0 4px 28px;
}

.detail-section + .detail-section {
  margin-top: 24px;
}

.section-title {
  margin-bottom: 12px;
  padding-left: 10px;
  border-left: 3px solid var(--el-color-primary);
  color: #26384d;
  font-size: 15px;
  font-weight: 600;
}

.attachment-hint {
  margin: 12px 0 0;
  color: #909399;
  font-size: 13px;
}

.attachment-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin-top: 8px;
  border-top: 1px solid #ebeef5;
  border-left: 1px solid #ebeef5;
}

.attachment-item {
  display: flex;
  min-height: 58px;
  border-right: 1px solid #ebeef5;
  border-bottom: 1px solid #ebeef5;
}

.attachment-label {
  width: 105px;
  flex: 0 0 105px;
  padding: 18px 12px;
  background: #f5f7fa;
  color: #606266;
}

.attachment-values {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  padding: 12px;
}

.vendor-file-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.empty-text {
  color: #a8abb2;
}

@media (max-width: 1100px) {
  .attachment-grid {
    grid-template-columns: 1fr;
  }
}
</style>
