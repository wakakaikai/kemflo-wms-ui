<template>
  <div class="spray-result-tab">
    <div class="page-head">
      <div>
        <h1>{{ $t('pages.scheduleResults') }}</h1>
        <p>{{ $t('pages.scheduledStartAndFinishTimesAndEfficiencyByOrder') }}</p>
      </div>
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
      <div class="card-title">{{ $t('pages.timelineGanttChart') }}</div>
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
          <div class="legend-item"><span class="legend-color" style="background: #16a34a"></span>{{ resultIncludesDefects ? $t('adminText.allUnits') : $t('adminText.goodUnits') }}</div>
          <div class="legend-item"><span class="legend-color" style="background: #94a3b8"></span>{{ $t('pages.plannedProductionQuantity') }}</div>
          <div class="legend-item"><span class="legend-color" style="background: #f97316"></span>{{ $t('pages.powderChange') }}</div>
        </div>
      </div>
      <div v-else class="empty">{{ $t('pages.noScheduleResults') }}</div>
    </div>

    <div class="card" style="margin-top: 18px">
      <div class="card-title title-row">
        <span>{{ $t('pages.scheduleDetails') }}</span>
        <span v-if="scheduleRows.length && calculatedPayload && !canSubmit && !submitting" class="text-orange-600">{{ $t('sprayReport.recalculate') }}</span>
        <el-button type="primary" :loading="submitting" :disabled="!scheduleRows.length || !canSubmit" @click="submitReports(scheduleRows)">{{ $t('pages.submitProductionReport') }}</el-button>
      </div>
      <div class="table-scroll">
        <table class="schedule-table">
          <thead>
            <tr>
              <th>{{ $t('pages.noLabel') }}</th>
              <th>{{ $t('fields.type') }}</th>
              <th>{{ $t('pages.source') }}</th>
              <th>{{ $t('fields.workOrderNumber') }}</th>
              <th>{{ $t('fields.itemNumber') }}</th>
              <th>{{ $t('pages.powderItem') }}</th>
              <th>{{ $t('pages.productName') }}</th>
              <th>{{ $t('fields.goodQuantity') }}</th>
              <th>{{ $t('pages.defectQuantity') }}</th>
              <th>{{ $t('pages.scheduledQuantity') }}</th>
              <th>{{ $t('pages.theoreticalMinutes') }}</th>
              <th>{{ $t('pages.theoreticalShare') }}</th>
              <th>{{ $t('pages.standardHeadcount') }}</th>
              <th>{{ $t('pages.laborShare') }}</th>
              <th>{{ $t('fields.startTime') }}</th>
              <th>{{ $t('pages.finishTime') }}</th>
              <th>{{ $t('pages.machineTimeMin') }}</th>
              <th>{{ $t('pages.laborTimeMin') }}</th>
              <th>{{ $t('pages.qualityRate') }}</th>
              <th>{{ $t('sprayReport.availability') }}</th>
              <th>{{ $t('pages.performance') }}</th>
              <th>OEE</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in scheduleRows" :key="r.seq">
              <td>{{ r.seq }}</td>
              <td>
                <span class="badge" :class="r.kind === 'changeover' ? 'badge-orange' : 'badge-blue'">
                  {{ r.kind === 'changeover' ? $t('pages.powderChange') : $t('pages.production') }}
                </span>
              </td>
              <td>
                <span v-if="r.kind !== 'changeover'" class="tag" :class="r.is_manual ? 'tag-manual' : 'tag-import'">{{ r.is_manual ? $t('pages.manual') : $t('common.import') }}</span>
              </td>
              <td>{{ r.work_order_no || '—' }}</td>
              <td>{{ r.kind === 'changeover' ? '—' : r.material_code || '—' }}</td>
              <td>{{ r.kind === 'changeover' ? '—' : r.powder || '—' }}</td>
              <td :title="r.material_name">{{ String(r.material_name || '').slice(0, 18) }}</td>
              <template v-if="r.kind === 'changeover'">
                <td>—</td>
                <td>—</td>
              </template>
              <template v-else>
                <td>{{ Number(r.good_qty ?? r.qty_report ?? 0).toFixed(3) }}</td>
                <td>{{ Number(r.defect_qty ?? r.qty_scrapped ?? 0).toFixed(3) }}</td>
              </template>
              <td>
                <template v-if="r.kind !== 'changeover'">
                  {{ Number(r.actual_qty ?? 0).toFixed(3) }}
                  <span class="qty-source" :class="hasActualQuantity(r) ? 'qty-source-actual' : 'qty-source-plan'">
                    {{ hasActualQuantity(r) ? $t('pages.actual') : $t('pages.planned') }}
                  </span>
                </template>
                <span v-else>—</span>
              </td>
              <td>{{ r.kind === 'changeover' ? '—' : theoryMinutes(r).toFixed(3) }}</td>
              <td>{{ r.kind === 'changeover' ? '—' : percent(Number(r.weight || 0)) }}</td>
              <td>{{ r.kind === 'changeover' ? '—' : standardPersonNumber(r).toFixed(3) }}</td>
              <td>{{ r.kind === 'changeover' ? '—' : percent(Number(r.person_weight || 0)) }}</td>
              <td>{{ r.start_time }}</td>
              <td>{{ r.end_time }}</td>
              <td>{{ r.kind === 'changeover' ? '—' : Number(r.effective_duration ?? r.load_duration ?? 0).toFixed(3) }}</td>
              <td>{{ r.kind === 'changeover' ? '—' : Number(r.person_time ?? 0).toFixed(3) }}</td>
              <td>{{ r.kind === 'changeover' ? '—' : percent(Number(r.good_rate || 0) / 100) }}</td>
              <td>{{ r.kind === 'changeover' ? '—' : percent(Number(r.time_rate || 0) / 100) }}</td>
              <td>{{ r.kind === 'changeover' ? '—' : percent(Number(r.speed_rate || 0) / 100) }}</td>
              <td>
                <span v-if="r.kind !== 'changeover'" class="badge" :class="Number(r.oee || 0) >= 0.8 ? 'badge-green' : 'badge-blue'">{{ percent(Number(r.oee || 0), 1) }}</span>
              </td>
            </tr>
            <tr v-if="!scheduleRows.length">
              <td colspan="22" class="empty">{{ $t('pages.calculateTheScheduleInDailyReportingFirst') }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <div class="card" style="margin-top: 18px" v-if="employeeSchedules.length">
      <div class="card-title">{{ $t('pages.workCenterAttendance') }}</div>
      <div class="table-scroll employee-table-scroll">
        <table class="schedule-table">
          <thead>
            <tr>
              <th>{{ $t('fields.employeeNumberAlt') }}</th>
              <th>{{ $t('fields.fullName') }}</th>
              <th>{{ $t('fields.workCenter') }}</th>
              <th>{{ $t('fields.clockInTime') }}</th>
              <th>{{ $t('fields.clockOutTime') }}</th>
              <th>{{ $t('pages.breakMin') }}</th>
              <th>{{ $t('pages.effectiveMinutes') }}</th>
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
import { inject, onMounted } from 'vue';
import { SPRAY_SCHEDULE_CONTEXT } from './sprayScheduleContext';

const state = inject(SPRAY_SCHEDULE_CONTEXT);
if (!state) throw new Error('spray schedule context is not provided');
const { resultIncludesDefects, calculatedPayload, loadResultReports, statCards, ganttModel, scheduleRows, employeeSchedules, standardPersonNumberOf, hasActualQuantity, submitReports, submitting, canSubmit } = state;

// 使用计算快照，避免草稿修改后显示值和提交的工时、OEE 不一致。
const standardPersonNumber = (row: any) => Number(row.personNumber ?? row.person_number ?? standardPersonNumberOf(row) ?? 0);
const theoryMinutes = (row: any) => Number(row.theory_time || 0) * 60;
const percent = (value: number, digits = 2) => `${(Math.max(0, Number(value) || 0) * 100).toFixed(digits)}%`;
onMounted(() => loadResultReports());
</script>

<style scoped>
.spray-result-tab .page-head {
  padding: 12px 4px 18px;
  margin-bottom: 18px;
  border-bottom: 1px solid #e5edf7;
}

.spray-result-tab .page-head h1 {
  color: #123b68;
  font-size: 24px;
  letter-spacing: 0.5px;
}

.spray-result-tab .page-head p {
  color: #7890aa;
  margin-top: 6px;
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
