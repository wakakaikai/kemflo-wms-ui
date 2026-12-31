<template>
  <div class="release-shop-order-root">
    <el-dialog
      v-model="visible"
      :title="$t('mes.orderRelease.title')"
      width="70%"
      append-to-body
      destroy-on-close
      :close-on-click-modal="false"
      :close-on-press-escape="!loading"
      :show-close="!loading"
      @opened="handleOpenDialog"
    >
      <el-form ref="queryFormRef" :disabled="loading" :model="queryParams" :rules="rules" label-width="auto">
        <el-row :gutter="24">
          <el-col :lg="10" :md="10" :sm="24" :offset="5">
            <el-form-item :label="$t('common.fields.workOrderNumberField')" prop="shopOrder">
              <el-input ref="workOrderInputRef" v-model.trim="queryParams.shopOrder" :placeholder="$t('common.message.enter', { field: $t('common.fields.workOrderNumberField') })">
                <template #append>
                  <el-button icon="Search" @click="openShopOrderDialog" />
                </template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :lg="10" :md="10" :sm="24" :offset="5">
            <el-form-item :label="$t('common.fields.pendingReleaseQuantity')" prop="releaseQty">
              <el-input-number
                v-model="queryParams.releaseQty"
                :placeholder="$t('common.message.enter', { field: $t('common.fields.pendingReleaseQuantity') })"
                clearable
                controls-position="right"
                style="width: 100%"
                @keyup.enter="submitForm"
              />
            </el-form-item>
          </el-col>

          <el-col :lg="10" :md="10" :sm="24">
            <el-form-item :label="$t('common.label.status')" prop="statusDesc">
              <span>{{ queryParams.statusDesc }}</span>
            </el-form-item>
          </el-col>
          <el-col :lg="12" :md="12" :sm="24">
            <el-form-item :label="$t('common.fields.plannedRouting')" prop="plannedRouter">
              <div class="big-content">{{ queryParams.plannedRouter }}/{{ queryParams.plannedRouterVersion }}</div>
            </el-form-item>
          </el-col>
          <el-col :lg="10" :md="10" :sm="24">
            <el-form-item :label="$t('common.fields.plannedQuantity')" prop="qtyToBuild">
              <span>{{ queryParams.qtyToBuild ?? '' }}</span>
            </el-form-item>
          </el-col>
          <el-col :lg="14" :md="14" :sm="24">
            <el-form-item :label="$t('mes.orderRelease.available')" prop="qtyCanBeRelease">
              <div class="big-content" :class="[queryParams.canReleaseQty == 0 ? 'special-tip-color' : 'normal-color']">
                {{ queryParams.canReleaseQty ?? '' }}
              </div>
            </el-form-item>
          </el-col>
          <el-col :lg="10" :md="10" :sm="24">
            <el-form-item :label="$t('common.fields.plannedMaterial')" prop="plannedItem">
              <span>{{ queryParams.plannedItem }}</span>
            </el-form-item>
          </el-col>
          <el-col :lg="14" :md="14" :sm="24">
            <el-form-item :label="$t('common.fields.materialDescription')" prop="itemDesc">
              <span>{{ queryParams.itemDesc }}</span>
            </el-form-item>
          </el-col>
          <el-col :lg="10" :md="10" :sm="24">
            <el-form-item :label="$t('common.fields.plannedStartTime')" prop="plannedStartDate">
              <span>{{ queryParams.plannedStartDate }}</span>
            </el-form-item>
          </el-col>
          <el-col :lg="14" :md="14" :sm="24">
            <el-form-item :label="$t('common.fields.plannedCompletionTime')" prop="plannedCompDate">
              <span>{{ queryParams.plannedCompDate }}</span>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button :disabled="loading" @click="closeDialog">{{ $t('common.action.cancel') }}</el-button>
        <el-button type="primary" :loading="loading" @click="submitForm">{{ $t('common.action.confirm') }}</el-button>
      </template>
    </el-dialog>

    <ShopOrderDialog ref="shopOrderDialogRef" :podConfig="outPodConfig" @shop-order-call-back="shopOrderCallBack" />
    <ShopOrderSfcPreviewDialog ref="shopOrderSfcPreviewDialogRef" @sfc-preview-call-back="sfcPreviewCallBack" />
  </div>
</template>

<script setup lang="ts">
import { getExportTimestamp } from '@/utils';
import { download } from '@/utils/request';
import { requiredFieldMessage, translateMessage } from '@/utils/i18n';
import { listShopOrder } from '@/api/mes/shopOrder';
import type { FormRules } from 'element-plus';
import useDialog from '@/hooks/useDialog';

import ShopOrderDialog from '@/views/mes/workpanel/components/shopOrderDialog.vue';
import ShopOrderSfcPreviewDialog from '@/views/mes/workpanel/components/shopOrderSfcPreviewDialog.vue';

