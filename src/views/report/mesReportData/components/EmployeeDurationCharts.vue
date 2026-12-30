<template>
  <div class="employee-duration-charts" :class="{ 'is-fill': fillHeight }">
  <div class="chart-summary">
    <div class="summary-item primary">
      <span>{{ $t('report.auto.totalAttendance_feb90b') }}</span>
      <strong>{{ formatDisplayDuration(totalStats.totalDuration) }}</strong>
    </div>
    <div class="summary-item operation">
      <span>{{ $t('report.auto.totalOperations_932884') }}</span>
      <strong>{{ formatDisplayDuration(totalStats.operationDuration) }}</strong>
    </div>
    <div class="summary-item effective">
      <span>{{ $t('common.fields.validityPeriod') }}</span>
      <strong>{{ formatDisplayDuration(totalStats.effectiveDuration) }}</strong>
    </div>
    <div class="summary-item warning">
      <span>{{ $t('report.auto.duplicateLaunch_707628') }}</span>
      <strong>{{ formatDisplayDuration(totalStats.duplicateDuration) }}</strong>
    </div>
    <div class="summary-item">
      <span>{{ $t('report.auto.numberOfEmployees_81625f') }}</span>
      <strong>{{ totalStats.employeeCount }}</strong>
    </div>
  </div>

  <div class="chart-grid">
    <div class="chart-panel">
      <div class="chart-title">
        <span>{{ $t('report.auto.individualDailyAttendanceTrend_3af994') }}</span>
        <small>{{ props.employeeId ? `${$t('common.fields.employeeNumber')} ${props.employeeId}` : $t('report.auto.automaticallyDisplayTheEmployee_472722') }}</small>
      </div>
      <div class="trend-employee">{{ trendEmployeeLabel }}</div>
      <div ref="employeeTrendRef" class="chart-box"></div>
    </div>
    <div class="chart-panel">
      <div class="chart-title">
        <span>{{ $t('report.auto.topEmployeesByCumulative_1d3a66') }}</span>
        <small>{{ $t('report.auto.byTotalOperations_42152a') }}{{ unitLabel }}{{ $t('common.label.sortOrder') }}</small>
      </div>
      <div ref="employeeTopRef" class="chart-box"></div>
    </div>
    <div class="chart-panel">
      <div class="chart-title">
        <span>{{ $t('report.auto.topForRepeatedLogins_e7af79') }}</span>
        <small>{{ $t('report.auto.byRepeatedGoLives_41f205') }}{{ unitLabel }}{{ $t('common.label.sortOrder') }}</small>
      </div>
      <div ref="duplicateTopRef" class="chart-box"></div>
    </div>
    <div class="chart-panel">
      <div class="chart-title">
        <span>{{ $t('report.auto.dailyOperationsAndRepetition_5c4236') }}</span>
        <small>{{ $t('report.auto.comparisonOfOperationsAnd_06f498') }}</small>
      </div>
      <div ref="dailyCompareRef" class="chart-box"></div>
    </div>
  </div>
  </div>
</template>

<script setup lang="ts">
import { translateMessage } from '@/utils/i18n';
import * as echarts from 'echarts';
import type { ShopOrderReportEmployeeDurationChartVO } from '@/api/mes/shopOrderReport/types';

const props = defineProps<{
  /** 后端根据完整查询范围生成的图表聚合结果。 */
  chartData?: ShopOrderReportEmployeeDurationChartVO;
  employeeId?: string;
  displayUnit?: 'hour' | 'minute';
  fillHeight?: boolean;
}>();

const employeeTrendRef = ref<HTMLDivElement>();
const employeeTopRef = ref<HTMLDivElement>();
const duplicateTopRef = ref<HTMLDivElement>();
const dailyCompareRef = ref<HTMLDivElement>();

let employeeTrendChart: echarts.ECharts | undefined;
let employeeTopChart: echarts.ECharts | undefined;
let duplicateTopChart: echarts.ECharts | undefined;
let dailyCompareChart: echarts.ECharts | undefined;

