<template>
  <div class="tcp-result-panel">
    <div v-if="payload" class="tcp-result-main">
      <div class="tcp-result-left">
        <div class="barcode-row">
          <span class="barcode-label">{{ $t('common.fields.barcode') }}</span>
          <el-input :model-value="payload.barcode || '—'" readonly class="barcode-input" />
        </div>

        <div class="detail-with-status">
          <el-table :data="payload.details" border stripe size="small" class="detail-table" max-height="280" :empty-text="$t('iot.auto.noTestDetails_f8130c')">
            <el-table-column :label="$t('common.entity.parameter')" prop="testItem" min-width="90" show-overflow-tooltip />
            <el-table-column :label="$t('common.fields.value')" prop="testValue" min-width="120" show-overflow-tooltip />
            <el-table-column :label="$t('common.label.result')" prop="testStatus" width="90" align="center">
              <template #default="scope">
                <span class="detail-status" :class="isPassStatus(scope.row.testStatus) ? 'is-pass' : 'is-ng'">
                  {{ scope.row.testStatus || '—' }}
                </span>
              </template>
            </el-table-column>
          </el-table>

          <div class="status-badge" :class="overallPass ? 'is-pass' : 'is-ng'">
            {{ payload.testStatus || (overallPass ? 'PASS' : 'NG') }}
          </div>
        </div>

        <div class="meta-row">
          <span v-if="payload.datetimeCreated">{{ $t('common.fields.time') }} {{ payload.datetimeCreated }}</span>
          <span v-if="payload.workcenterCode">{{ $t('common.fields.workstationField') }} {{ payload.workcenterCode }}</span>
          <span v-if="payload.groupCode">{{ $t('iot.auto.group_0c52f7') }} {{ payload.groupCode }}</span>
          <span v-if="pointName">{{ $t('iot.common.dataPoints') }} {{ pointName }}</span>
        </div>

        <div class="raw-console">
          <div class="raw-console__title">
            <span>{{ $t('iot.auto.originalMessage_d7ff79') }}</span>
            <el-tag size="small" :type="overallPass ? 'success' : 'danger'" effect="dark">
              {{ overallPass ? $t('iot.auto.requestSuccessful_a26385') : $t('iot.auto.collectionCompleted_0fe610') }}
            </el-tag>
          </div>
          <pre class="raw-console__body">{{ payload.rawText }}</pre>
        </div>
      </div>
    </div>

    <div v-else class="tcp-result-fallback">
      <div class="fallback-title">{{ pointName || $t('iot.auto.collectValue_f219dd') }}</div>
      <pre class="raw-console__body plain">{{ formatCollectValue(value) || '—' }}</pre>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

// ===== parseTcpCollectValue (inlined) =====
/** TCP Client 采集值解析（安规类 JSON / 普通 JSON / 字符串） */

interface SafetyTestDetailItem {
  testItem: string;
  testValue: string;
  testStatus: string;
}

interface SafetyTestPayload {
  barcode: string;
  testStatus: string;
  datetimeCreated?: string;
  workcenterCode?: string;
  groupCode?: string;
  id?: string;
  details: SafetyTestDetailItem[];
  raw: Record<string, any>;
  rawText: string;
}

function isPassStatus(status?: string): boolean {
  const s = String(status || '')
    .trim()
    .toUpperCase();
  return s === 'PASS' || s === 'OK' || s === 'SUCCESS' || s === '良' || s === '合格';
}

function formatCollectValue(value: unknown): string {
  if (value == null) return '';
  if (typeof value === 'number') return formatPlainNumber(value);
  if (typeof value === 'string') return value;
  try {
    return JSON.stringify(value, (_k, v) => (typeof v === 'number' ? formatPlainNumber(v) : v), 2);
  } catch {
    return String(value);
  }
}

/** 避免 JS Number 科学计数法展示 */
function formatPlainNumber(value: number): string {
  if (!Number.isFinite(value)) return String(value);
  const raw = String(value);
  if (!/[eE]/.test(raw)) return raw;
  return value.toLocaleString('en-US', { useGrouping: false, maximumFractionDigits: 20 });
}

function asObject(value: unknown): Record<string, any> | null {
  if (value == null) return null;
  if (typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, any>;
  }
  if (typeof value === 'string') {
    const text = value.trim();
    if (!text.startsWith('{') && !text.startsWith('[')) return null;
    try {
      const parsed = JSON.parse(text);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as Record<string, any>;
      }
    } catch {
      return null;
    }
  }
  return null;
}

function pick(obj: Record<string, any>, keys: string[]): any {
  for (const key of keys) {
    if (obj[key] != null && obj[key] !== '') return obj[key];
    const found = Object.keys(obj).find((k) => k.toLowerCase() === key.toLowerCase());
    if (found && obj[found] != null && obj[found] !== '') return obj[found];
  }
  return undefined;
}

