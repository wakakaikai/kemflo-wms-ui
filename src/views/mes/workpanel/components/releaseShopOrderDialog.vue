<template>
  <div class="release-shop-order-root">
    <el-dialog
      v-model="visible"
      :title="title"
      width="70%"
      append-to-body
      destroy-on-close
      :close-on-click-modal="false"
      @opened="handleOpenDialog"
    >
      <el-form ref="queryFormRef" :model="queryParams" :rules="rules" label-width="auto">
        <el-row :gutter="24">
          <el-col :lg="10" :md="10" :sm="24" :offset="5">
            <el-form-item :label="$t('fields.workOrderNumberField')" prop="workOrderNo">
              <el-input ref="workOrderInputRef" v-model="queryParams.shopOrder" :placeholder="$t('common.enter', { field: $t('fields.workOrderNumberField') })">
                <template #append>
                  <el-button icon="Search" @click="openShopOrderDialog" />
                </template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :lg="10" :md="10" :sm="24" :offset="5">
            <el-form-item :label="$t('fields.pendingReleaseQuantity')" prop="releaseQty">
              <el-input-number
                v-model="queryParams.releaseQty"
                :placeholder="$t('common.enter', { field: $t('fields.pendingReleaseQuantity') })"
                clearable
                controls-position="right"
                style="width: 100%"
                @keyup.enter="handleQuery"
              />
            </el-form-item>
          </el-col>

          <el-col :lg="10" :md="10" :sm="24">
            <el-form-item :label="$t('common.status')" prop="statusDesc">
              <span>{{ queryParams.statusDesc }}</span>
            </el-form-item>
          </el-col>
          <el-col :lg="12" :md="12" :sm="24">
            <el-form-item :label="$t('fields.plannedRouting')" prop="plannedRouter">
              <div class="big-content">{{ queryParams.plannedRouter }}/{{ queryParams.plannedRouterVersion }}</div>
            </el-form-item>
          </el-col>
          <el-col :lg="10" :md="10" :sm="24">
            <el-form-item :label="$t('fields.plannedQuantity')" prop="qtyToBuild">
              <span>{{ queryParams.qtyToBuild ? parseFloat(queryParams.qtyToBuild) : '' }}</span>
            </el-form-item>
          </el-col>
          <el-col :lg="14" :md="14" :sm="24">
            <el-form-item label="可下达数量" prop="qtyCanBeRelease">
              <div class="big-content" :class="[queryParams.canReleaseQty == 0 ? 'special-tip-color' : 'normal-color']">
                {{ queryParams.canReleaseQty ? parseFloat(queryParams.canReleaseQty) : '' }}
              </div>
            </el-form-item>
          </el-col>
          <el-col :lg="10" :md="10" :sm="24">
            <el-form-item :label="$t('fields.plannedMaterial')" prop="plannedItem">
              <span>{{ queryParams.plannedItem }}</span>
            </el-form-item>
          </el-col>
          <el-col :lg="14" :md="14" :sm="24">
            <el-form-item :label="$t('fields.materialDescription')" prop="itemDesc">
              <span>{{ queryParams.itemDesc }}</span>
            </el-form-item>
          </el-col>
          <el-col :lg="10" :md="10" :sm="24">
            <el-form-item label="计划开始" prop="plannedStartDate">
              <span>{{ queryParams.plannedStartDate }}</span>
            </el-form-item>
          </el-col>
          <el-col :lg="14" :md="14" :sm="24">
            <el-form-item label="计划结束" prop="plannedCompDate">
              <span>{{ queryParams.plannedCompDate }}</span>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="closeDialog">{{ $t('common.cancel') }}</el-button>
        <el-button type="primary" @click="submitForm">{{ $t('common.confirm') }}</el-button>
      </template>
    </el-dialog>

    <ShopOrderDialog ref="shopOrderDialogRef" :podConfig="outPodConfig" @shop-order-call-back="shopOrderCallBack" />
    <ShopOrderSfcPreviewDialog ref="shopOrderSfcPreviewDialogRef" @sfc-preview-call-back="sfcPreviewCallBack" />
  </div>
</template>

<script setup lang="ts">
import { requiredFieldMessage } from '@/utils/i18n';
import { listShopOrder } from '@/api/mes/shopOrder';
import { ShopOrderVO, ShopOrderQuery, ShopOrderForm, SfcPreviewVO } from '@/api/mes/shopOrder/types';
import useDialog from '@/hooks/useDialog';

import ShopOrderDialog from '@/views/mes/workpanel/components/shopOrderDialog.vue';
import ShopOrderSfcPreviewDialog from '@/views/mes/workpanel/components/shopOrderSfcPreviewDialog.vue';