const palette = {
  blue: '#2563eb',
  cyan: '#0f766e',
  green: '#15803d',
  orange: '#ea580c',
  amber: '#f59e0b',
  red: '#e11d48',
  indigo: '#1d4ed8',
  text: '#111827',
  subText: '#6b7280',
  muted: '#9ca3af',
  border: '#e5e7eb',
  split: '#f1f5f9'
};

const commonTooltip = {
  trigger: 'axis',
  confine: true,
  backgroundColor: '#ffffff',
  borderColor: '#e5e7eb',
  borderWidth: 1,
  padding: [8, 10],
  textStyle: {
    color: palette.text,
    fontSize: 12
  },
  extraCssText: 'box-shadow:0 10px 24px rgba(15,23,42,.12);border-radius:6px;',
  axisPointer: {
    type: 'line',
    lineStyle: {
      color: '#cbd5e1',
      width: 1
    }
  },
  valueFormatter: (value: number) => formatDurationByDisplayValue(value)
};

const commonGrid = { left: 18, right: 44, top: 54, bottom: 22, containLabel: true };

const categoryAxis = (data: string[], rotate = 0) => ({
  type: 'category',
  data,
  boundaryGap: true,
  axisTick: { show: false },
  axisLine: { lineStyle: { color: palette.border } },
  axisLabel: { color: palette.subText, rotate, hideOverlap: true, margin: 12 }
});

const valueAxis = () => ({
  type: 'value',
  splitNumber: 4,
  splitLine: { lineStyle: { color: palette.split } },
  axisLabel: { color: palette.subText, formatter: (value: number) => compactDurationByDisplayValue(value) },
  axisLine: { show: false },
  axisTick: { show: false }
});

const emptyGraphic = (show: boolean) => ({
  type: 'text',
  left: 'center',
  top: 'middle',
  silent: true,
  invisible: !show,
  style: {
    text: translateMessage('report.auto.noChartDataAvailable_66d040'),
    fill: palette.muted,
    fontSize: 13
  }
});

const lineSeries = (name: string, data: number[], color: string) => ({
  name,
  type: 'line',
  smooth: true,
  symbol: 'emptyCircle',
  symbolSize: 7,
  showSymbol: true,
  lineStyle: { width: 2.5, color },
  itemStyle: { color, borderColor: color, borderWidth: 2 },
  emphasis: { focus: 'series' },
  markLine: {
    symbol: 'none',
    label: {
      position: 'end',
      color,
      padding: [0, 2],
      formatter: ({ value }: { value: number }) => compactDurationByDisplayValue(value)
    },
    lineStyle: {
      color,
      type: 'dashed',
      width: 1
    },
    data: [{ type: 'average', name: `${name}${translateMessage('report.auto.average_d1454e')}` }]
  },
  data
});

const barSeries = (name: string, data: number[], color: string) => ({
  name,
  type: 'bar',
  barWidth: 12,
  barMaxWidth: 18,
  label: {
    show: true,
    position: 'right',
    color: palette.subText,
    fontSize: 11,
    formatter: ({ value }: { value: number }) => compactDurationByDisplayValue(value)
  },
  itemStyle: {
    borderRadius: [3, 3, 3, 3],
    color
  },
  emphasis: { focus: 'series' },
  data
});

/** 将图表汇总指标从后端分钟单位转换为当前页面展示单位。 */
const totalStats = computed(() => {
  const stats = props.chartData?.totalStats;
  return {
    totalDuration: toDisplayValue(stats?.totalDuration),
    operationDuration: toDisplayValue(stats?.operationDuration),
    effectiveDuration: toDisplayValue(stats?.effectiveDuration),
    duplicateDuration: toDisplayValue(stats?.duplicateDuration),
    employeeCount: Number(stats?.employeeCount || 0)
  };
});

const trendEmployeeLabel = computed(() => {
  const employeeId = props.chartData?.trendEmployeeId || props.employeeId;
  const employeeName = props.chartData?.trendEmployeeName;
  if (!employeeId && !employeeName) {
    return '自动展示出勤最高员工';
  }
  return formatEmployeeLabel(employeeName, employeeId);
});

