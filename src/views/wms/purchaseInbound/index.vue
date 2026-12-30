<template>
  <div class="p-2">
    <el-card shadow="never">
      <el-tabs v-model="activeTab">
        <el-tab-pane :label="$t('wms.purchaseInbound.receivePurchase')" name="po">
          <PurchaseReceive />
        </el-tab-pane>
        <el-tab-pane :label="$t('wms.auto.stoReceipt_2d8900')" name="sto" lazy>
          <StoReceive />
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup name="PurchaseInbound" lang="ts">
import PurchaseReceive from '@/views/wms/purchaseInbound/components/PurchaseReceive.vue';
import StoReceive from '@/views/wms/purchaseInbound/components/StoReceive.vue';

const activeTab = ref('po');
</script>
