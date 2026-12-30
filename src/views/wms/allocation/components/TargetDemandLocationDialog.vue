<template>
  <el-dialog v-model="visible" :title="title" width="640px" destroy-on-close append-to-body @close="handleClose">
    <el-alert type="info" :closable="false" show-icon class="summary-tip"> {{ $t('wms.auto.theTargetDemandStorage_3d446f') }} </el-alert>
    <div v-loading="loading" class="location-list">
      <el-table
        ref="tableRef"
        :data="locationList"
        border
        size="small"
        max-height="360"
        highlight-current-row
        @current-change="handleCurrentChange"
      >
        <el-table-column label="" width="48" align="center">
          <template #default="{ row }">
            <el-radio v-model="selectedId" :value="rowKey(row)">&nbsp;</el-radio>
          </template>
        </el-table-column>
        <el-table-column prop="locationCode" :label="$t('common.fields.locationCode')" min-width="120" />
        <el-table-column :label="$t('common.fields.locationName')" min-width="200" show-overflow-tooltip>
          <template #default="{ row }">{{ row.locationName || '-' }}</template>
        </el-table-column>
        <el-table-column prop="warehouseCode" :label="$t('wms.auto.warehouseCode_9c2043')" min-width="100" show-overflow-tooltip />
      </el-table>
      <el-empty v-if="!loading && !locationList.length" :description="$t('wms.auto.theCurrentRequesterIs_fb8e48')" :image-size="72" />
    </div>
    <template #footer>
      <el-button @click="handleClose">{{ $t('common.action.cancel') }}</el-button>
      <el-button type="primary" :loading="submitting" :disabled="!selectedRow" @click="handleConfirm">{{ $t('wms.allocation.confirmGeneration') }}</el-button>
    </template>
  </el-dialog>
</template>
<script setup lang="ts">
import { translateMessage } from '@/utils/i18n';
import { ref, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { listLineWarehouseUser } from '@/api/wms/lineWarehouseUser/index';
import type { LineWarehouseUserVO } from '@/api/wms/lineWarehouseUser/types';

export interface TargetDemandLocationSelection {
  locationCode: string;
  warehouseCode?: string;
  targetDemandLocationName?: string;
}

const props = withDefaults(
  defineProps<{
    modelValue: boolean;
    userName?: string;
    submitting?: boolean;
  }>(),
  {
    userName: '',
    submitting: false
  }
);

const emit = defineEmits<{
  'update:modelValue': [boolean];
  confirm: [TargetDemandLocationSelection];
}>();

const title = '选择目标需求库位';
const visible = ref(false);
const loading = ref(false);
const locationList = ref<LineWarehouseUserVO[]>([]);
const selectedId = ref('');
const selectedRow = ref<LineWarehouseUserVO | null>(null);

const rowKey = (row: LineWarehouseUserVO) =>
  String(row.id ?? row.locationCode ?? '');

const resetSelection = () => {
  selectedId.value = '';
  selectedRow.value = null;
};

const loadLocations = async () => {
  const userName = String(props.userName || '').trim();
  if (!userName) {
    locationList.value = [];
    return;
  }
  loading.value = true;
  try {
    const res = await listLineWarehouseUser({ userName, pageNum: 1, pageSize: 500 });
    const rows = (res.rows || res.data || []) as LineWarehouseUserVO[];
    locationList.value = rows.filter((row) => String(row.locationCode || '').trim());
  } catch {
    locationList.value = [];
    ElMessage.error(translateMessage('wms.allocation.cannotLoadAssignedLocations'));
  } finally {
    loading.value = false;
  }
};

watch(
  () => props.modelValue,
  (val) => {
    visible.value = val;
    if (val) {
      resetSelection();
      loadLocations();
    }
  },
  { immediate: true }
);

watch(visible, (val) => emit('update:modelValue', val));

const handleCurrentChange = (row: LineWarehouseUserVO | undefined) => {
  if (!row) return;
  selectedRow.value = row;
  selectedId.value = rowKey(row);
};

const handleClose = () => {
  visible.value = false;
};

const handleConfirm = () => {
  const row = selectedRow.value;
  const locationCode = String(row?.locationCode || '').trim();
  if (!locationCode) {
    ElMessage.warning(translateMessage('wms.allocation.selectTargetLocation'));
    return;
  }
  emit('confirm', {
    locationCode,
    warehouseCode: String(row?.warehouseCode || '').trim() || undefined,
    targetDemandLocationName: String(row?.locationName || '').trim() || undefined
  });
};
</script>
<style scoped>
.summary-tip {
  margin-bottom: 12px;
}
.location-list {
  min-height: 120px;
}
</style>
