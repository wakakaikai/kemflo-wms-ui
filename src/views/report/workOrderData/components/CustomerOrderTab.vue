<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form :model="queryParams" ref="queryFormRef" :inline="true" v-show="showSearch" label-width="auto">
            <el-form-item :label="$t('common.entity.salesOrder')" prop="salesOrderNo">
              <el-input v-model="queryParams.salesOrderNo" :placeholder="$t('common.message.enter', { field: $t('common.entity.salesOrder') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
<!--            <el-form-item label="销售单项次" prop="salesOrderItem">
              <el-input v-model="queryParams.salesOrderItem" placeholder="请输入销售订单项次" clearable @keyup.enter="handleQuery" />
            </el-form-item>-->
            <el-form-item :label="$t('common.fields.workOrderNumber')" prop="workOrderNo">
              <el-input v-model="queryParams.workOrderNo" :placeholder="$t('report.auto.pleaseEnterTheWork_b8656b')" clearable @keyup.enter="handleQuery" />
            </el-form-item>
<!--            <el-form-item label="物料编码" prop="item">
              <el-input v-model="queryParams.item" placeholder="请输入物料编码" clearable @keyup.enter="handleQuery" />
            </el-form-item>-->
            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleQuery">{{ $t('common.action.search') }}</el-button>
              <el-button icon="Refresh" @click="resetQuery">{{ $t('common.action.reset') }}</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </div>
    </transition>

    <div class="gantt-wrapper" v-loading="loading" :element-loading-text="$t('report.auto.loadingData_c290e6')" element-loading-background="rgba(255, 255, 255, 0.9)">
      <div class="gantt-content">
        <GanttChar class="gantt-chart" ref="ganttCharRef" :tasks="tasks" />
      </div>
    </div>

    <!--    <el-card shadow="never">
      <el-table v-loading="loading" :data="workOrderList" row-key="workorderId" default-expand-all :tree-props="{ children: 'children', hasChildren: 'hasChildren' }">
        <el-table-column label="工单编码" width="180" prop="workorderCode"> </el-table-column>
        <el-table-column label="工单名称" width="200" align="center" prop="workorderName" show-overflow-tooltip />
        <el-table-column label="订单编号" width="140" align="center" prop="sourceCode" />
        <el-table-column label="产品编号" width="120" align="center" prop="productCode" />
        <el-table-column label="产品名称" width="200" align="center" prop="productName" show-overflow-tooltip />
        <el-table-column label="单位" align="center" prop="unitOfMeasure" />
        <el-table-column label="工单数量" align="center" prop="quantity" />
        <el-table-column label="已生产数量" align="center" width="100px" prop="quantityProduced" />
        <el-table-column label="客户编码" align="center" prop="salesOrderNo" />
        <el-table-column label="客户名称" align="center" prop="clientName" show-overflow-tooltip />
        <el-table-column label="需求日期" align="center" prop="requestDate" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.requestDate, '{y}-{m}-{d}') }}</span>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>-->
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, watch } from 'vue';

import { listGanttTaskList, listProductprocess } from '@/api/report/workOrder/index';
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

import GanttChar from './ganttx.vue';

interface ProcessOption {
  processId: number;
  processName: string;
  routeId: number;
  colorCode: string;
}

interface GanttTasks {
  data: any[];
  links: any[];
}

// 模板引用
const queryFormRef = ref<ElFormInstance>();
const ganttCharRef = ref();

// 状态
const loading = ref(false);
const showSearch = ref(true);
const total = ref(0);
const workOrderList = ref<any[]>([]);
const processOptions = ref<ProcessOption[]>([]);

const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    workOrderNo: '',
    item: undefined,
    salesOrderNo: '',
    salesOrderItem: ''
  }
});
const { queryParams } = data;

// 甘特图数据
const tasks = ref({
  data: [],
  links: []
});

// 生命周期
onMounted(() => {
  getList();
  getGanttTasks();
});

/** 查询列表 */
const getList = () => {};

/** 获取甘特图任务 */
const getGanttTasks = async () => {
  loading.value = true;
  try {
    const res = await listGanttTaskList(queryParams);
    tasks.value.data = res.data.data;
    tasks.value.links = res.data.links;

    // 只更新数据
    if (ganttCharRef.value) {
      ganttCharRef.value.updateData(tasks.value);
    }
  } finally {
    loading.value = false;
  }
};

/** 搜索 */
const handleQuery = () => {
  // queryParams.value.pageNum = 1;
  getGanttTasks();
};

/** 重置 */
const resetQuery = () => {
  queryFormRef.value?.resetFields();
  handleQuery();
};
</script>

<style scoped>
/* 根容器：使用flex布局占满全屏 */
.p-2 {
  height: calc(100vh - 140px);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: 16px;
  box-sizing: border-box;
}

/* 搜索区域：固定高度 */
.mb-\[10px\] {
  flex-shrink: 0;
}

/* 甘特图 wrapper：自动填充可用空间 */
.gantt-wrapper {
  flex: 1;
  width: 100%;
  min-height: 400px;
  position: relative;
  overflow: hidden;
}

.gantt-content {
  width: 100%;
  height: 100%;
  position: relative;
}

.gantt-chart {
  width: 100%;
  height: 100%;
}

/* 表格部分：固定高度 */
.el-table {
  flex-shrink: 0;
  margin-top: 10px;
}

/* 分页组件：固定在底部 */
:deep(.pagination-container) {
  flex-shrink: 0;
  margin-top: 8px;
}
</style>
