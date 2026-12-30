<template>
  <div class="template-library app-container">
    <header class="library-header">
      <div class="header-copy">
        <span class="section-kicker">WMS PRINT STUDIO</span>
        <h1>{{ $t('wms.printTemplate.library') }}</h1>
        <p>{{ $t('wms.printTemplate.description') }}</p>
      </div>
      <div class="header-metrics">
        <div>
          <strong>{{ total }}</strong>
          <span>{{ $t('wms.printTemplate.count') }}</span>
        </div>
        <i />
        <div>
          <strong>mm</strong>
          <span>{{ $t('wms.printTemplate.canvas') }}</span>
        </div>
        <el-button type="primary" size="large" @click="openCreate">
          <el-icon><Plus /></el-icon>
          {{ $t('wms.printTemplate.newTemplate') }}
        </el-button>
      </div>
    </header>

    <section class="filter-bar">
      <el-input v-model="keyword" clearable :placeholder="$t('wms.printTemplate.searchPlaceholder')" class="search-input" @keyup.enter="handleSearch" @clear="handleSearch">
        <template #prefix
          ><el-icon><Search /></el-icon
        ></template>
      </el-input>
      <el-button type="primary" @click="handleSearch">{{ $t('common.fields.search') }}</el-button>
      <el-button @click="resetSearch"
        ><el-icon><Refresh /></el-icon>{{ $t('wms.printTemplate.reset') }}</el-button
      >
      <span class="filter-spacer" />
      <el-radio-group v-model="viewMode" class="view-switch">
        <el-radio-button value="card"
          ><el-icon><Grid /></el-icon><span>{{ $t('wms.printTemplate.viewGrid') }}</span></el-radio-button
        >
        <el-radio-button value="table"
          ><el-icon><List /></el-icon><span>{{ $t('wms.printTemplate.viewList') }}</span></el-radio-button
        >
      </el-radio-group>
    </section>

    <main v-loading="loading" class="library-content">
      <template v-if="viewMode === 'card'">
        <div v-if="rows.length" class="template-grid">
          <article v-for="row in rows" :key="row.id || row.templateCode" class="template-card">
            <button type="button" class="preview-cover" @click="design(row)">
              <PrintTemplateThumb :row="row" />
              <span class="design-entry">
                <el-icon><EditPen /></el-icon>
                {{ $t('wms.printTemplate.openDesigner') }}
              </span>
            </button>
            <div class="card-content">
              <div class="card-heading">
                <div>
                  <h2 :title="row.templateName || row.templateCode">{{ row.templateName || row.templateCode }}</h2>
                  <code>{{ row.templateCode }}</code>
                </div>
                <el-dropdown trigger="click" @command="handleCardCommand($event, row)">
                  <el-button text circle
                    ><el-icon><MoreFilled /></el-icon
                  ></el-button>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item command="copy"
                        ><el-icon><CopyDocument /></el-icon>{{ $t('wms.printTemplate.copy') }}</el-dropdown-item
                      >
                      <el-dropdown-item command="delete" divided
                        ><el-icon><Delete /></el-icon>{{ $t('wms.printTemplate.delete') }}</el-dropdown-item
                      >
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </div>
              <p class="card-remark">{{ row.remark || $t('wms.printTemplate.noRemark') }}</p>
              <div class="card-meta">
                <span
                  ><el-icon><Clock /></el-icon>{{ row.updateTime || $t('wms.printTemplate.notSaved') }}</span
                >
                <span class="format-badge">JSON</span>
              </div>
            </div>
            <footer class="card-actions">
              <el-button text @click="preview(row)"
                ><el-icon><View /></el-icon>{{ $t('wms.printTemplate.preview') }}</el-button
              >
              <el-button text type="primary" @click="design(row)"
                ><el-icon><EditPen /></el-icon>{{ $t('wms.printTemplate.design') }}</el-button
              >
            </footer>
          </article>
        </div>
        <el-empty v-else-if="!loading" :description="$t('wms.printTemplate.emptyList')">
          <el-button type="primary" @click="openCreate">{{ $t('wms.printTemplate.createFirst') }}</el-button>
        </el-empty>
      </template>

      <el-table v-else :data="rows" border stripe>
        <el-table-column :label="$t('wms.printTemplate.preview')" width="116" align="center">
          <template #default="{ row }"><PrintTemplateThumb class="table-thumb" :row="row" /></template>
        </el-table-column>
        <el-table-column prop="templateName" :label="$t('wms.printTemplate.templateName')" min-width="180" show-overflow-tooltip />
        <el-table-column prop="templateCode" :label="$t('common.fields.templateCode')" min-width="170" show-overflow-tooltip>
          <template #default="{ row }"
            ><code>{{ row.templateCode }}</code></template
          >
        </el-table-column>
        <el-table-column prop="remark" :label="$t('wms.printTemplate.remark')" min-width="200" show-overflow-tooltip />
        <el-table-column prop="updateTime" :label="$t('common.label.updatedAt')" width="180" align="center" />
        <el-table-column :label="$t('common.label.operations')" width="260" fixed="right" align="center">
          <template #default="{ row }">
            <el-button link @click="preview(row)">{{ $t('wms.printTemplate.preview') }}</el-button>
            <el-button link type="primary" @click="design(row)">{{ $t('wms.printTemplate.design') }}</el-button>
            <el-button link @click="openCopy(row)">{{ $t('common.fields.copy') }}</el-button>
            <el-button link type="danger" @click="remove(row)">{{ $t('common.action.delete') }}</el-button>
          </template>
        </el-table-column>
      </el-table>
    </main>

    <footer class="pagination-bar">
      <span>{{ $t('wms.printTemplate.totalItems', { total }) }}</span>
      <el-pagination v-model:current-page="query.pageNum" v-model:page-size="query.pageSize" :page-sizes="[8, 16, 32, 64]" layout="sizes, prev, pager, next, jumper" :total="total" @size-change="loadList" @current-change="loadList" />
    </footer>

    <el-dialog v-model="createVisible" :title="$t('wms.printTemplate.createDialogTitle')" width="520px" append-to-body @closed="createFormRef?.resetFields()">
      <el-form ref="createFormRef" :model="createForm" :rules="formRules" label-position="top">
        <div class="dialog-grid">
          <el-form-item :label="$t('common.fields.templateCode')" prop="templateCode">
            <el-input v-model="createForm.templateCode" :placeholder="$t('wms.printTemplate.createCodePh')" />
          </el-form-item>
          <el-form-item :label="$t('wms.printTemplate.templateName')" prop="templateName">
            <el-input v-model="createForm.templateName" :placeholder="$t('wms.printTemplate.createNamePh')" />
          </el-form-item>
        </div>
        <el-form-item :label="$t('wms.printTemplate.paper')">
          <el-radio-group v-model="createForm.paperSize" class="paper-selector">
            <el-radio-button value="A4">{{ $t('wms.printTemplate.a4') }}</el-radio-button>
            <el-radio-button value="LABEL_80X60">{{ $t('wms.printTemplate.largeLabel') }}</el-radio-button>
            <el-radio-button value="LABEL_60X40">{{ $t('wms.printTemplate.smallLabel') }}</el-radio-button>
            <el-radio-button value="THERMAL_80">{{ $t('wms.printTemplate.roll') }}</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item :label="$t('wms.printTemplate.templateRemark')">
          <el-input v-model="createForm.remark" type="textarea" :rows="3" :placeholder="$t('wms.printTemplate.remarkPh')" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createVisible = false">{{ $t('common.action.cancel') }}</el-button>
        <el-button type="primary" :loading="submitting" @click="submitCreate">{{ $t('wms.printTemplate.createAndDesign') }}</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="copyVisible" :title="$t('wms.printTemplate.copyDialogTitle')" width="480px" append-to-body @closed="copyFormRef?.resetFields()">
      <el-form ref="copyFormRef" :model="copyForm" :rules="copyRules" label-position="top">
        <el-form-item :label="$t('wms.printTemplate.copyCodePh')" prop="templateCode"><el-input v-model="copyForm.templateCode" /></el-form-item>
        <el-form-item :label="$t('wms.printTemplate.copyNamePh')" prop="templateName"><el-input v-model="copyForm.templateName" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="copyVisible = false">{{ $t('common.action.cancel') }}</el-button>
        <el-button type="primary" :loading="submitting" @click="submitCopy">{{ $t('wms.printTemplate.copyConfirm') }}</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="previewVisible" :title="previewRow?.templateName || $t('wms.printTemplate.printPreview')" width="min(1160px, 96vw)" top="3vh" append-to-body destroy-on-close>
      <div class="preview-info">
        <span>{{ previewRow?.templateCode }}</span>
        <span>{{ $t('wms.printTemplate.pageCount', { count: previewPages }) }}</span>
        <span>{{ previewData.length ? $t('wms.printTemplate.sample') : $t('wms.printTemplate.blank') }}</span>
      </div>
      <div v-loading="previewLoading" class="preview-panel">
        <PrintTemplatePreview v-if="previewTemplate" ref="previewRef" :template="previewTemplate" :print-data="previewData" @rendered="previewPages = $event" />
        <el-empty v-else-if="!previewLoading" :description="$t('wms.printTemplate.noPreview')" />
      </div>
      <template #footer>
        <el-button @click="previewVisible = false">{{ $t('common.action.close') }}</el-button>
        <el-button :disabled="!previewTemplate" @click="previewRef?.print()"
          ><el-icon><Printer /></el-icon>{{ $t('wms.printTemplate.print') }}</el-button
        >
        <el-button type="primary" :disabled="!previewRow" @click="previewRow && design(previewRow)">
          <el-icon><EditPen /></el-icon>
          {{ $t('wms.printTemplate.enterDesigner') }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts" name="PrintTemplateIndex">
import { useI18n } from 'vue-i18n';
import { requiredFieldMessage, translateMessage, validationMessage } from '@/utils/i18n';
import { onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus';
import { Clock, CopyDocument, Delete, EditPen, Grid, List, MoreFilled, Plus, Printer, Refresh, Search, View } from '@element-plus/icons-vue';
import { createBlankTemplate, type PrintTemplate } from '@/components/print-designer';
import { canvasPxFromPaper } from '@/components/print-designer/const/paperPresets';
import { delPrintTemplate, getPrintSampleData, getPrintTemplate, listPrintTemplate, savePrintTemplate, type PrintTemplateVo } from '@/api/wms/printTemplate';
import { printTemplateAdapter } from '@/config/printTemplate';
import { HttpStatus } from '@/enums/RespEnum';
import { parseSampleRows, parseTemplateContent } from './model';
import PrintTemplateThumb from './components/PrintTemplateThumb.vue';
import PrintTemplatePreview from './components/PrintTemplatePreview.vue';

const { t } = useI18n();

const router = useRouter();
const rows = ref<PrintTemplateVo[]>([]);
const total = ref(0);
const loading = ref(false);
const keyword = ref('');
const viewMode = ref<'card' | 'table'>('card');
const query = reactive({ pageNum: 1, pageSize: 8 });
const createVisible = ref(false);
const copyVisible = ref(false);
const submitting = ref(false);
const createFormRef = ref<FormInstance>();
const copyFormRef = ref<FormInstance>();
type PaperChoice = 'A4' | 'LABEL_80X60' | 'LABEL_60X40' | 'THERMAL_80';
const createForm = reactive({
  templateCode: '',
  templateName: '',
  paperSize: 'LABEL_80X60' as PaperChoice,
  remark: ''
});
const copyForm = reactive({ templateCode: '', templateName: '' });
const copySource = ref<PrintTemplateVo | null>(null);
const formRules: FormRules = {
  templateCode: [
    { required: true, message: requiredFieldMessage('templateCode', 'enter'), trigger: 'blur' },
    { pattern: /^[A-Za-z0-9_-]+$/, message: validationMessage('common.validation.useOnlyLettersDigitsUnderscores'), trigger: 'blur' }
  ],
  templateName: [{ required: true, message: validationMessage('common.validation.enterTemplateName'), trigger: 'blur' }]
};
const copyRules: FormRules = formRules;

const previewVisible = ref(false);
const previewLoading = ref(false);
const previewRow = ref<PrintTemplateVo | null>(null);
const previewTemplate = ref<PrintTemplate | null>(null);
const previewData = ref<Record<string, unknown>[]>([]);
const previewPages = ref(0);
const previewRef = ref<InstanceType<typeof PrintTemplatePreview> | null>(null);

async function loadList() {
  loading.value = true;
  try {
    const result = await listPrintTemplate({
      keyword: keyword.value.trim() || undefined,
      pageNum: query.pageNum,
      pageSize: query.pageSize
    });
    if (result.code !== HttpStatus.SUCCESS) throw new Error(result.msg || t('wms.printTemplate.queryFailed'));
    rows.value = result.rows ?? [];
    total.value = result.total ?? 0;
  } catch (error) {
    rows.value = [];
    total.value = 0;
    ElMessage.error(error instanceof Error ? error.message : t('wms.printTemplate.loadFailed'));
  } finally {
    loading.value = false;
  }
}

function handleSearch() {
  query.pageNum = 1;
  void loadList();
}

function resetSearch() {
  keyword.value = '';
  query.pageNum = 1;
  void loadList();
}

function openCreate() {
  createForm.templateCode = `tpl_${Date.now()}`;
  createForm.templateName = '';
  createForm.paperSize = 'LABEL_80X60';
  createForm.remark = '';
  createVisible.value = true;
}

function design(row: PrintTemplateVo) {
  if (!row.templateCode) return;
  router.push({ path: '/wms/print-template/designer', query: { code: row.templateCode, name: row.templateName } });
}

function createTemplateByPaper(paperSize: PaperChoice): PrintTemplate {
  const sizes: Record<PaperChoice, [number, number]> = {
    A4: [210, 297],
    LABEL_80X60: [80, 60],
    LABEL_60X40: [60, 40],
    THERMAL_80: [80, 160]
  };
  const template = createBlankTemplate();
  [template.pageWidth, template.pageHeight] = sizes[paperSize];
  const canvas = canvasPxFromPaper(template.pageWidth, template.pageHeight);
  template.width = canvas.width;
  template.height = canvas.height;
  return template;
}

async function submitCreate() {
  if (!(await createFormRef.value?.validate().catch(() => false))) return;
  submitting.value = true;
  try {
    const vo: PrintTemplateVo = {
      templateCode: createForm.templateCode.trim(),
      templateName: createForm.templateName.trim(),
      remark: createForm.remark.trim(),
      templateContent: JSON.stringify(createTemplateByPaper(createForm.paperSize)),
      businessFields: '[]',
      widgetOptions: '[]',
      sampleData: '[]'
    };
    const result = await savePrintTemplate(vo);
    if (result.code !== HttpStatus.SUCCESS) throw new Error(result.msg || t('wms.printTemplate.createFailed'));
    createVisible.value = false;
    await router.push({
      path: '/wms/print-template/designer',
      query: { code: vo.templateCode, name: vo.templateName, create: '1' }
    });
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : t('wms.printTemplate.templateCreationFailed'));
  } finally {
    submitting.value = false;
  }
}

function openCopy(row: PrintTemplateVo) {
  copySource.value = row;
  copyForm.templateCode = `${row.templateCode || 'template'}_copy`;
  copyForm.templateName = `${row.templateName || row.templateCode || t('wms.printTemplate.template')} - ${t('wms.printTemplate.copyNameSuffix')}`;
  copyVisible.value = true;
}

async function submitCopy() {
  if (!(await copyFormRef.value?.validate().catch(() => false)) || !copySource.value?.templateCode) return;
  submitting.value = true;
  try {
    const detail = await getPrintTemplate(copySource.value.templateCode);
    if (detail.code !== HttpStatus.SUCCESS || detail.data == null) throw new Error(detail.msg || t('wms.printTemplate.sourceFailed'));
    const source = (printTemplateAdapter.mapDetailPayload(detail.data) ?? detail.data) as PrintTemplateVo;
    const vo: PrintTemplateVo = {
      ...source,
      id: undefined,
      templateCode: copyForm.templateCode.trim(),
      templateName: copyForm.templateName.trim()
    };
    const result = await savePrintTemplate(vo);
    if (result.code !== HttpStatus.SUCCESS) throw new Error(result.msg || t('wms.printTemplate.copyFailed'));
    copyVisible.value = false;
    ElMessage.success(translateMessage('wms.printTemplate.templateCopyCreated'));
    await loadList();
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : t('wms.printTemplate.templateCopyFailed'));
  } finally {
    submitting.value = false;
  }
}

