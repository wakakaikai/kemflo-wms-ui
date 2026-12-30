<template>
  <div class="spray-result-tab">
    <div class="page-head">
      <h1>{{ $t('mes.shopOrderReport.scheduleResults') }}</h1>
    </div>

    <div v-if="statCards.length" class="stat-grid">
      <div v-for="s in statCards" :key="s.label" class="stat" :class="s.cls">
        <div class="stat-label">{{ s.label }}</div>
        <div class="stat-value">
          {{ s.value }}<small v-if="s.unit">{{ s.unit }}</small>
        </div>
      </div>
    </div>

    <div class="card" style="margin-top: 18px">
      <div class="card-title">{{ $t('mes.shopOrderReport.timelineGanttChart') }}</div>
      <div v-if="ganttModel" class="gantt">
        <div class="gantt-axis">
          <span class="gantt-axis-spacer"></span>
          <div class="gantt-axis-track">
            <span v-for="(t, i) in ganttModel.ticks" :key="i" class="gantt-tick" :style="{ left: t.pos + '%' }">{{ t.label }}</span>
          </div>
        </div>
        <div v-for="g in ganttModel.rows" :key="g.seq" class="gantt-row">
          <div class="gantt-label" :title="g.title">{{ g.rowLabel }}</div>
          <div class="gantt-track">
            <div class="gantt-bar" :class="g.cls" :style="{ left: g.left + '%', width: g.width + '%' }" :title="g.title">{{ g.barLabel }}</div>
          </div>
        </div>
        <div class="gantt-legend">
          <div class="legend-item"><span class="legend-color" style="background: #16a34a"></span>{{ resultIncludesDefects ? $t('report.mesReportHRDifferenceData.allUnits') : $t('report.mesReportHRDifferenceData.goodUnits') }}</div>
          <div class="legend-item"><span class="legend-color" style="background: #94a3b8"></span>{{ $t('mes.shopOrderReport.plannedProductionQuantity') }}</div>
          <div class="legend-item"><span class="legend-color" style="background: #f97316"></span>{{ $t('mes.shopOrderReport.powderChange') }}<template v-if="hasPreparation"> / {{ $t('mes.shopOrderReport.preparation') }}</template></div>
        </div>
      </div>
      <div v-else class="empty">{{ $t('mes.shopOrderReport.noScheduleResults') }}</div>
    </div>

    <div class="card" style="margin-top: 18px">
      <div class="card-title title-row">
        <span>{{ $t('mes.shopOrderReport.scheduleDetails') }}</span>
        <span v-if="scheduleRows.length && calculatedPayload && !canSubmit && !submitting" class="text-orange-600">{{ $t('mes.shopOrderReport.sprayReport.recalculate') }}</span>
        <el-button type="primary" :loading="submitting" :disabled="!scheduleRows.length || !canSubmit" @click="submitReports(scheduleRows)">{{ $t('mes.shopOrderReport.submitProductionReport') }}</el-button>
      </div>
      <div class="table-scroll">
        <table class="schedule-table">
          <thead>
            <tr>
              <th>{{ $t('mes.shopOrderReport.noLabel') }}</th>
              <th>{{ $t('common.fields.type') }}</th>
              <th>{{ $t('mes.shopOrderReport.source') }}</th>
              <th>{{ $t('common.fields.workOrderNumber') }}</th>
              <th>{{ $t('common.fields.itemNumber') }}</th>
              <th>{{ $t('mes.shopOrderReport.powderItem') }}</th>
              <th>{{ $t('mes.shopOrderReport.productName') }}</th>
              <th>{{ $t('common.fields.goodQuantity') }}</th>
              <th>{{ $t('mes.shopOrderReport.defectQuantity') }}</th>
              <th>{{ $t('mes.shopOrderReport.scheduledQuantity') }}</th>
              <th>{{ $t('common.fields.standardCapacity') }}</th>
              <th>{{ $t('common.label.standardHeadcount') }}</th>
              <th>{{ $t('mes.shopOrderReport.theoreticalMinutes') }}</th>
              <th>{{ $t('mes.shopOrderReport.theoreticalShare') }}</th>
              <th>{{ $t('mes.shopOrderReport.laborShare') }}</th>
              <th>{{ $t('common.fields.startTime') }}</th>
              <th>{{ $t('mes.shopOrderReport.finishTime') }}</th>
              <th>{{ $t('mes.shopOrderReport.machineTimeMin') }}</th>
              <th>{{ $t('mes.shopOrderReport.laborTimeMin') }}</th>
              <th>{{ $t('common.label.qualityRate') }}</th>
              <th>{{ $t('mes.shopOrderReport.sprayReport.availability') }}</th>
              <th>{{ $t('common.label.performance') }}</th>
              <th>OEE</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(r, index) in scheduleRows" :key="r.seq">
              <td>{{ r.seq }}</td>
              <td>
                <span class="badge" :class="r.kind !== 'production' ? 'badge-orange' : 'badge-blue'">
                  {{ r.kind === 'preparation' ? $t('mes.shopOrderReport.preparation') : r.kind === 'changeover' ? $t('mes.shopOrderReport.powderChange') : $t('mes.shopOrderReport.production') }}
                </span>
              </td>
              <td>
                <span v-if="r.kind === 'production'" class="tag" :class="r.is_manual ? 'tag-manual' : 'tag-import'">{{ r.is_manual ? $t('mes.shopOrderReport.manual') : $t('common.action.import') }}</span>
              </td>
              <td>{{ r.work_order_no || '—' }}</td>
              <td>{{ r.kind !== 'production' ? '—' : r.material_code || '—' }}</td>
              <td>{{ r.kind !== 'production' ? '—' : r.powder || '—' }}</td>
              <td :title="r.material_name">{{ String(r.material_name || '').slice(0, 18) }}</td>
              <template v-if="r.kind !== 'production'">
                <td>—</td>
                <td>—</td>
              </template>
              <template v-else>
                <td>{{ Number(r.good_qty ?? r.qty_report ?? 0).toFixed(3) }}</td>
                <td>{{ Number(r.defect_qty ?? r.qty_scrapped ?? 0).toFixed(3) }}</td>
              </template>
              <td>
                <template v-if="r.kind === 'production'">
                  {{ Number(r.actual_qty ?? 0).toFixed(3) }}
                  <span class="qty-source" :class="hasActualQuantity(r) ? 'qty-source-actual' : 'qty-source-plan'">
                    {{ hasActualQuantity(r) ? $t('mes.shopOrderReport.actual') : $t('common.label.planned') }}
                  </span>
                </template>
                <span v-else>—</span>
              </td>
              <td>{{ r.kind !== 'production' ? '—' : sprayCapacity(r).toFixed(3) }}</td>
              <td>{{ r.kind !== 'production' ? '—' : standardPersonNumber(r).toFixed(3) }}</td>
              <td>{{ r.kind !== 'production' ? '—' : theoryMinutes(r).toFixed(3) }}</td>
              <td>{{ r.kind !== 'production' ? '—' : theoryShares[index] }}</td>
              <td>{{ r.kind !== 'production' ? '—' : laborShares[index] }}</td>
              <td>{{ r.start_time }}</td>
              <td>{{ r.end_time }}</td>
              <td>{{ r.kind !== 'production' ? '—' : Number(r.effective_duration ?? r.load_duration ?? 0).toFixed(3) }}</td>
              <td>{{ r.kind !== 'production' ? '—' : Number(r.person_time ?? 0).toFixed(3) }}</td>
              <td>{{ r.kind !== 'production' ? '—' : percent(Number(r.good_rate || 0) / 100) }}</td>
              <td>{{ r.kind !== 'production' ? '—' : percent(Number(r.time_rate || 0) / 100) }}</td>
              <td>{{ r.kind !== 'production' ? '—' : percent(Number(r.speed_rate || 0) / 100) }}</td>
              <td>
                <span v-if="r.kind === 'production'" class="badge" :class="Number(r.oee || 0) >= 0.8 ? 'badge-green' : 'badge-blue'">{{ percent(Number(r.oee || 0), 1) }}</span>
              </td>
            </tr>
            <tr v-if="!scheduleRows.length">
              <td colspan="23" class="empty">{{ $t('mes.shopOrderReport.calculateTheScheduleInDailyReportingFirst') }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <div class="card" style="margin-top: 18px" v-if="employeeSchedules.length">
      <div class="card-title">{{ $t('mes.shopOrderReport.workCenterAttendance') }}</div>
      <div class="table-scroll employee-table-scroll">
        <table class="schedule-table">
          <thead>
            <tr>
              <th>{{ $t('common.fields.employeeNumberAlt') }}</th>
              <th>{{ $t('common.fields.fullName') }}</th>
              <th>{{ $t('common.fields.workCenter') }}</th>
              <th>{{ $t('common.fields.clockInTime') }}</th>
              <th>{{ $t('common.fields.clockOutTime') }}</th>
              <th>{{ $t('mes.shopOrderReport.breakMin') }}</th>
              <th>{{ $t('mes.shopOrderReport.effectiveMinutes') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in employeeSchedules" :key="`${item.binding_id || ''}-${item.employee_id}-${item.detail_id}-${item.work_order_no}-${item.on_line_time}`">
              <td>{{ item.employee_id }}</td>
              <td>{{ item.employee_name || '—' }}</td>
              <td>{{ item.work_center || '—' }}</td>
              <td>{{ item.on_line_time }}</td>
              <td>{{ item.off_line_time }}</td>
              <td>{{ Number(item.rest_duration || 0).toFixed(2) }}</td>
              <td>{{ Number(item.duration_minutes || 0).toFixed(2) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, inject, onMounted } from 'vue';
import { sprayCapacity } from './sprayCapacity';
import { displayShares } from './sprayOee';
import { SPRAY_SCHEDULE_CONTEXT } from './sprayScheduleContext';

const state = inject(SPRAY_SCHEDULE_CONTEXT);
if (!state) throw new Error('spray schedule context is not provided');
const { resultIncludesDefects, calculatedPayload, loadResultReports, statCards, ganttModel, scheduleRows, employeeSchedules, standardPersonNumberOf, hasActualQuantity, submitReports, submitting, canSubmit } = state;

const sharesFor = (field: 'weight' | 'person_weight') =>
  computed(() => displayShares(scheduleRows.value.map((row: any) => (row.kind === 'production' ? row[field] : 0))));
const theoryShares = sharesFor('weight');
const laborShares = sharesFor('person_weight');

// 使用计算快照，避免草稿修改后显示值和提交的工时、OEE 不一致。
const hasPreparation = computed(() => scheduleRows.value.some((row: any) => row.kind === 'preparation'));
const standardPersonNumber = (row: any) => Number(row.standardPersonNumber ?? row.standard_person_number ?? row.personNumber ?? row.person_number ?? standardPersonNumberOf(row) ?? 0);
const theoryMinutes = (row: any) => Number(row.theory_time || 0) * 60;
const percent = (value: number, digits = 2) => `${(Math.max(0, Number(value) || 0) * 100).toFixed(digits)}%`;
onMounted(() => loadResultReports());
</script>

<style scoped>
.spray-result-tab .page-head {
  padding: 4px 4px 0;
  margin-bottom: 10px;
}

.spray-result-tab .page-head h1 {
  color: #123b68;
  font-size: 24px;
  letter-spacing: 0.5px;
}

.spray-result-tab .card {
  overflow: hidden;
  border: 1px solid #e1eaf5;
  border-radius: 14px;
  background: linear-gradient(180deg, #fff 0%, #fbfdff 100%);
  box-shadow: 0 8px 24px rgba(31, 71, 122, 0.07);
}

.spray-result-tab .card-title {
  color: #153b67;
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 0.2px;
}

.spray-result-tab .card-title:not(.title-row)::before {
  display: inline-block;
  width: 4px;
  height: 18px;
  margin-right: 9px;
  border-radius: 4px;
  background: linear-gradient(180deg, #2563eb, #60a5fa);
  content: '';
  vertical-align: -3px;
}

.spray-result-tab .stat-grid {
  gap: 16px;
}

.spray-result-tab .stat {
  position: relative;
  min-height: 92px;
  padding: 16px 18px;
  border-color: #e0e9f4;
  border-radius: 14px;
  box-shadow: 0 6px 18px rgba(31, 71, 122, 0.08);
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}

.spray-result-tab .stat:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 22px rgba(31, 71, 122, 0.13);
}

.spray-result-tab .stat::after {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 42px;
  height: 42px;
  border-radius: 42px 0 14px;
  background: rgba(59, 130, 246, 0.06);
  content: '';
}

.spray-result-tab .title-row {
  min-height: 32px;
  margin-bottom: 14px;
}

.spray-result-tab .title-row > span {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.spray-result-tab .title-row > span::before {
  width: 4px;
  height: 18px;
  border-radius: 3px;
  background: #3b82f6;
  content: '';
}

.spray-result-tab .gantt {
  padding: 12px 4px 4px;
  border-radius: 10px;
  background: linear-gradient(180deg, #fbfdff 0%, #f7fbff 100%);
}

.spray-result-tab .gantt-row {
  min-height: 31px;
  margin-bottom: 3px;
}

.spray-result-tab .gantt-track {
  border: 1px solid #edf2f8;
  background: #f1f5f9;
  box-shadow: inset 0 1px 2px rgba(30, 64, 175, 0.04);
}

.spray-result-tab .gantt-bar {
  box-shadow: 0 2px 6px rgba(22, 101, 52, 0.18);
}

.spray-result-tab .gantt-bar.change {
  box-shadow: 0 2px 6px rgba(234, 88, 12, 0.2);
}

.spray-result-tab .table-scroll {
  max-height: 520px;
  border-color: #dfe7f1;
  border-radius: 10px;
  background: #fff;
}

.spray-result-tab .schedule-table {
  min-width: 1480px;
  table-layout: auto;
}

.spray-result-tab .schedule-table th {
  height: 44px;
  padding: 10px 12px;
  border-bottom: 1px solid #dfe7f1;
  background: linear-gradient(180deg, #f7faff 0%, #eef4fb 100%);
  color: #48627e;
  font-size: 12px;
  font-weight: 700;
  text-align: center;
  letter-spacing: 0.15px;
}

.spray-result-tab .schedule-table td {
  height: 46px;
  padding: 9px 12px;
  border-bottom: 1px solid #edf2f7;
  color: #334155;
  font-variant-numeric: tabular-nums;
  text-align: center;
}

.spray-result-tab .schedule-table tbody tr:nth-child(even) {
  background: #fbfdff;
}

.spray-result-tab .schedule-table tbody tr:not(:last-child):hover {
  background: #f0f7ff;
}

.spray-result-tab .schedule-table th:nth-child(4),
.spray-result-tab .schedule-table td:nth-child(4),
.spray-result-tab .schedule-table th:nth-child(7),
.spray-result-tab .schedule-table td:nth-child(7) {
  text-align: left;
}

.spray-result-tab .schedule-table td:nth-child(4) {
  color: #1e3a5f;
  font-weight: 600;
}

.spray-result-tab .schedule-table td:nth-child(8),
.spray-result-tab .schedule-table td:nth-child(9),
.spray-result-tab .schedule-table td:nth-child(10),
.spray-result-tab .schedule-table td:nth-child(11),
.spray-result-tab .schedule-table td:nth-child(12),
.spray-result-tab .schedule-table td:nth-child(15),
.spray-result-tab .schedule-table td:nth-child(16) {
  color: #1f4f85;
  font-weight: 600;
}

.spray-result-tab .schedule-table .badge {
  min-width: 42px;
  padding: 3px 9px;
  border-radius: 999px;
}

.spray-result-tab .schedule-table .badge-green {
  box-shadow: inset 0 0 0 1px rgba(22, 163, 74, 0.12);
}

.spray-result-tab .qty-source {
  display: inline-block;
  margin-left: 6px;
  padding: 2px 6px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  line-height: 1.2;
}

.spray-result-tab .qty-source-actual {
  background: #eafaf0;
  color: #15803d;
}

.spray-result-tab .qty-source-plan {
  background: #f1f5f9;
  color: #64748b;
}

.spray-result-tab .schedule-table .empty {
  height: 120px;
  color: #94a3b8;
  font-weight: 400;
}

.spray-result-tab .employee-table-scroll {
  max-height: none;
  overflow: visible;
}

.spray-result-tab .employee-table-scroll .schedule-table {
  width: 100%;
  min-width: 0;
  table-layout: fixed;
}

.spray-result-tab .employee-table-scroll .schedule-table th,
.spray-result-tab .employee-table-scroll .schedule-table td {
  padding: 8px 10px;
  white-space: normal;
  overflow-wrap: anywhere;
}

.spray-result-tab .employee-table-scroll .schedule-table th:nth-child(1),
.spray-result-tab .employee-table-scroll .schedule-table td:nth-child(1) {
  width: 12%;
}
.spray-result-tab .employee-table-scroll .schedule-table th:nth-child(2),
.spray-result-tab .employee-table-scroll .schedule-table td:nth-child(2) {
  width: 14%;
}
.spray-result-tab .employee-table-scroll .schedule-table th:nth-child(3),
.spray-result-tab .employee-table-scroll .schedule-table td:nth-child(3) {
  width: 16%;
}
.spray-result-tab .employee-table-scroll .schedule-table th:nth-child(4),
.spray-result-tab .employee-table-scroll .schedule-table td:nth-child(4),
.spray-result-tab .employee-table-scroll .schedule-table th:nth-child(5),
.spray-result-tab .employee-table-scroll .schedule-table td:nth-child(5) {
  width: 17%;
}
.spray-result-tab .employee-table-scroll .schedule-table th:nth-child(6),
.spray-result-tab .employee-table-scroll .schedule-table td:nth-child(6),
.spray-result-tab .employee-table-scroll .schedule-table th:nth-child(7),
.spray-result-tab .employee-table-scroll .schedule-table td:nth-child(7) {
  width: 12%;
}

@media (max-width: 1100px) {
  .spray-result-tab .stat-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}
</style>
