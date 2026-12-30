<template>
  <div v-loading="loading" class="shortage-fulfillment-panel">
    <el-alert class="fulfillment-hint" type="info" :closable="false" show-icon> {{ $t('wms.auto.simulateTheDeductionFrom_00daea') }} </el-alert>

    <div class="fulfillment-toolbar">
      <el-button type="primary" :loading="loading" @click="analyzeAll">{{ $t('wms.shortageTask.analyzeAllShortages') }}</el-button>
      <span v-if="result" class="analyzed-meta"> {{ $t('wms.auto.analyzed_38d69c') }} {{ result.summary.shortageLineCount }} {{ $t('wms.auto.shortageItems_40dd8a') }} {{ result.summary.demandCount }} {{ $t('wms.auto.demandOrders_6335d4') }} </span>
    </div>

    <div v-if="result" class="summary-grid">
      <div class="summary-card">
        <span class="summary-label">{{ $t('wms.auto.numberOfDemandOrders_d5b1fb') }}</span>
        <span class="summary-value">{{ result.summary.demandCount }}</span>
      </div>
      <div class="summary-card success">
        <span class="summary-label">{{ $t('wms.auto.fullyMet_db98c1') }}</span>
        <span class="summary-value">{{ result.summary.fullCount }}</span>
      </div>
      <div class="summary-card warning">
        <span class="summary-label">{{ $t('wms.auto.partiallyMet_1b9279') }}</span>
        <span class="summary-value">{{ result.summary.partialCount }}</span>
      </div>
      <div class="summary-card danger">
        <span class="summary-label">{{ $t('wms.auto.cannotBeMet_6cc47d') }}</span>
        <span class="summary-value">{{ result.summary.noneCount }}</span>
      </div>
      <div class="summary-card">
        <span class="summary-label">{{ $t('wms.auto.totalMaterialShortage_01852e') }}</span>
        <span class="summary-value">{{ formatQty(result.summary.totalShortageQty) }}</span>
      </div>
      <div class="summary-card primary">
        <span class="summary-label">{{ $t('wms.auto.allocatableQuantity_5a8964') }}</span>
        <span class="summary-value">{{ formatQty(result.summary.totalAllocatedQty) }}</span>
      </div>
      <div class="summary-card">
        <span class="summary-label">{{ $t('wms.auto.totalAmountStillNeeded_4e0b8a') }}</span>
        <span class="summary-value">{{ formatQty(result.summary.totalRemainingQty) }}</span>
      </div>
      <div class="summary-card">
        <span class="summary-label">{{ $t('wms.auto.inventoryPool_5793f0') }}</span>
        <span class="summary-value">{{ result.summary.poolMaterialCount }}</span>
      </div>
    </div>

    <el-table v-if="result" :data="result.demands" border stripe row-key="demandNo" default-expand-all>
      <el-table-column type="expand">
        <template #default="{ row }">
          <el-table :data="row.lines" border stripe size="small" class="expand-line-table">
            <el-table-column prop="workOrderNo" :label="$t('common.fields.workOrderNumber')" width="120" />
            <el-table-column prop="materialCode" :label="$t('common.fields.materialCode')" min-width="120" />
            <el-table-column prop="materialName" :label="$t('common.fields.materialDescription')" min-width="150" show-overflow-tooltip />
            <el-table-column :label="$t('common.fields.stockType')" width="100" align="center">
              <template #default="{ row: line }">
                <el-tag size="small" :type="line.shortageInventoryType === 'SALES_ORDER' ? 'warning' : 'info'">
                  {{ line.shortageInventoryType === 'SALES_ORDER' ? $t('common.entity.salesOrder') : $t('wms.auto.unrestricted_901767') }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column :label="$t('wms.auto.poolAvailableBefore_2ad04f')" align="right" width="108">
              <template #default="{ row: line }">{{ formatQty(line.poolAvailableBefore) }}</template>
            </el-table-column>
            <el-table-column :label="$t('wms.common.shortage')" align="right" width="96">
              <template #default="{ row: line }"><span class="shortage-qty">{{ formatQty(line.shortageQty) }}</span></template>
            </el-table-column>
            <el-table-column :label="$t('wms.auto.assignable_4a6073')" align="right" width="96">
              <template #default="{ row: line }"><span class="allocated-qty">{{ formatQty(line.allocatedQty) }}</span></template>
            </el-table-column>
            <el-table-column :label="$t('wms.auto.stillMissing_c94942')" align="right" width="96">
              <template #default="{ row: line }"><span class="remaining-qty">{{ formatQty(line.remainingQty) }}</span></template>
            </el-table-column>
            <el-table-column prop="unit" :label="$t('common.fields.unit')" width="64" align="center" />
          </el-table>
        </template>
      </el-table-column>
      <el-table-column :label="$t('common.fields.sequenceNumber')" width="64" align="center">
        <template #default="{ row }">{{ row.sortOrder }}</template>
      </el-table-column>
      <el-table-column :label="$t('common.fields.demandNumber')" min-width="140">
        <template #default="{ row }">
          <el-link v-if="row.demandNo" type="primary" @click="$emit('demand-detail', row)">{{ row.demandNo }}</el-link>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column :label="$t('wms.auto.demandTime_02985e')" prop="demandCreateTime" min-width="160" show-overflow-tooltip />
      <el-table-column :label="$t('wms.common.materialRecipient')" min-width="120" show-overflow-tooltip>
        <template #default="{ row }">{{ formatMaterialUser(row) }}</template>
      </el-table-column>
      <el-table-column :label="$t('wms.common.shortageLines')" width="80" align="center">
        <template #default="{ row }">{{ row.lineCount }}</template>
      </el-table-column>
      <el-table-column :label="$t('wms.auto.materialShortageQuantity_3928ef')" align="right" width="96">
        <template #default="{ row }">{{ formatQty(row.totalShortageQty) }}</template>
      </el-table-column>
      <el-table-column :label="$t('wms.auto.assignable_4a6073')" align="right" width="96">
        <template #default="{ row }">{{ formatQty(row.totalAllocatedQty) }}</template>
      </el-table-column>
      <el-table-column :label="$t('wms.auto.stillMissing_c94942')" align="right" width="96">
        <template #default="{ row }">{{ formatQty(row.totalRemainingQty) }}</template>
      </el-table-column>
      <el-table-column :label="$t('wms.auto.fulfillmentRate_a660d6')" width="88" align="center">
        <template #default="{ row }">{{ formatRate(row.fulfillmentRate) }}%</template>
      </el-table-column>
      <el-table-column :label="$t('wms.auto.satisfactionStatus_4e36ee')" width="108" align="center" fixed="right">
        <template #default="{ row }">
          <el-tag :type="shortageFulfillmentStatusTag(row.fulfillmentStatus)" size="small">
            {{ shortageFulfillmentStatusLabel(row.fulfillmentStatus) }}
          </el-tag>
        </template>
      </el-table-column>
    </el-table>

    <el-empty v-else-if="!loading" :description="$t('wms.auto.clickOneClickAnalysis_3a98e8')" />

    <el-collapse v-if="result?.pools.length" v-model="poolCollapseOpen" class="pool-collapse">
      <el-collapse-item :title="$t('wms.auto.sharedInventoryPoolDetails_a1ffe9')" name="pool">
        <el-table :data="result.pools" border stripe size="small" max-height="320">
          <el-table-column prop="materialCode" :label="$t('common.fields.materialCode')" min-width="120" />
          <el-table-column prop="materialName" :label="$t('common.fields.materialDescription')" min-width="150" show-overflow-tooltip />
          <el-table-column :label="$t('common.fields.stockType')" width="100" align="center">
            <template #default="{ row }">
              <el-tag size="small" :type="row.shortageInventoryType === 'SALES_ORDER' ? 'warning' : 'info'">
                {{ row.shortageInventoryType === 'SALES_ORDER' ? $t('common.entity.salesOrder') : $t('wms.auto.unrestricted_901767') }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column :label="$t('wms.common.salesOrderNo')" prop="salesOrderNo" min-width="120" show-overflow-tooltip />
          <el-table-column :label="$t('common.fields.lineItem')" prop="salesOrderItem" width="88" show-overflow-tooltip />
          <el-table-column :label="$t('wms.auto.totalPoolQuantity_086d2d')" align="right" width="96">
            <template #default="{ row }">{{ formatQty(row.initialQty) }}</template>
          </el-table-column>
          <el-table-column :label="$t('wms.common.allocated')" align="right" width="96">
            <template #default="{ row }">{{ formatQty(row.allocatedQty) }}</template>
          </el-table-column>
          <el-table-column :label="$t('wms.auto.remaining_f37c03')" align="right" width="96">
            <template #default="{ row }">{{ formatQty(row.remainingQty) }}</template>
          </el-table-column>
          <el-table-column prop="unit" :label="$t('common.fields.unit')" width="64" align="center" />
        </el-table>
      </el-collapse-item>
    </el-collapse>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import {
  loadShortageFulfillmentSimulation,
  shortageFulfillmentStatusLabel,
  shortageFulfillmentStatusTag,
  type ShortageFulfillmentDemandResult,
  type ShortageFulfillmentSimulationResult
} from '@/api/wms/shortageTask';
import { formatQty } from '@/utils/ruoyi';

defineEmits<{
  'demand-detail': [row: ShortageFulfillmentDemandResult];
}>();

const loading = ref(false);
const result = ref<ShortageFulfillmentSimulationResult | null>(null);
const poolCollapseOpen = ref<string[]>(['pool']);

function formatMaterialUser(row: ShortageFulfillmentDemandResult) {
  const name = String(row.materialUserName || '').trim();
  const code = String(row.materialUserCode || '').trim();
  if (name && code) return `${name} (${code})`;
  return name || code || '-';
}

function formatRate(rate?: number) {
  const n = Number(rate ?? 0);
  if (!Number.isFinite(n)) return '-';
  return n.toFixed(1);
}

async function analyzeAll() {
  loading.value = true;
  try {
    result.value = await loadShortageFulfillmentSimulation();
  } finally {
    loading.value = false;
  }
}

async function reload() {
  await analyzeAll();
}

defineExpose({ reload, analyzeAll });
</script>

<style scoped lang="scss">
.shortage-fulfillment-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.fulfillment-hint {
  margin-bottom: 0;
}

.fulfillment-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.analyzed-meta {
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 10px;
}

.summary-card {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 10px 12px;
  border-radius: 8px;
  background: var(--el-fill-color-light);
  border: 1px solid var(--el-border-color-lighter);

  &.success .summary-value {
    color: var(--el-color-success);
  }

  &.warning .summary-value {
    color: var(--el-color-warning);
  }

  &.danger .summary-value {
    color: var(--el-color-danger);
  }

  &.primary .summary-value {
    color: var(--el-color-primary);
  }
}

.summary-label {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.summary-value {
  font-size: 20px;
  font-weight: 700;
  color: var(--el-text-color-primary);
}

.expand-line-table {
  margin: 4px 0 8px;
}

.shortage-qty {
  color: var(--el-color-danger);
  font-weight: 600;
}

.allocated-qty {
  color: var(--el-color-success);
  font-weight: 600;
}

.remaining-qty {
  color: var(--el-color-warning-dark-2);
  font-weight: 600;
}

.pool-collapse {
  margin-top: 4px;
}
</style>