const shopOrderDialogRef = ref<InstanceType<typeof ShopOrderDialog>>();
const shopOrderSfcPreviewDialogRef = ref<InstanceType<typeof ShopOrderSfcPreviewDialog>>();
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const shopOrderList = ref<ShopOrderVO[]>([]);
const loading = ref(true);
const sfcPreviewConfirm = ref(false);
const total = ref(0);
const queryFormRef = ref<ElFormInstance>();
const operationFormRef = ref<ElFormInstance>();
const outPodConfig = ref<{ [key: string]: any }>({});
const initFormData: ShopOrderForm = {
  id: undefined,
  handle: undefined,
  shopOrder: undefined,
  status: undefined,
  statusDesc: undefined,
  shopOrderType: undefined,
  priority: undefined,
  plannedWorkCenterBo: undefined,
  plannedItemBo: undefined,
  plannedBomBo: undefined,
  plannedRouterBo: undefined,
  itemBo: undefined,
  bomBo: undefined,
  routerBo: undefined,
  releaseQty: undefined,
  qtyToBuild: undefined,
  qtyReleased: undefined,
  plannedStartDate: undefined,
  plannedCompDate: undefined,
  releasedDate: undefined,
  qtyDone: undefined,
  qtyScrapped: undefined,
  actualStartDate: undefined,
  actualCompDate: undefined,
  customer: undefined,
  customerOrder: undefined,
  overDeliveryTolerance: undefined,
  considerScrap: undefined,
  remark: undefined
};
const data = reactive<PageData<ShopOrderForm, ShopOrderQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    handle: undefined,
    shopOrder: undefined,
    status: undefined,
    shopOrderType: undefined,
    priority: undefined,
    plannedWorkCenterBo: undefined,
    plannedItemBo: undefined,
    plannedBomBo: undefined,
    plannedRouterBo: undefined,
    itemBo: undefined,
    bomBo: undefined,
    routerBo: undefined,
    qtyToBuild: undefined,
    qtyReleased: undefined,
    plannedStartDate: undefined,
    plannedCompDate: undefined,
    releasedDate: undefined,
    qtyDone: undefined,
    qtyScrapped: undefined,
    actualStartDate: undefined,
    actualCompDate: undefined,
    customer: undefined,
    customerOrder: undefined,
    overDeliveryTolerance: undefined,
    considerScrap: undefined,
    params: {}
  },
  rules: {
    releaseQty: [{ required: true, message: requiredFieldMessage('pendingReleaseQuantity'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);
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
const { title, visible, openDialog, closeDialog } = useDialog({
  title: '工单下达'
});
const finishRelease = () => {
  closeDialog();
  emit('closed');
};

/** 查询工序列表 */
const getList = async () => {
  loading.value = true;
  const res = await listShopOrder(queryParams.value);
  shopOrderList.value = res.rows;
  total.value = res.total;
  loading.value = false;
};

/** 选中数据 */
const selectedRowData = ref({ id: '' });
const handleRowClick = (val: any) => {
  selectedRowData.value = val;
  form.value = selectedRowData.value;
};

/** 表单重置 */
const reset = () => {
  form.value = { ...initFormData };
  operationFormRef.value?.resetFields();
};

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
};

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value?.resetFields();
  selectedRowData.value.id = '';
  queryParams.value.plannedRouterVersion = '';
};

/** 提交表单 */
const submitForm = () => {
  queryFormRef.value.validate((valid) => {
    if (valid) {
      if (sfcPreviewConfirm.value) {
        emit('shopOrderCallBack', selectedRowData.value);
        const parmas: SfcPreviewVO = {
          shopOrder: queryParams.value.shopOrder,
          releaseQty: queryParams.value.releaseQty
        };
        proxy?.download('/mes/shopOrder/releaseAndDownload', parmas, `shopOrderSfc_${new Date().getTime()}.xlsx`).finally(() => {
          loading.value = false;
        });
        finishRelease();
        sfcPreviewConfirm.value = false;
      } else {
        openShopOrderSfcPreviewDialog();
      }
    }
  });
};

// 工单对话框
const openShopOrderDialog = () => {
  outPodConfig.value.statusList = ['NEW', 'RELEASABLE', 'RELEASED', 'ACTIVE'];
  outPodConfig.value.shopOrderTypeList = ['PRODUCTION', 'PRODUCTION-ZZ', 'REWORK', 'REWORK-CJ'];
  shopOrderDialogRef.value.openDialog();
};

const shopOrderCallBack = (data: any) => {
  resetQuery();
  outPodConfig.value.shopOrder = data.shopOrder;
  outPodConfig.value.shopOrderDesc = data.itemDesc;
  queryParams.value = data;
};

// 工单条码预览
const openShopOrderSfcPreviewDialog = () => {
  shopOrderSfcPreviewDialogRef.value.openDialog();
  shopOrderSfcPreviewDialogRef.value.initSfcPreviewDialog(queryParams.value.shopOrder);
};

const sfcPreviewCallBack = (confirmFlag: boolean) => {
  sfcPreviewConfirm.value = confirmFlag;
};
const handleOpenDialog = () => {
  resetQuery();
  outPodConfig.value = props.podConfig;
  queryParams.value.shopOrder = props.podConfig.shopOrder;
  if (queryParams.value.shopOrder) {
    listShopOrder({
      pageNum: 0,
      pageSize: 10,
      shopOrder: queryParams.value.shopOrder
    }).then((res) => {
      queryParams.value = res.rows[0];
    });
  }
};
onMounted(async () => {});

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
