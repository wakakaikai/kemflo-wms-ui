<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" label-width="auto" :inline="true">
            <el-form-item :label="$t('common.fields.workOrder')" prop="shopOrder">
              <el-input v-model="queryParams.shopOrder" :placeholder="$t('common.message.enter', { field: $t('common.fields.workOrder') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.plannedWorkCenter')" prop="plannedWorkCenterBo">
              <el-input v-model="queryParams.plannedWorkCenterBo" :placeholder="$t('common.message.enter', { field: $t('common.fields.plannedWorkCenter') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.plannedMaterial')" prop="plannedItemBo">
              <el-input v-model="queryParams.plannedItemBo" :placeholder="$t('common.message.enter', { field: $t('common.fields.plannedMaterial') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.plannedRouting')" prop="plannedRouterBo">
              <el-input v-model="queryParams.plannedRouterBo" :placeholder="$t('common.message.enter', { field: $t('common.fields.plannedRouting') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.plannedStartTime')" prop="plannedStartDate">
              <el-date-picker clearable v-model="queryParams.plannedStartDate" type="date" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('common.message.choose', { field: $t('common.fields.plannedStartTime') })" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.plannedCompletionTime')" prop="plannedCompDate">
              <el-date-picker clearable v-model="queryParams.plannedCompDate" type="date" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('common.message.choose', { field: $t('common.fields.plannedCompletionTime') })" />
            </el-form-item>
            <el-form-item :label="$t('common.label.actualStartTime')" prop="actualStartDate">
              <el-date-picker clearable v-model="queryParams.actualStartDate" type="date" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('common.message.choose', { field: $t('common.label.actualStartTime') })" />
            </el-form-item>
            <el-form-item :label="$t('common.label.actualFinishTime')" prop="actualCompDate">
              <el-date-picker clearable v-model="queryParams.actualCompDate" type="date" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('common.message.choose', { field: $t('common.label.actualFinishTime') })" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleQuery">{{ $t('common.action.search') }}</el-button>
              <el-button icon="Refresh" @click="resetQuery">{{ $t('common.action.reset') }}</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </div>
    </transition>

    <el-card shadow="never">
      <template #header>
        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5">
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['mes:shopOrder:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['mes:shopOrder:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="primary" plain icon="Switch" :disabled="single" @click="handleChangeRouter()" v-hasPermi="['mes:shopOrder:edit']">{{ $t('mes.shopOrder.editRouting') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['mes:shopOrder:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['mes:shopOrder:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="shopOrderList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column :label="$t('common.fields.workOrder')" align="center" prop="shopOrder" width="140" fixed />
        <el-table-column :label="$t('common.label.status')" align="center" prop="statusDesc" />
        <el-table-column :label="$t('common.fields.workOrderType')" align="center" prop="shopOrderTypeDesc" />
        <el-table-column :label="$t('common.fields.plannedWorkCenter')" align="center" prop="plannedWorkCenter" width="180" />
        <el-table-column :label="$t('common.fields.plannedMaterial')" align="center" prop="plannedItem" width="180" />
        <el-table-column :label="$t('common.fields.plannedBom')" align="center" prop="plannedBom" width="180" />
        <el-table-column :label="$t('common.fields.plannedRouting')" align="center" prop="plannedRouter" width="180" />
        <el-table-column :label="$t('common.label.actualRouting')" align="center" prop="router" width="180" />
        <el-table-column :label="$t('common.fields.plannedQuantity')" align="center" prop="qtyToBuild" />
        <el-table-column :label="$t('common.fields.releaseQuantity')" align="center" prop="qtyReleased" />
        <el-table-column :label="$t('common.fields.plannedStartTime')" align="center" prop="plannedStartDate" width="180" />
        <el-table-column :label="$t('common.fields.plannedCompletionTime')" align="center" prop="plannedCompDate" width="180" />
        <el-table-column :label="$t('common.fields.completedQuantity')" align="center" prop="qtyDone" />
        <el-table-column :label="$t('common.label.actualStartTime')" align="center" prop="actualStartDate" width="180" />
        <el-table-column :label="$t('common.label.actualFinishTime')" align="center" prop="actualCompDate" width="180" />
        <el-table-column :label="$t('common.fields.customerNumber')" align="center" prop="customer" />
        <el-table-column :label="$t('common.label.customerOrderNumber')" align="center" prop="customerOrder" />
        <el-table-column :label="$t('mes.auto.overproductionRatio_fe68bd')" align="center" prop="overDeliveryTolerance" />
        <el-table-column :label="$t('common.label.remark')" align="center" prop="remark" />
        <el-table-column :label="$t('common.fields.createdBy')" align="center" prop="creator" />
        <el-table-column :label="$t('common.label.createdAt')" align="center" prop="createTime" width="180" />
        <el-table-column :label="$t('common.fields.updatedBy')" align="center" prop="updater" />
        <el-table-column :label="$t('common.label.updatedAt')" align="center" prop="modifyTime" width="180" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width" fixed="right" width="240">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['mes:shopOrder:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['mes:shopOrder:remove']"></el-button>
            </el-tooltip>
            <el-button link type="primary" @click="handleChangeRouter(scope.row)" v-hasPermi="['mes:shopOrder:edit']">{{ $t('mes.shopOrder.editRouting') }}</el-button>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改工单档案对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="shopOrderFormRef" :model="form" :rules="rules" label-width="auto">
        <el-form-item :label="$t('common.fields.workOrder')" prop="shopOrder">
          <el-input v-model="form.shopOrder" :placeholder="$t('common.message.enter', { field: $t('common.fields.workOrder') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.workOrderPriority')" prop="priority">
          <el-input v-model="form.priority" :placeholder="$t('common.message.enter', { field: $t('common.fields.workOrderPriority') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.plannedWorkCenter')" prop="plannedWorkCenterBo">
          <el-input v-model="form.plannedWorkCenterBo" :placeholder="$t('common.message.enter', { field: $t('common.fields.plannedWorkCenter') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.plannedMaterial')" prop="plannedItemBo">
          <el-input v-model="form.plannedItemBo" :placeholder="$t('common.message.enter', { field: $t('common.fields.plannedMaterial') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.plannedBom')" prop="plannedBomBo">
          <el-input v-model="form.plannedBomBo" :placeholder="$t('common.message.enter', { field: $t('common.fields.plannedBom') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.plannedRouting')" prop="plannedRouterBo">
          <el-input v-model="form.plannedRouterBo" :placeholder="$t('common.message.enter', { field: $t('common.fields.plannedRouting') })" />
        </el-form-item>
        <el-form-item :label="$t('mes.auto.actualMaterial_bd3b0c')" prop="itemBo">
          <el-input v-model="form.itemBo" :placeholder="$t('mes.auto.pleaseEnterTheActual_abd808')" />
        </el-form-item>
        <el-form-item :label="$t('mes.auto.actualBom_8b5cfa')" prop="bomBo">
          <el-input v-model="form.bomBo" :placeholder="$t('mes.auto.pleaseEnterTheActual_e4d60b')" />
        </el-form-item>
        <el-form-item :label="$t('common.label.actualRouting')" prop="routerBo">
          <el-input v-model="form.routerBo" :placeholder="$t('common.message.enter', { field: $t('common.label.actualRouting') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.plannedQuantity')" prop="qtyToBuild">
          <el-input v-model="form.qtyToBuild" :placeholder="$t('common.message.enter', { field: $t('common.fields.plannedQuantity') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.releaseQuantity')" prop="qtyReleased">
          <el-input v-model="form.qtyReleased" :placeholder="$t('common.message.enter', { field: $t('common.fields.releaseQuantity') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.plannedStartTime')" prop="plannedStartDate">
          <el-date-picker clearable v-model="form.plannedStartDate" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('common.message.choose', { field: $t('common.fields.plannedStartTime') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.plannedCompletionTime')" prop="plannedCompDate">
          <el-date-picker clearable v-model="form.plannedCompDate" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('common.message.choose', { field: $t('common.fields.plannedCompletionTime') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.completedQuantity')" prop="qtyDone">
          <el-input v-model="form.qtyDone" :placeholder="$t('common.message.enter', { field: $t('common.fields.completedQuantity') })" />
        </el-form-item>
        <el-form-item :label="$t('common.label.scrapQuantity')" prop="qtyScrapped">
          <el-input v-model="form.qtyScrapped" :placeholder="$t('common.message.enter', { field: $t('common.label.scrapQuantity') })" />
        </el-form-item>
        <el-form-item :label="$t('common.label.actualStartTime')" prop="actualStartDate">
          <el-date-picker clearable v-model="form.actualStartDate" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('common.message.choose', { field: $t('common.label.actualStartTime') })"> </el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('common.label.actualFinishTime')" prop="actualCompDate">
          <el-date-picker clearable v-model="form.actualCompDate" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('common.message.choose', { field: $t('common.label.actualFinishTime') })"> </el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('common.fields.customerNumber')" prop="customer">
          <el-input v-model="form.customer" :placeholder="$t('common.message.enter', { field: $t('common.fields.customerNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.label.customerOrderNumber')" prop="customerOrder">
          <el-input v-model="form.customerOrder" :placeholder="$t('common.message.enter', { field: $t('common.label.customerOrderNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('mes.auto.overproductionRatio_fe68bd')" prop="overDeliveryTolerance">
          <el-input v-model="form.overDeliveryTolerance" :placeholder="$t('mes.auto.pleaseEnterTheOverproduction_37d404')" />
        </el-form-item>
        <el-form-item :label="$t('mes.auto.considerScrapQuantity_556111')" prop="considerScrap">
          <el-input v-model="form.considerScrap" :placeholder="$t('mes.auto.pleaseEnterTheQuantity_cae614')" />
        </el-form-item>
        <el-form-item :label="$t('common.label.remark')" prop="remark">
          <el-input v-model="form.remark" :placeholder="$t('common.message.enter', { field: $t('common.fields.remark') })" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button :loading="buttonLoading" type="primary" @click="submitForm">{{ $t('common.action.confirm') }}</el-button>
          <el-button @click="cancel">{{ $t('common.action.cancel') }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="ShopOrder" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { listShopOrder, getShopOrder, delShopOrder, addShopOrder, updateShopOrder } from '@/api/mes/shopOrder';
import { ShopOrderVO, ShopOrderQuery, ShopOrderForm } from '@/api/mes/shopOrder/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const router = useRouter();

const handleChangeRouter = (row?: ShopOrderVO) => {
  const id = row?.id || ids.value[0];
  if (id) router.push(`/mes/shopOrder/change-router/${id}`);
};

const shopOrderList = ref<ShopOrderVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const shopOrderFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: ShopOrderForm = {
  id: undefined,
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
  remark: undefined,
  createUserId: undefined,
  creator: undefined,
  modifyUserId: undefined,
  updater: undefined,
  modifyTime: undefined,
  deleteFlag: undefined,
  auditDataVersion: undefined,
  secBuId: undefined,
  secUserId: undefined,
  secOuId: undefined,
  belongOrgId: undefined,
  tenantOrgId: undefined,
  dataModifyTime: undefined,
  dataModifyUser: undefined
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
    createUserId: undefined,
    creator: undefined,
    modifyUserId: undefined,
    updater: undefined,
    modifyTime: undefined,
    params: {}
  },
  rules: {
    id: [{ required: true, message: requiredFieldMessage('uniqueRecordId'), trigger: 'blur' }],
    handle: [{ required: true, message: requiredFieldMessage('dataRowIndex'), trigger: 'blur' }],
    shopOrder: [{ required: true, message: requiredFieldMessage('workOrder'), trigger: 'blur' }],
    status: [{ required: true, message: requiredFieldMessage('status'), trigger: 'change' }],
    shopOrderType: [{ required: true, message: requiredFieldMessage('workOrderType'), trigger: 'change' }],
    priority: [{ required: true, message: requiredFieldMessage('workOrderPriority'), trigger: 'blur' }],
    plannedWorkCenterBo: [{ required: true, message: requiredFieldMessage('plannedWorkCenter'), trigger: 'blur' }],
    plannedItemBo: [{ required: true, message: requiredFieldMessage('plannedMaterial'), trigger: 'blur' }],
    plannedBomBo: [{ required: true, message: requiredFieldMessage('plannedBom'), trigger: 'blur' }],
    plannedRouterBo: [{ required: true, message: requiredFieldMessage('plannedRouting'), trigger: 'blur' }],
    qtyToBuild: [{ required: true, message: requiredFieldMessage('plannedQuantity'), trigger: 'blur' }],
    plannedStartDate: [{ required: true, message: requiredFieldMessage('plannedStartTime'), trigger: 'blur' }],
    plannedCompDate: [{ required: true, message: requiredFieldMessage('plannedCompletionTime'), trigger: 'blur' }],
    qtyDone: [{ required: true, message: requiredFieldMessage('completedQuantity'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询工单档案列表 */
const getList = async () => {
  loading.value = true;
  const res = await listShopOrder(queryParams.value);
  shopOrderList.value = res.rows;
  total.value = res.total;
  loading.value = false;
};

/** 取消按钮 */
const cancel = () => {
  reset();
  dialog.visible = false;
};

/** 表单重置 */
const reset = () => {
  form.value = { ...initFormData };
  shopOrderFormRef.value?.resetFields();
};

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
};

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value?.resetFields();
  handleQuery();
};

/** 多选框选中数据 */
const handleSelectionChange = (selection: ShopOrderVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加工单档案';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: ShopOrderVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getShopOrder(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改工单档案';
};

/** 提交按钮 */
const submitForm = () => {
  shopOrderFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateShopOrder(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addShopOrder(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: ShopOrderVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('workOrderRecord', _ids)).finally(() => (loading.value = false));
  await delShopOrder(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'wms/shopOrder/export',
    {
      ...queryParams.value
    },
    `shopOrder_${getExportTimestamp()}.xlsx`
  );
};

onMounted(() => {
  getList();
});
onActivated(() => {
  // 路线修改页面返回后更新缓存的工单列表。
  if (!loading.value) getList();
});
</script>