/** 识别安规/测试设备推送的结构化报文 */
function parseSafetyTestPayload(value: unknown): SafetyTestPayload | null {
  const obj = asObject(value);
  if (!obj) return null;

  const detailRaw = pick(obj, ['SFC_DEVICE_TEST_DETAIL', 'TEST_DETAIL', 'details', 'ITEMS']);
  const hasDetail = Array.isArray(detailRaw);
  const hasBarcode = pick(obj, ['BARCODE', 'barcode', 'SFC', 'sfc']) != null;
  const hasStatus = pick(obj, ['TEST_STATUS', 'testStatus', 'STATUS', 'status']) != null;
  if (!hasDetail && !(hasBarcode && hasStatus)) {
    return null;
  }

  const details: SafetyTestDetailItem[] = (hasDetail ? detailRaw : []).map((item: any) => ({
    testItem: String(pick(item, ['TEST_ITEM', 'testItem', 'ITEM', 'name']) ?? ''),
    testValue: String(pick(item, ['TEST_VALUE', 'testValue', 'VALUE', 'value']) ?? ''),
    testStatus: String(pick(item, ['TEST_STATUS', 'testStatus', 'STATUS', 'result']) ?? '')
  }));

  return {
    barcode: String(pick(obj, ['BARCODE', 'barcode', 'SFC', 'sfc']) ?? ''),
    testStatus: String(pick(obj, ['TEST_STATUS', 'testStatus', 'STATUS', 'status']) ?? ''),
    datetimeCreated: pick(obj, ['DATETIME_CREATED', 'datetimeCreated', 'CREATE_TIME', 'createTime']),
    workcenterCode: pick(obj, ['WORKCENTER_CODE', 'workcenterCode', 'WORK_CENTER']),
    groupCode: pick(obj, ['Group_Code', 'GROUP_CODE', 'groupCode']),
    id: pick(obj, ['id', 'ID']) != null ? String(pick(obj, ['id', 'ID'])) : undefined,
    details,
    raw: obj,
    rawText: formatCollectValue(obj)
  };
}

function isStructuredJsonValue(value: unknown): boolean {
  return !!asObject(value) || (typeof value === 'string' && value.trim().startsWith('{'));
}
// ===== end parseTcpCollectValue =====
const props = defineProps<{
  value: unknown;
  pointName?: string;
}>();

const payload = computed(() => parseSafetyTestPayload(props.value));
const overallPass = computed(() => isPassStatus(payload.value?.testStatus));
</script>

<style scoped lang="scss">
.tcp-result-panel {
  width: 100%;
}

.tcp-result-left {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
}

.barcode-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.barcode-label {
  flex: none;
  width: 40px;
  font-size: 14px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.barcode-input {
  flex: 1;
}

.detail-with-status {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 140px;
  gap: 12px;
  align-items: stretch;
}

.detail-table {
  width: 100%;
}

.detail-status {
  font-weight: 700;
  letter-spacing: 0.5px;

  &.is-pass {
    color: #16a34a;
  }

  &.is-ng {
    color: #dc2626;
  }
}

.status-badge {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 120px;
  border-radius: 8px;
  font-size: 42px;
  font-weight: 800;
  letter-spacing: 2px;
  color: #fff;
  user-select: none;

  &.is-pass {
    background: linear-gradient(180deg, #22c55e 0%, #16a34a 100%);
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.18);
  }

  &.is-ng {
    background: linear-gradient(180deg, #ef4444 0%, #dc2626 100%);
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.18);
  }
}

.meta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 18px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.raw-console {
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #1f2937;
  background: #0b1220;
}

.raw-console__title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 12px;
  font-size: 12px;
  color: #cbd5e1;
  background: #111827;
  border-bottom: 1px solid #1f2937;
}

.raw-console__body {
  margin: 0;
  padding: 12px;
  max-height: 240px;
  overflow: auto;
  font-family: Consolas, 'Courier New', monospace;
  font-size: 12px;
  line-height: 1.55;
  color: #e2e8f0;
  white-space: pre-wrap;
  word-break: break-word;

  &.plain {
    border-radius: 8px;
    border: 1px solid #1f2937;
    background: #0b1220;
    max-height: 360px;
  }
}

.fallback-title {
  margin-bottom: 8px;
  font-size: 13px;
  font-weight: 600;
  color: var(--el-text-color-regular);
}

@media (max-width: 900px) {
  .detail-with-status {
    grid-template-columns: 1fr;
  }

  .status-badge {
    min-height: 72px;
    font-size: 32px;
  }
}
</style>
