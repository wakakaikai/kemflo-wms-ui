<template>
  <div class="p-2">
    <el-tabs v-model="activeTab" :tab-position="'top'" @tab-click="handleTabClick">
      <el-tab-pane name="work-order-return" :label="$t('wms.auto.workOrderReturn_1653ad')">
        <WorkOrderReturn />
      </el-tab-pane>
      <el-tab-pane name="work-order-return-material" :label="$t('wms.auto.workOrderMaterialReturn_292513')">
        <WorkOrderReturnMaterial />
      </el-tab-pane>
      <el-tab-pane name="work-order-reverse" :label="$t('wms.auto.workOrderWriteOff_4b9b4e')">
        <WorkOrderReverse />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup name="WorkOrderReturnIndex" lang="ts">
import { ref } from 'vue';
import WorkOrderReturnMaterial from '@/views/wms/workOrderReturn/components/workOrderReturnMaterial.vue';
import WorkOrderReturn from '@/views/wms/workOrderReturn/components/workOrderReturn.vue';
import WorkOrderReverse from '@/views/wms/workOrderReturn/components/workOrderReverse.vue';

const activeTab = ref('work-order-return');

const handleTabClick = (tab: any) => {
  activeTab.value = tab.paneName;
};
</script>

<style scoped>
.p-2 {
  padding: 0.5rem;
}
</style>