const unitLabel = computed(() => (props.displayUnit === 'minute' ? '分钟' : '小时'));

const toDisplayValue = (minute?: number) => {
  const value = Number(minute || 0);
  return props.displayUnit === 'minute' ? value : Number((value / 60).toFixed(2));
};

const formatDisplayNumber = (value?: number) => {
  const numberValue = Number(value || 0);
  if (props.displayUnit === 'minute') {
    return numberValue.toLocaleString();
  }
  return numberValue.toFixed(2);
};

const formatDisplayDuration = (value?: number) => `${formatDisplayNumber(value)} ${unitLabel.value}`;

const formatDurationByDisplayValue = (value?: number) => `${formatDisplayNumber(value)} ${unitLabel.value}`;

const compactDurationByDisplayValue = (value?: number) => {
  const numberValue = Number(value || 0);
  if (numberValue >= 10000) {
    return `${Math.round(numberValue / 1000) / 10}万`;
  }
  return props.displayUnit === 'minute' ? `${numberValue}` : numberValue.toFixed(2);
};

const formatEmployeeLabel = (employeeName?: string, employeeId?: string) => {
  if (employeeName && employeeId) {
    return `${employeeId} ${employeeName} `;
  }
  return employeeName || employeeId || '-';
};

const initCharts = () => {
  if (employeeTrendRef.value && !employeeTrendChart) {
    employeeTrendChart = echarts.init(employeeTrendRef.value);
  }
  if (employeeTopRef.value && !employeeTopChart) {
    employeeTopChart = echarts.init(employeeTopRef.value);
  }
  if (duplicateTopRef.value && !duplicateTopChart) {
    duplicateTopChart = echarts.init(duplicateTopRef.value);
  }
  if (dailyCompareRef.value && !dailyCompareChart) {
    dailyCompareChart = echarts.init(dailyCompareRef.value);
  }
};

const renderCharts = () => {
  initCharts();
  renderEmployeeTrend();
  renderEmployeeTop();
  renderDuplicateTop();
  renderDailyCompare();
  nextTick(resizeCharts);
};

const renderEmployeeTrend = () => {
  // 专用图表接口已经确定目标员工并按日期返回趋势，此处只负责单位转换。
  const rows = (props.chartData?.employeeDailyTrend || []).map((item) => ({
    ...item,
    totalDuration: toDisplayValue(item.totalDuration),
    operationDuration: toDisplayValue(item.operationDuration),
    effectiveDuration: toDisplayValue(item.effectiveDuration)
  }));
  employeeTrendChart?.setOption(
    {
      color: [palette.blue, palette.orange, palette.green],
      tooltip: commonTooltip,
      legend: {
        top: 0,
        right: 0,
        icon: 'circle',
        itemWidth: 8,
        itemHeight: 8,
        selected: { '总出勤': false, '总操作': true, '总有效': false },
        textStyle: { color: palette.subText }
      },
      grid: commonGrid,
      graphic: emptyGraphic(!rows.length),
      xAxis: categoryAxis(
        rows.map((item) => item.reportDate),
        rows.length > 8 ? 35 : 0
      ),
      yAxis: valueAxis(),
      series: [
        lineSeries(
          '总出勤',
          rows.map((item) => item.totalDuration),
          palette.blue
        ),
        lineSeries(
          '总操作',
          rows.map((item) => item.operationDuration),
          palette.orange
        ),
        lineSeries(
          '总有效',
          rows.map((item) => item.effectiveDuration),
          palette.green
        )
      ]
    },
    true
  );
};