async function preview(row: PrintTemplateVo) {
  if (!row.templateCode) return;
  previewVisible.value = true;
  previewLoading.value = true;
  previewRow.value = row;
  previewTemplate.value = null;
  previewData.value = [];
  previewPages.value = 0;
  try {
    const [detailResult, sampleResult] = await Promise.all([getPrintTemplate(row.templateCode), getPrintSampleData(row.templateCode).catch(() => null)]);
    if (detailResult.code !== HttpStatus.SUCCESS || detailResult.data == null) throw new Error(t('wms.printTemplate.detailFailed'));
    const detail = (printTemplateAdapter.mapDetailPayload(detailResult.data) ?? detailResult.data) as PrintTemplateVo;
    previewTemplate.value = parseTemplateContent(detail.templateContent);
    if (sampleResult?.code === HttpStatus.SUCCESS) previewData.value = parseSampleRows(sampleResult.data);
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : t('wms.printTemplate.previewFailed'));
  } finally {
    previewLoading.value = false;
  }
}

async function remove(row: PrintTemplateVo) {
  try {
    await ElMessageBox.confirm(t('wms.printTemplate.confirmDelete', { name: row.templateName || row.templateCode }), t('wms.printTemplate.delete'), {
      type: 'warning',
      confirmButtonText: translateMessage('common.action.delete'),
      cancelButtonText: translateMessage('common.action.cancel')
    });
    const result = await delPrintTemplate(row.id ?? row.templateCode ?? '');
    if (result.code !== HttpStatus.SUCCESS) throw new Error(result.msg || t('wms.printTemplate.deleteFailed'));
    ElMessage.success(translateMessage('wms.printTemplate.templateDeleted'));
    if (rows.value.length === 1 && query.pageNum > 1) query.pageNum -= 1;
    await loadList();
  } catch (error) {
    if (error === 'cancel' || error === 'close') return;
    ElMessage.error(error instanceof Error ? error.message : t('wms.printTemplate.deleteFailed'));
  }
}

