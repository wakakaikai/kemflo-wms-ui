<template>
  <div v-loading="loading" class="route-change-page">
    <div class="action-bar">
      <el-button icon="ArrowLeft" :disabled="saving" @click="goBack">{{ $t('common.action.back') }}</el-button>
      <el-button type="primary" icon="Check" :loading="saving" :disabled="!ready || loading || stepsLoading || !selectedRouter" @click="save">{{ $t('common.action.save') }}</el-button>
      <span v-if="context" class="order-label">{{ $t('common.label.workOrder') }}{{ context.shopOrder }}</span>
    </div>
    <el-alert v-if="loadFailed" :title="$t('mes.auto.failedToLoadWork_7badb4')" type="error" show-icon :closable="false">
      <el-button type="primary" link @click="loadData">{{ $t('mes.common.reload') }}</el-button>
    </el-alert>
    <el-card v-else shadow="never">
      <template #header><div class="section-title">{{ $t('mes.auto.workOrderProcessInformation_0eda2a') }}</div></template>
      <el-form label-width="150px" :disabled="saving">
        <el-row :gutter="40">
          <el-col :xs="24" :lg="12">
            <el-form-item :label="$t('mes.auto.currentProcessRoute_7dfc0f')"><el-input :model-value="context?.plannedRouter" disabled /></el-form-item>
            <el-form-item :label="$t('mes.auto.currentRoutingVersion_28fded')"><el-input :model-value="context?.plannedRouterRevision" disabled /></el-form-item>
          </el-col>
          <el-col :xs="24" :lg="12">
            <el-form-item :label="$t('common.fields.newRouting')" required>
              <el-input :model-value="selectedRouter?.router" readonly :placeholder="$t('mes.auto.pleaseSelectANew_16f764')">
                <template #append><el-button icon="Search" :disabled="!ready || saving || stepsLoading" @click="openPicker" /></template>
              </el-input>
            </el-form-item>
            <el-form-item :label="$t('mes.auto.newProcessRouteVersion_d0d929')"><el-input :model-value="selectedRouter?.revision" disabled /></el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-table v-loading="stepsLoading" :data="rows" :row-key="rowKey" border max-height="560">
        <el-table-column :label="$t('common.fields.stepId')" prop="stepId" width="100" align="center" />
        <el-table-column :label="$t('common.fields.operation')" prop="operation" min-width="140" />
        <el-table-column :label="$t('common.fields.operationDescription')" prop="operationDescription" min-width="160" show-overflow-tooltip />
        <el-table-column :label="$t('common.fields.routingVersion')" min-width="180" align="center"
          ><template #default="{ row }">{{ row.router }}/{{ row.routerRevision }}</template></el-table-column
        >
        <el-table-column :label="$t('mes.auto.numberInQueue_66b8e5')" prop="qtyInQueue" width="120" align="center" />
        <el-table-column :label="$t('common.fields.workInProgressQuantity')" prop="qtyInWork" width="110" align="center" />
        <el-table-column :label="$t('mes.auto.completedQuantity_955ef0')" prop="qtyCompleted" width="120" align="center" />
        <el-table-column :label="$t('mes.auto.newQueuedProcess_730acd')" min-width="260">
          <template #default="{ row }">
            <el-select v-model="row.newStepId" filterable clearable class="w-full" :disabled="saving || stepsLoading || !selectedRouter || !hasLiveQty(row)" :placeholder="hasLiveQty(row) ? $t('mes.auto.pleaseSelectANew_314be7') : $t('mes.auto.noQueuedOrIn_5616fa')">
              <el-option v-for="step in newSteps" :key="step.stepId" :value="step.stepId" :label="`${step.stepId} · ${step.operation}${step.operationDescription ? ' — ' + step.operationDescription : ''}`" />
            </el-select>
          </template>
        </el-table-column>
      </el-table>
      <p class="mapping-tip">{{ $t('mes.auto.forOperationsWithA_df6f16') }}</p>
    </el-card>

    <el-dialog v-model="pickerVisible" :title="$t('mes.auto.selectANewProcess_73c729')" width="850px" append-to-body :close-on-click-modal="false">
      <el-input v-model="search" clearable prefix-icon="Search" :placeholder="$t('mes.auto.searchForRoutingVersion_aac592')" class="mb-3" @input="pickerPage = 1" />
      <el-table :data="pickerRows" border highlight-current-row height="360" @current-change="pickerSelection = $event" @row-dblclick="chooseRouter">
        <el-table-column :label="$t('common.fields.routing')" prop="router" min-width="160" />
        <el-table-column :label="$t('common.fields.version')" prop="revision" width="100" />
        <el-table-column :label="$t('common.fields.description')" prop="description" min-width="240" show-overflow-tooltip />
      </el-table>
      <pagination :total="filteredRouters.length" v-model:page="pickerPage" v-model:limit="pickerSize" />
      <template #footer><el-button @click="pickerVisible = false">{{ $t('common.action.cancel') }}</el-button><el-button type="primary" :disabled="!pickerSelection" @click="chooseRouter(pickerSelection)">{{ $t('common.action.confirm') }}</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup name="ShopOrderChangeRouter" lang="ts">
import { translateMessage } from '@/utils/i18n';
import { changeShopOrderRouter, getShopOrderRouterChange, listShopOrderRouterOptions, listShopOrderRouterSteps } from '@/api/mes/shopOrder';
import type { ImmediateOperationVO, ShopOrderRouterChangeVO } from '@/api/mes/shopOrder/types';
import type { RouterVO } from '@/api/mes/router/types';