const renderEmployeeTop = () => {
  // 后端已经按累计操作时长取TOP10，反转后适配横向柱状图由下到上的显示顺序。
  const rows = (props.chartData?.employeeTop10 || [])
    .map((item) => ({ ...item, operationDuration: toDisplayValue(item.operationDuration) }))
    .reverse();
  employeeTopChart?.setOption(
    {
      tooltip: commonTooltip,
      grid: { left: 28, right: 54, top: 12, bottom: 10, containLabel: true },
      graphic: emptyGraphic(!rows.length),
      xAxis: { ...valueAxis(), axisLabel: { show: false }, splitLine: { show: false } },
      yAxis: {
        ...categoryAxis(rows.map((item) => formatEmployeeLabel(item.employeeName, item.employeeId))),
        axisLine: { show: false },
        axisLabel: { color: palette.text, width: 132, overflow: 'truncate' }
      },
      series: [
        barSeries(
          '累计操作',
          rows.map((item) => item.operationDuration),
          palette.blue
        )
      ]
    },
    true
  );
};

const renderDuplicateTop = () => {
  // 后端已经按重复上线时长取TOP10，前端仅转换展示单位和柱状图顺序。
  const rows = (props.chartData?.duplicateTop10 || [])
    .map((item) => ({ ...item, duplicateDuration: toDisplayValue(item.duplicateDuration) }))
    .reverse();
  duplicateTopChart?.setOption(
    {
      tooltip: commonTooltip,
      grid: { left: 28, right: 54, top: 12, bottom: 10, containLabel: true },
      graphic: emptyGraphic(!rows.length),
      xAxis: { ...valueAxis(), axisLabel: { show: false }, splitLine: { show: false } },
      yAxis: {
        ...categoryAxis(rows.map((item) => `${formatEmployeeLabel(item.employeeName, item.employeeId)} ${item.reportDate}`)),
        axisLine: { show: false },
        axisLabel: { color: palette.text, width: 164, overflow: 'truncate' }
      },
      series: [
        barSeries(
          '重复上线',
          rows.map((item) => item.duplicateDuration),
          palette.red
        )
      ]
    },
    true
  );
};

const renderDailyCompare = () => {
  // 每日操作与重复时长已由后端按日期聚合，避免使用表格分页数据造成图表缺失。
  const rows = (props.chartData?.dailyCompare || []).map((item) => ({
    ...item,
    operationDuration: toDisplayValue(item.operationDuration),
    duplicateDuration: toDisplayValue(item.duplicateDuration)
  }));
  dailyCompareChart?.setOption(
    {
      color: [palette.indigo, palette.blue, palette.amber],
      tooltip: {
        ...commonTooltip,
        axisPointer: {
          type: 'line',
          lineStyle: {
            color: '#94a3b8',
            width: 1,
            type: 'dashed'
          }
        }
      },
      legend: { top: 0, right: 0, icon: 'circle', itemWidth: 8, itemHeight: 8, textStyle: { color: palette.subText } },
      grid: commonGrid,
      graphic: emptyGraphic(!rows.length),
      xAxis: categoryAxis(
        rows.map((item) => item.reportDate),
        rows.length > 8 ? 35 : 0
      ),
      yAxis: valueAxis(),
      series: [
        {
          name: translateMessage('report.auto.totalOperations_932884'),
          type: 'bar',
          selectedMode: false,
          barWidth: 14,
          barMaxWidth: 20,
          itemStyle: {
            borderRadius: [3, 3, 0, 0],
            color: palette.indigo
          },
          emphasis: {
            focus: 'series',
            itemStyle: {
              color: '#3730a3',
              shadowBlur: 0
            }
          },
          select: {
            disabled: true
          },
          data: rows.map((item) => item.operationDuration)
        },
        {
          ...lineSeries(
            '总操作趋势',
            rows.map((item) => item.operationDuration),
            palette.blue
          ),
          selectedMode: false,
          symbolSize: 7,
          areaStyle: undefined,
          markLine: undefined,
          emphasis: {
            focus: 'series',
            lineStyle: {
              width: 3
            },
            itemStyle: {
              color: palette.blue,
              borderColor: '#fff',
              borderWidth: 2
            }
          },
          select: {
            disabled: true
          }
        },
        {
          ...lineSeries(
            '重复上线',
            rows.map((item) => item.duplicateDuration),
            palette.amber
          ),
          selectedMode: false,
          symbolSize: 7,
          areaStyle: undefined,
          emphasis: {
            focus: 'series',
            lineStyle: {
              width: 3
            },
            itemStyle: {
              color: palette.amber,
              borderColor: '#fff',
              borderWidth: 2
            }
          },
          select: {
            disabled: true
          }
        }
      ]
    },
    true
  );
};