const shopOrderDialogRef = ref<InstanceType<typeof ShopOrderDialog>>();
const shopOrderSfcPreviewDialogRef = ref<InstanceType<typeof ShopOrderSfcPreviewDialog>>();
const loading = ref(false);
const preview = ref<{ shopOrder: string; releaseQty: number }>();
const queryFormRef = ref<ElFormInstance>();
const outPodConfig = ref<{ [key: string]: any }>({});
interface ReleaseForm {
  shopOrder?: string;
  releaseQty?: number;
  statusDesc?: string;
  plannedRouter?: string;
  plannedRouterVersion?: string;
  qtyToBuild?: number;
  canReleaseQty?: number;
  plannedItem?: string;
  itemDesc?: string;
  plannedStartDate?: string;
  plannedCompDate?: string;
}

const queryParams = ref<ReleaseForm>({});
const rules = computed<FormRules<ReleaseForm>>(() => ({
  shopOrder: [{ required: true, whitespace: true, message: requiredFieldMessage('workOrderNumberField'), trigger: 'blur' }],
  releaseQty: [
    { required: true, message: requiredFieldMessage('pendingReleaseQuantity'), trigger: 'blur' },
    { type: 'number', validator: (_rule, value, done) => Number(value) > 0 ? done() : done(new Error(translateMessage('mes.orderRelease.positive'))), trigger: 'blur' }
  ]
}));

const props = withDefaults(
  defineProps<{
    podConfig?: Record<string, any>;
  }>(),
  {
    podConfig: () => ({})
  }
);
const emit = defineEmits<{
  shopOrderCallBack: [row: Record<string, any>];
  closed: [];
}>();
const { visible, openDialog, closeDialog } = useDialog({ title: translateMessage('mes.orderRelease.title') });

const submitForm = async () => {
  if (loading.value || !queryFormRef.value) return;
  loading.value = true;
  try {
    if (!(await queryFormRef.value.validate().catch(() => false))) return;
    const request = { shopOrder: String(queryParams.value.shopOrder).trim(), releaseQty: Number(queryParams.value.releaseQty) };
    preview.value = request;
    await shopOrderSfcPreviewDialogRef.value?.initSfcPreviewDialog(request.shopOrder, request.releaseQty);
  } finally {
    loading.value = false;
  }
};

const sfcPreviewCallBack = async () => {
  if (loading.value || !preview.value) return;
  const request = preview.value;
  preview.value = undefined;
  if (request.shopOrder !== queryParams.value.shopOrder?.trim() || request.releaseQty !== Number(queryParams.value.releaseQty)) return;
  loading.value = true;
  try {
    const success = await download('/mes/shopOrder/releaseAndDownload', request, 'shopOrderSfc_' + getExportTimestamp() + '.xlsx');
    if (!success) return;
    emit('shopOrderCallBack', { ...queryParams.value, ...request });
    closeDialog();
    emit('closed');
  } finally {
    loading.value = false;
  }
};

// 工单对话框
const openShopOrderDialog = () => {
  outPodConfig.value.statusList = ['NEW', 'RELEASABLE', 'RELEASED', 'ACTIVE'];
  outPodConfig.value.shopOrderTypeList = ['PRODUCTION', 'PRODUCTION-ZZ', 'REWORK', 'REWORK-CJ'];
  shopOrderDialogRef.value.openDialog();
};

const shopOrderCallBack = (row: ReleaseForm) => {
  preview.value = undefined;
  queryParams.value = { ...row, releaseQty: undefined };
  queryFormRef.value?.clearValidate();
};

const handleOpenDialog = async () => {
  preview.value = undefined;
  outPodConfig.value = { ...props.podConfig };
  const shopOrder = props.podConfig.shopOrder;
  queryParams.value = { shopOrder };
  queryFormRef.value?.clearValidate();
  if (!shopOrder) return;
  const res = await listShopOrder({ pageNum: 1, pageSize: 10, shopOrder });
  const row = res.rows?.find((item) => item.shopOrder === shopOrder);
  if (row && queryParams.value.shopOrder === shopOrder && !queryParams.value.releaseQty) {
    shopOrderCallBack(row);
  }
};

const openReleaseDialog = () => {
  openDialog();
};

defineExpose({
  openDialog: openReleaseDialog,
  closeDialog,
  submitForm
});
</script>

<style scoped>
.release-shop-order-root {
  display: contents;
}

.radio-no-label :deep(.el-radio__label) {
  display: none;
}
.radio-no-label :deep(.el-radio) {
  margin-left: 10px;
}

.special-tip-color {
  color: #d9363e;
  font-weight: 700;
}
.normal-color {
  color: green;
  font-weight: 700;
}
</style>
