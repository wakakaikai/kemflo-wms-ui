<template>
  <div class="p-2">
    <!-- Tab标签页 -->
    <el-tabs v-model="tabActiveName" @tab-change="changeTab">
      <el-tab-pane name="processInfo">
        <template #label>
          <span>{{ $t('report.auto.workOrderProcessInformation_0eda2a') }}</span>
        </template>
      </el-tab-pane>

      <el-tab-pane name="workOrderSummary">
        <template #label>
          <span>{{ $t('report.auto.workOrderSummaryInformation_6877ba') }}</span>
        </template>
      </el-tab-pane>

      <el-tab-pane name="customerOrderQuery">
        <template #label>
          <span>{{ $t('report.auto.basedOnCustomerOrder_94514a') }}</span>
        </template>
      </el-tab-pane>

      <el-tab-pane name="workOrderReport">
        <template #label>
          <span>{{ $t('report.auto.workOrderLaborReporting_7ffd25') }}</span>
        </template>
      </el-tab-pane>
    </el-tabs>

    <!-- 工单工序信息 -->
    <ProcessInfoTab v-show="tabActiveName === 'processInfo'" :query-params="queryParams" @update-count="processInfoCount = $event" />

    <!-- 工单汇总信息 -->
    <WorkOrderSummaryTab v-show="tabActiveName === 'workOrderSummary'" :query-params="queryParams" @update-count="workOrderSummaryCount = $event" />

    <!-- 依客户订单查询 -->
    <CustomerOrderTab v-show="tabActiveName === 'customerOrderQuery'" :query-params="queryParams" @update-count="customerOrderCount = $event" />

    <!-- 工单报工信息 -->
    <WorkOrderReportTab v-show="tabActiveName === 'workOrderReport'" :query-params="queryParams" @update-count="workOrderReportCount = $event" />
  </div>
</template>

<script setup name="WorkOrderReport" lang="ts">
import { ref } from 'vue';
import ProcessInfoTab from './components/WorkOrderProcessInfoTab.vue';
import WorkOrderSummaryTab from './components/WorkOrderSummaryTab.vue';
import CustomerOrderTab from './components/CustomerOrderTab.vue';
import WorkOrderReportTab from './components/WorkOrderReportTab.vue';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const tabActiveName = ref('processInfo');

// 各tab数据统计
const processInfoCount = ref(0);
const workOrderSummaryCount = ref(0);
const customerOrderCount = ref(0);
const workOrderReportCount = ref(0);

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  customerOrder: undefined,
  workOrderNo: undefined,
  material: undefined,
  processName: undefined,
  reportDateRange: [],
  params: {}
});

/** Tab切换 */
const changeTab = (activeName: string) => {};
</script>

<style scoped>
:deep(.el-badge__content) {
  border: none;
}
</style>