function handleCardCommand(command: string, row: PrintTemplateVo) {
  if (command === 'copy') openCopy(row);
  if (command === 'delete') void remove(row);
}

onMounted(() => void loadList());
</script>

<style scoped lang="scss">
.template-library {
  min-height: calc(100vh - 84px);
  color: #172033;
  background: #f2f5f9;
}

.library-header {
  position: relative;
  overflow: hidden;
  min-height: 132px;
  padding: 26px 30px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 28px;
  border: 1px solid #dce4ef;
  border-radius: 14px;
  background: linear-gradient(90deg, rgba(37, 99, 235, 0.07) 1px, transparent 1px), linear-gradient(rgba(37, 99, 235, 0.07) 1px, transparent 1px), #fff;
  background-size: 24px 24px;
}

.library-header::after {
  content: '';
  position: absolute;
  right: 34%;
  bottom: -85px;
  width: 220px;
  height: 150px;
  border: 20px solid rgba(37, 99, 235, 0.06);
  border-radius: 50%;
  transform: rotate(-12deg);
}

.header-copy,
.header-metrics {
  position: relative;
  z-index: 1;
}

.section-kicker {
  color: #2563eb;
  font:
    700 11px/1.2 Consolas,
    monospace;
  letter-spacing: 0.16em;
}