type MappingRow = ImmediateOperationVO & { newStepId?: string };
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const route = useRoute();
const router = useRouter();
const loading = ref(false);
const saving = ref(false);
const ready = ref(false);
const loadFailed = ref(false);
const stepsLoading = ref(false);
const context = ref<ShopOrderRouterChangeVO>();
const rows = ref<MappingRow[]>([]);
const routeOptions = ref<RouterVO[]>([]);
const selectedRouter = ref<RouterVO>();
const newSteps = ref<ImmediateOperationVO[]>([]);
const pickerVisible = ref(false);
const pickerSelection = ref<RouterVO>();
const search = ref('');
const pickerPage = ref(1);
const pickerSize = ref(10);
const filteredRouters = computed(() => {
  const keyword = search.value.trim().toLowerCase();
  return routeOptions.value.filter((item) => item.handle !== context.value?.plannedRouterBo && (!keyword || `${item.router} ${item.revision} ${item.description || ''}`.toLowerCase().includes(keyword)));
});
const pickerRows = computed(() => filteredRouters.value.slice((pickerPage.value - 1) * pickerSize.value, pickerPage.value * pickerSize.value));
const rowKey = (row: MappingRow) => JSON.stringify([row.routerBo, row.stepId, row.operationBo]);
const hasLiveQty = (row: ImmediateOperationVO) => Number(row.qtyInQueue || 0) > 0 || Number(row.qtyInWork || 0) > 0;

const loadData = async () => {
  loading.value = true;
  ready.value = false;
  loadFailed.value = false;
  try {
    const [detail, options] = await Promise.all([getShopOrderRouterChange(route.params.id as string), listShopOrderRouterOptions()]);
    context.value = detail.data;
    rows.value = (detail.data.operations || []).map((row) => ({ ...row, newStepId: undefined }));
    routeOptions.value = options.data || [];
    selectedRouter.value = undefined;
    newSteps.value = [];
    ready.value = true;
  } catch {
    loadFailed.value = true;
  } finally {
    loading.value = false;
  }
};

const openPicker = () => {
  pickerSelection.value = undefined;
  search.value = '';
  pickerPage.value = 1;
  pickerVisible.value = true;
};

const chooseRouter = async (choice?: RouterVO) => {
  if (!choice || saving.value || stepsLoading.value) return;
  pickerVisible.value = false;
  if (choice.handle === selectedRouter.value?.handle) return;
  selectedRouter.value = undefined;
  newSteps.value = [];
  rows.value.forEach((row) => {
    row.newStepId = undefined;
  });
  stepsLoading.value = true;
  try {
    const response = await listShopOrderRouterSteps(choice.handle);
    newSteps.value = response.data || [];
    selectedRouter.value = choice;
  } finally {
    stepsLoading.value = false;
  }
};

const save = async () => {
  if (!ready.value || !context.value || !selectedRouter.value || saving.value || stepsLoading.value) return;
  const missing = rows.value.find((row) => hasLiveQty(row) && !newSteps.value.some((step) => step.stepId === row.newStepId));
  if (missing) {
    proxy?.$modal.msgWarning(translateMessage('common.message.originalStepMissingNewQueueStep', { step: missing.stepId, operation: missing.operation }));
    return;
  }
  saving.value = true;
  try {
    await proxy?.$modal.confirm(translateMessage('common.message.confirmSwitchRouter', { order: context.value.shopOrder, router: selectedRouter.value.router, revision: selectedRouter.value.revision }));
    await changeShopOrderRouter({
      id: context.value.id,
      plannedRouterBo: context.value.plannedRouterBo,
      newPlannedRouterBo: selectedRouter.value.handle,
      operationMappingList: rows.value.map((row) => ({ routerBo: row.routerBo, stepId: row.stepId, operationBo: row.operationBo, newStepId: row.newStepId }))
    });
    proxy?.$modal.msgSuccess(translateMessage('mes.shopOrder.routingUpdated'));
    if (proxy?.$tab) proxy.$tab.closeOpenPage({ path: '/mes/shopOrder' });
    else await router.push('/mes/shopOrder');
  } catch {
    // 取消确认或接口错误时保留映射，接口错误由请求拦截器提示。
  } finally {
    saving.value = false;
  }
};

const goBack = () => {
  if (proxy?.$tab) proxy.$tab.closeOpenPage({ path: '/mes/shopOrder' });
  else router.push('/mes/shopOrder');
};
onMounted(loadData);
</script>

<style scoped lang="scss">
.route-change-page {
  padding: 12px;
  background: #f3f4f7;
  min-height: calc(100vh - 84px);
}
.action-bar {
  display: flex;
  align-items: center;
  padding: 10px 14px;
  margin-bottom: 10px;
  background: #fff;
}
.order-label {
  margin-left: 20px;
  color: #606266;
}
.section-title {
  border-left: 4px solid #315eb5;
  padding-left: 10px;
  font-size: 17px;
  font-weight: 600;
  color: #244a90;
}
.mapping-tip {
  font-size: 13px;
  color: #909399;
  margin-bottom: 0;
}
:deep(.el-table th.el-table__cell) {
  background: #f1f4fa;
  color: #303133;
}
</style>