const resizeCharts = () => {
  employeeTrendChart?.resize();
  employeeTopChart?.resize();
  duplicateTopChart?.resize();
  dailyCompareChart?.resize();
};

defineExpose({
  resizeCharts
});

// 图表聚合结果或展示单位变化后重新绘制全部图表。
watch(() => [props.chartData, props.employeeId, props.displayUnit], renderCharts, { deep: true });
watch(
  () => props.fillHeight,
  () => nextTick(resizeCharts)
);

onMounted(() => {
  nextTick(renderCharts);
  window.addEventListener('resize', resizeCharts);
});

onBeforeUnmount(() => {
  window.removeEventListener('resize', resizeCharts);
  employeeTrendChart?.dispose();
  employeeTopChart?.dispose();
  duplicateTopChart?.dispose();
  dailyCompareChart?.dispose();
});
</script>

<style scoped>
.employee-duration-charts.is-fill {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}

.employee-duration-charts.is-fill .chart-summary {
  flex-shrink: 0;
}

.employee-duration-charts.is-fill .chart-grid {
  flex: 1;
  min-height: 0;
  grid-template-rows: repeat(2, minmax(0, 1fr));
}

.employee-duration-charts.is-fill .chart-panel {
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.employee-duration-charts.is-fill .chart-title,
.employee-duration-charts.is-fill .trend-employee {
  flex-shrink: 0;
}

.employee-duration-charts.is-fill .chart-box {
  flex: 1;
  height: auto;
  min-height: 0;
}

.chart-summary {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 12px;
  width: 100%;
  margin-bottom: 12px;
}

.summary-item {
  position: relative;
  min-width: 0;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  padding: 12px 14px;
  background: #fff;
}

.summary-item::before {
  position: absolute;
  top: 12px;
  bottom: 12px;
  left: 0;
  width: 3px;
  border-radius: 0 3px 3px 0;
  background: #d1d5db;
  content: '';
}

.summary-item span {
  display: block;
  margin-bottom: 6px;
  color: #6b7280;
  font-size: 12px;
}

.summary-item strong {
  display: block;
  overflow: hidden;
  color: #111827;
  font-size: 22px;
  font-weight: 650;
  line-height: 1.15;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.summary-item.primary::before {
  background: #2563eb;
}

.summary-item.operation::before {
  background: #ea580c;
}

.summary-item.effective::before {
  background: #15803d;
}

.summary-item.warning::before {
  background: #e11d48;
}

.summary-item.primary strong {
  color: #2563eb;
}

.summary-item.operation strong {
  color: #ea580c;
}

.summary-item.effective strong {
  color: #15803d;
}

.summary-item.warning strong {
  color: #e11d48;
}

.chart-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  width: 100%;
}

.chart-panel {
  min-width: 0;
  overflow: hidden;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  padding: 16px 16px 10px;
  background: #fff;
}

.chart-title {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
  font-size: 14px;
  font-weight: 600;
  color: #111827;
}

.chart-title small {
  overflow: hidden;
  max-width: 48%;
  color: #6b7280;
  font-size: 12px;
  font-weight: 400;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.trend-employee {
  margin-top: -2px;
  color: #374151;
  font-size: 13px;
  font-weight: 600;
  text-align: center;
}

.chart-box {
  width: 100%;
  height: clamp(340px, 34vh, 460px);
  min-width: 0;
}

@media (max-width: 960px) {
  .chart-summary {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .chart-grid {
    grid-template-columns: 1fr;
  }

  .chart-title {
    align-items: flex-start;
    flex-direction: column;
    gap: 4px;
  }

  .chart-title small {
    max-width: 100%;
  }

  .chart-box {
    height: 320px;
  }
}

@media (max-width: 520px) {
  .chart-summary {
    grid-template-columns: 1fr;
  }
}
</style>