.header-copy h1 {
  margin: 7px 0 6px;
  font-size: 27px;
  letter-spacing: -0.02em;
}

.header-copy p {
  margin: 0;
  color: #64748b;
  font-size: 13px;
}

.header-metrics {
  display: flex;
  align-items: center;
  gap: 22px;
}

.header-metrics > div {
  display: grid;
  gap: 4px;
  text-align: right;
}

.header-metrics strong {
  color: #1d4ed8;
  font:
    700 24px/1 Consolas,
    monospace;
}

.header-metrics span {
  color: #64748b;
  font-size: 11px;
}

.header-metrics i {
  width: 1px;
  height: 38px;
  background: #dbe3ef;
}

.filter-bar {
  margin-top: 14px;
  padding: 12px 14px;
  display: flex;
  align-items: center;
  gap: 8px;
  border: 1px solid #dce4ef;
  border-radius: 10px;
  background: #fff;
}

.search-input {
  width: 320px;
}

.filter-spacer {
  flex: 1;
}

.view-switch :deep(.el-radio-button__inner) {
  display: flex;
  align-items: center;
  gap: 5px;
}

.library-content {
  min-height: 420px;
  margin-top: 14px;
}

.template-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(285px, 1fr));
  gap: 16px;
}

.template-card {
  overflow: hidden;
  border: 1px solid #dbe3ef;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 3px 12px rgba(15, 35, 65, 0.04);
  transition:
    transform 0.18s ease,
    border-color 0.18s ease,
    box-shadow 0.18s ease;
}

