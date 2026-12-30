<template>
  <div class="p-2">
    <el-card shadow="never">
      <el-tabs v-model="activeTab">
        <el-tab-pane :label="$t('wms.common.purchaseOrder')" name="po">
          <PoSubcontractIssue />
        </el-tab-pane>
        <el-tab-pane :label="$t('wms.auto.materialsSuppliers_d0b52d')" name="material" lazy>
          <MaterialSupplierSubcontractIssue />
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup name="PurchaseOrderSubcontractIssue" lang="ts">
import PoSubcontractIssue from '@/views/wms/purchaseOrderSubcontractIssue/components/PoSubcontractIssue.vue';
import MaterialSupplierSubcontractIssue from '@/views/wms/purchaseOrderSubcontractIssue/components/MaterialSupplierSubcontractIssue.vue';

const activeTab = ref('po');
</script>
