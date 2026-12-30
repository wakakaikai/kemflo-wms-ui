<template>
  <div class="p-2">
    <el-tabs v-model="activeTab" :tab-position="'top'" @tab-click="handleTabClick">
      <el-tab-pane name="purchase-return" :label="$t('wms.purchaseReturn.purchaseReturns')">
        <PurchaseReturn />
      </el-tab-pane>
      <el-tab-pane name="purchase-return-161" :label="$t('wms.auto.purchaseReturn_2a2c47')">
        <PurchaseReturn161 />
      </el-tab-pane>
      <el-tab-pane name="purchase-reverse" :label="$t('wms.auto.purchaseReversal_b70b7f')">
        <PurchaseReverse />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup name="PurchaseReturnPage" lang="ts">
import { ref } from 'vue';
import PurchaseReturn from '@/views/wms/purchaseReturn/components/PurchaseReturn.vue';
import PurchaseReturn161 from '@/views/wms/purchaseReturn/components/PurchaseReturn161.vue';
import PurchaseReverse from '@/views/wms/purchaseReturn/components/PurchaseReverse.vue';

const activeTab = ref('purchase-return');

const handleTabClick = (tab: any) => {
  activeTab.value = tab.paneName;
};
</script>

<style scoped>
.p-2 {
  padding: 0.5rem;
}
</style>
