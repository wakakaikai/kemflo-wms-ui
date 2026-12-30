<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="true" class="mb-[10px]">
        <!-- 工序资源展示区域 -->
        <el-card shadow="hover">
          <div class="flex items-center">
            <!-- 工序资源展示区 -->
            <div class="flex-1 flex items-center gap-6 flex-wrap">
              <!-- 工序区块 -->
              <div class="flex items-center group">
                <div class="flex items-center min-w-[80px]">
                  <span class="text-red-500 mr-1.5">*</span>
                  <span class="text-sm font-medium text-gray-600 flex items-center min-w-[40px]">
                    <el-icon class="mr-1.5 text-purple-500"><Operation /></el-icon>
                    {{ $t('mes.common.operation') }}
                  </span>
                </div>
                <div class="flex items-center gap-1">
                  <el-button @click="openOperationDialog" class="dashed-blue-btn min-w-[120px]" size="small">
                    {{ podConfig.operation || $t('mes.auto.tapToSelectThe_d4a226') }}
                  </el-button>
                  <el-button v-if="podConfig.operation" @click="clearSelection('operation')" text size="small" class="!text-gray-400 hover:!text-red-500">
                    <el-icon>
                      <Close />
                    </el-icon>
                  </el-button>
                </div>
              </div>

              <!-- 资源区块 -->
              <div class="flex items-center group">
                <div class="flex items-center min-w-[80px]">
                  <span class="text-red-500 mr-1.5">*</span>
                  <span class="text-sm font-medium text-gray-600 flex items-center">
                    <el-icon class="mr-1.5 text-blue-500"><Cpu /></el-icon>
                    {{ $t('mes.common.resource') }}
                  </span>
                </div>
                <div class="flex items-center gap-1">
                  <el-button @click="openResourceDialog" class="dashed-blue-btn min-w-[120px]" size="small">
                    {{ podConfig.resource || $t('mes.auto.clickToSelectResources_0e2f05') }}
                  </el-button>
                  <el-button v-if="podConfig.resource" @click="clearSelection('resource')" text size="small" class="!text-gray-400 hover:!text-red-500">
                    <el-icon>
                      <Close />
                    </el-icon>
                  </el-button>
                </div>
              </div>
            </div>
          </div>

          <div class="flex flex-wrap items-center mt-[10px] py-4 px-0 bg-gray-50 rounded-lg transition-all duration-300">
            <div class="flex flex-1 md:flex-none ml-[10px]">
              <el-button color="#10b981" class="min-w-[100px] text-white flex-1">
                <el-icon class="mr-1 text-white">
                  <User />
                </el-icon>
                <span class="truncate">{{ $t('mes.auto.urlParameterValidation_012853') }}</span>
              </el-button>

              <el-button color="#ef4444" class="min-w-[100px] text-white flex-1">
                <el-icon class="mr-1 text-white">
                  <UserFilled />
                </el-icon>
                <span class="truncate">{{ $t('mes.auto.selectionOfNonconformingRecords_d910d1') }}</span>
              </el-button>
            </div>
          </div>
        </el-card>
      </div>
    </transition>

    <div class="mt-[10px]">
      <AssembleComponent :pod-config="podConfig" />
    </div>

    <!-- 弹框 -->
    <OperationDialog ref="operationDialogRef" @operation-call-back="operationCallBack" />
    <ResourceDialog ref="resourceDialogRef" @resource-call-back="resourceCallBack" />
    <WorkCenterDialog ref="workCenterDialogRef" @work-center-call-back="workCenterCallBack" />
    <ShopOrderDialog ref="shopOrderDialogRef" :pod-config="podConfig" @shop-order-call-back="shopOrderCallBack" />
    <ReleaseShopOrderDialog ref="releaseShopOrderDialogRef" :pod-config="podConfig" @shop-order-call-back="assembleCallBack" />
  </div>
</template>

<script setup lang="ts">
import { DocumentAdd, User, UserFilled, Operation, Cpu, Close } from '@element-plus/icons-vue';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
import { useRouter } from 'vue-router';