.template-card:hover {
  border-color: #9db9ee;
  box-shadow: 0 12px 26px rgba(28, 55, 95, 0.12);
  transform: translateY(-3px);
}

.preview-cover {
  position: relative;
  width: 100%;
  height: 190px;
  padding: 0;
  overflow: hidden;
  border: 0;
  border-bottom: 1px solid #e2e8f0;
  cursor: pointer;
}

.design-entry {
  position: absolute;
  right: 12px;
  bottom: 12px;
  padding: 7px 11px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: #fff;
  border-radius: 8px;
  background: #1d4ed8;
  box-shadow: 0 6px 15px rgba(29, 78, 216, 0.28);
  font-size: 12px;
  font-weight: 600;
  opacity: 0;
  transform: translateY(5px);
  transition: 0.18s ease;
}

.template-card:hover .design-entry {
  opacity: 1;
  transform: translateY(0);
}

.card-content {
  padding: 15px 16px 12px;
}

.card-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}

.card-heading > div {
  min-width: 0;
}

.card-heading h2 {
  margin: 0 0 5px;
  overflow: hidden;
  font-size: 16px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

code {
  color: #2563eb;
  font:
    12px Consolas,
    monospace;
}

.card-remark {
  height: 20px;
  margin: 11px 0;
  overflow: hidden;
  color: #64748b;
  font-size: 13px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.card-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #94a3b8;
  font-size: 11px;
}

.card-meta > span:first-child {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.format-badge {
  padding: 2px 6px;
  color: #64748b;
  border: 1px solid #dbe3ef;
  border-radius: 4px;
  font:
    10px Consolas,
    monospace;
}

.card-actions {
  padding: 7px 10px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 4px;
  border-top: 1px solid #edf1f5;
  background: #fbfcfe;
}

.card-actions .el-button + .el-button {
  margin-left: 0;
}

.pagination-bar {
  padding: 18px 2px 4px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #64748b;
  font-size: 12px;
}

.table-thumb {
  width: 84px;
  height: 58px;
  border: 1px solid #e2e8f0;
  border-radius: 4px;
}

.dialog-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.paper-selector {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
}

.paper-selector :deep(.el-radio-button__inner) {
  width: 100%;
}

.preview-info {
  margin-bottom: 10px;
  display: flex;
  gap: 18px;
  color: #64748b;
  font-size: 12px;
}

.preview-info span + span::before {
  content: '·';
  margin-right: 18px;
}

.preview-panel {
  height: min(72vh, 760px);
  overflow: hidden;
  border: 1px solid #d5dce7;
  border-radius: 10px;
  background: #e5e7eb;
}

@media (max-width: 820px) {
  .library-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .header-metrics {
    width: 100%;
  }

  .filter-bar {
    align-items: stretch;
    flex-wrap: wrap;
  }

  .search-input {
    width: 100%;
  }

  .filter-spacer {
    display: none;
  }

  .dialog-grid {
    grid-template-columns: 1fr;
  }
}
</style>