import type { OperationObj, ResourceObj, ShopOrderObj, WorkCenterObj } from '@/components/common-type';

import OperationDialog from '@/views/mes/workpanel/components/operationDialog.vue';
import ResourceDialog from '@/views/mes/workpanel/components/resourceDialog.vue';
import WorkCenterDialog from '@/views/mes/workpanel/components/workCenterDialog.vue';
import ShopOrderDialog from '@/views/mes/workpanel/components/shopOrderDialog.vue';
import ReleaseShopOrderDialog from '@/views/mes/workpanel/components/releaseShopOrderDialog.vue';
import AssembleComponent from '@/views/mes/workpanel/assemble/components/assembleComponents.vue';

const operationDialogRef = ref<InstanceType<typeof OperationDialog>>();
const resourceDialogRef = ref<InstanceType<typeof ResourceDialog>>();
const workCenterDialogRef = ref<InstanceType<typeof WorkCenterDialog>>();
const shopOrderDialogRef = ref<InstanceType<typeof ShopOrderDialog>>();
const releaseShopOrderDialogRef = ref<InstanceType<typeof ReleaseShopOrderDialog>>();


const podConfig = ref<{ [key: string]: any }>({});

// 获取路由参数
const { currentRoute } = useRouter();
// 工序对话框
const openOperationDialog = () => {
  operationDialogRef.value.openDialog();
};

const operationCallBack = (data: any) => {
  podConfig.value.operation = data.operation;
  podConfig.value.operationDesc = data.description;
  saveOperationToLocalStorage({
    operation: data.operation,
    operationDesc: data.description
  });
};

// 资源对话框
const openResourceDialog = () => {
  resourceDialogRef.value.openDialog();
};

const resourceCallBack = (data: any) => {
  podConfig.value.resource = data.resrce;
  podConfig.value.resourceDesc = data.description;
  saveResourceToLocalStorage({
    resource: data.resrce,
    resourceDesc: data.description
  });
};

// 工作中心对话框
const openWorkCenterDialog = () => {
  workCenterDialogRef.value.openDialog();
};
const workCenterCallBack = (data: any) => {
  podConfig.value.workCenter = data.workCenter;
  podConfig.value.workCenterDesc = data.description;
  saveWorkCenterToLocalStorage({
    workCenter: data.workCenter,
    workCenterDesc: data.description
  });
};

// 工单对话框
const openShopOrderDialog = () => {
  shopOrderDialogRef.value.openDialog();
};

const shopOrderCallBack = (data: any) => {
  podConfig.value.shopOrder = data.shopOrder;
  podConfig.value.shopOrderDesc = data.itemDesc;
  saveShopOrderToLocalStorage({
    shopOrder: data.shopOrder,
    shopOrderDesc: data.itemDesc
  });
};

// 组装操作对话框
const handleAssemble = () => {
  releaseShopOrderDialogRef.value.openDialog();
};
const assembleCallBack = (data: any) => {
  console.log('工单下达成功');
};

// 关键件替换对话框
const replaceComponentCallBack = () => {};
const clearSelection = (type) => {
  podConfig.value[type] = '';
  console.log(type);
  switch (type) {
    case 'resource':
      removeResourceInLocalStorage();
      break;
    case 'operation':
      removeOperationInLocalStorage();
      break;
    case 'workCenter':
      removeWorkCenterInLocalStorage();
      break;
    case 'shopOrder':
      removeShopOrderInLocalStorage();
      break;
  }
};
const findPodConfig = () => {
  const resourceCacheObj = getResourceFromLocalStorage();
  if (resourceCacheObj) {
    const { resource, resourceDesc } = resourceCacheObj;
    podConfig.value.resource = resource;
    podConfig.value.resourceDesc = resourceDesc;
  }

  const resOperationObj = getOperationFromLocalStorage();
  if (resOperationObj) {
    const { operation, operationDesc } = resOperationObj;
    podConfig.value.operation = operation;
    podConfig.value.operationDesc = operationDesc;
  }

  const workCenterObj = getWorkCenterFromLocalStorage();
  if (workCenterObj) {
    const { workCenter, workCenterDesc } = workCenterObj;
    podConfig.value.workCenter = workCenter;
    podConfig.value.workCenterDesc = workCenterDesc;
  }

  const shopOrderObj = getShopOrderFromLocalStorage();
  if (shopOrderObj) {
    const { shopOrder, shopOrderDesc } = shopOrderObj;
    podConfig.value.shopOrder = shopOrder;
    podConfig.value.shopOrderDesc = shopOrderDesc;
  }
};
// 资源缓存操作
const saveResourceToLocalStorage = (resourceObj: ResourceObj) => {
  const localResource = localStorage.getItem('workPanelResource');
  const preObj = JSON.parse(localResource || '{}');
  const currentObj = {
    ...preObj,
    [currentRoute.value.fullPath]: resourceObj
  };
  localStorage.setItem('workPanelResource', JSON.stringify(currentObj));
};

const getResourceFromLocalStorage = () => {
  const localResource = localStorage.getItem('workPanelResource');
  return localResource ? JSON.parse(localResource)[currentRoute.value.fullPath] : null;
};

const removeResourceInLocalStorage = () => {
  saveResourceToLocalStorage(null);
};

// 工序缓存操作
const saveOperationToLocalStorage = (operationObj: OperationObj) => {
  const localOperation = localStorage.getItem('workPanelOperation');
  const preObj = JSON.parse(localOperation || '{}');
  const currentObj = {
    ...preObj,
    [currentRoute.value.fullPath]: operationObj
  };
  localStorage.setItem('workPanelOperation', JSON.stringify(currentObj));
};

const getOperationFromLocalStorage = () => {
  const localOperation = localStorage.getItem('workPanelOperation');
  return localOperation ? JSON.parse(localOperation)[currentRoute.value.fullPath] : null;
};

const removeOperationInLocalStorage = () => {
  saveOperationToLocalStorage(null);
};

// 工作中心缓存操作
const saveWorkCenterToLocalStorage = (workCenterObj: WorkCenterObj) => {
  const localOperation = localStorage.getItem('workPanelWorkCenter');
  const preObj = JSON.parse(localOperation || '{}');
  const currentObj = {
    ...preObj,
    [currentRoute.value.fullPath]: workCenterObj
  };
  localStorage.setItem('workPanelWorkCenter', JSON.stringify(currentObj));
};

const getWorkCenterFromLocalStorage = () => {
  const localOperation = localStorage.getItem('workPanelWorkCenter');
  return localOperation ? JSON.parse(localOperation)[currentRoute.value.fullPath] : null;
};

const removeWorkCenterInLocalStorage = () => {
  saveWorkCenterToLocalStorage(null);
};

// 工单缓存操作
const saveShopOrderToLocalStorage = (shopOrderObj: ShopOrderObj) => {
  const localOperation = localStorage.getItem('workPanelShopOrder');
  const preObj = JSON.parse(localOperation || '{}');
  const currentObj = {
    ...preObj,
    [currentRoute.value.fullPath]: shopOrderObj
  };
  localStorage.setItem('workPanelShopOrder', JSON.stringify(currentObj));
};

const getShopOrderFromLocalStorage = () => {
  const localOperation = localStorage.getItem('workPanelShopOrder');
  return localOperation ? JSON.parse(localOperation)[currentRoute.value.fullPath] : null;
};

const removeShopOrderInLocalStorage = () => {
  saveShopOrderToLocalStorage(null);
};

onMounted(() => {
  findPodConfig();
});
</script>

<style scoped>
.el-card__body {
  padding: 10px !important;
}

.white-text {
  color: white !important;
}

:deep(.el-segmented-item) {
  padding: 12px 16px;
}

.dashed-blue-btn {
  border: 1px dashed #3b82f6 !important;
  color: #3b82f6 !important;
  background-color: rgba(59, 130, 246, 0.05) !important;
}

.dashed-blue-btn:hover {
  border-color: #2563eb !important;
  color: #2563eb !important;
  background-color: rgba(59, 130, 246, 0.1) !important;
}

/* 在全局样式中添加 */
.text-white {
  color: white !important;
}
</style>
