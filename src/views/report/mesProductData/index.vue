<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :rules="rules" :inline="true" label-width="auto">
            <!--            <el-form-item label="工厂" prop="site">
                          <el-select v-model="queryParams.site" value-key="id" placeholder="请选择工厂">
                            <el-option v-for="item in siteOption" :key="item.value" :label="item.label" :value="item.value" />
                          </el-select>
                        </el-form-item>-->
            <el-form-item :label="$t('common.fields.workOrderNumber')" prop="shopOrder">
              <el-input v-model="queryParams.shopOrder" :placeholder="$t('common.message.enter', { field: $t('common.fields.workOrderNumber') })" clearable @keyup.enter="handleQuery">
                <template #append>
                  <el-button icon="Search" @click="openShopOrderDialog" />
                </template>
              </el-input>
            </el-form-item>
            <el-form-item :label="$t('common.fields.material')" prop="item">
              <el-input v-model="queryParams.item" :placeholder="$t('report.auto.pleaseSelectOrEnter_c48539')" clearable @keyup.enter="handleQuery">
                <template #append>
                  <el-button icon="Search" @click="openItemDialog" />
                </template>
              </el-input>
            </el-form-item>
            <el-form-item :label="$t('common.fields.productBarcode')" prop="sfcStr">
              <el-input v-model="queryParams.sfcStr" :placeholder="$t('common.message.enter', { field: $t('common.fields.productBarcode') })" clearable @keyup.enter="handleQuery">
                <template #append>
                  <el-button icon="Search" @click="getSfcList" />
                </template>
              </el-input>
            </el-form-item>
            <el-form-item :label="$t('report.auto.palletCode_c924e7')" prop="palletNo">
              <el-input v-model="queryParams.palletNo" :placeholder="$t('report.auto.mesPalletNumber_f507cf')" clearable style="width: 220px" @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.label.destination')" prop="destWarehouseCode">
              <div class="dest-warehouse-field">
                <el-input v-model="queryParams.destWarehouseCode" class="dest-warehouse-input" :placeholder="$t('wms.warehousePicker.qr')" clearable @keyup.enter="handleQuery" @clear="clearDestWarehouse" @blur="syncDestWarehouseNameFromCode">
                  <template #append>
                    <el-button icon="Search" @click="openDestWarehouseDialog" />
                  </template>
                </el-input>
                <!--                <span v-if="destWarehouseName" class="dest-warehouse-hint">{{ destWarehouseName }}</span>-->
              </div>
            </el-form-item>
            <el-form-item :label="$t('common.label.scanTime')" prop="dateTimeRange">
              <el-date-picker v-model="queryParams.dateTimeRange" type="datetimerange" :shortcuts="shortcuts" value-format="YYYY-MM-DD HH:mm:ss" range-separator="-" :start-placeholder="$t('common.fields.startTime')" :end-placeholder="$t('common.fields.endTime')" :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]" />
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
            <el-button type="warning" plain icon="Download" @click="handleExport">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @query-table="getList"></right-toolbar>
        </el-row>
      </template>
      <el-empty v-if="mesProductDataList.length == 0" v-loading="loading" :description="$t('common.label.noData')" />
      <el-tabs v-else v-model="activeName" :tab-position="'top'" @tab-click="handleTabClick">
        <el-tab-pane v-for="(tableItem, tableIndex) in mesProductDataList" :key="tableIndex" :label="tableItem.tabName" :name="tableItem.tabName">
          <template #label>
            <el-badge :value="tableItem.dataList.length || 0" :max="9999" :offset="[10, 0]">{{ tableItem.tabName }}</el-badge>
          </template>
          <el-table v-if="activeName == tableItem.tabName" :key="tableKey" v-loading="loading" :data="getCurrentPageData(tableItem.dataList)" row-key="sfc">
            <el-table-column type="selection" width="55" align="center" />
            <el-table-column v-for="(item, index) in tableItem.colsList" :key="index" :label="item.label" :prop="item.prop" :min-width="flexColumnWidth(item.label, item.prop, currentPageTable)">
              <template #default="scope">
                <span>{{ scope.row[item.prop] }}</span>
              </template>
            </el-table-column>
            <!--            -->
            <!--            <el-table-column label="操作" align="center" class-name="small-padding fixed-width" fixed="right">
              <template #default="scope">
                <el-tooltip content="详情" placement="top">
                  <el-button link type="primary" icon="View" @click="handleView(scope.row)"> </el-button>
                </el-tooltip>
              </template>
            </el-table-column>-->
          </el-table>
          <pagination v-if="tableItem.dataList.length > 0 && activeName == tableItem.tabName" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="tableItem.dataList.length" @pagination="getCurrentPageData(tableItem.dataList)" />
        </el-tab-pane>
      </el-tabs>
    </el-card>
    <!-- 添加产品条码搜索对话框 -->
    <el-dialog v-model="dialog.visible" :title="dialog.title" width="35%" append-to-body>
      <el-form ref="sfcFormRef" :model="form" :inline="true" label-width="auto">
        <el-form-item :label="$t('report.auto.barcodeInputBox_726cfd')" prop="sfcStr">
          <el-input v-model="form.sfcStr" type="textarea" :rows="2" clearable :placeholder="$t('report.auto.supportsBatchPastingFrom_c4ee02')" @paste="pasteContent" @keyup.enter.prevent="handleAddSfc" />
        </el-form-item>
        <el-form-item>
          <el-button icon="Plus" type="primary" @click="addSfc">{{ $t('common.action.add') }}</el-button>
          <el-button icon="Refresh" type="danger" @click="resetSfc">{{ $t('common.action.reset') }}</el-button>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button :loading="buttonLoading" type="primary" @click="submitForm()">{{ $t('common.action.confirm') }}</el-button>
          <el-button @click="cancel">{{ $t('common.action.cancel') }}</el-button>
        </div>
      </template>
      <el-table :data="sfcTableData">
        <el-table-column :label="$t('common.fields.barcode')" width="260" align="left" prop="sfc" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="danger" icon="Delete" @click="handleDelete(scope.row, scope.$index)"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
    <ShopOrderDialog ref="shopOrderDialogRef" :pod-config="podConfig" @shop-order-call-back="shopOrderCallBack" />
    <ItemDialog ref="itemDialogRef" @item-select-call-back="itemSelectCallBack" />

    <el-dialog v-model="destWarehouseDialogVisible" :title="$t('wms.warehousePicker.select')" width="60%" append-to-body destroy-on-close>
      <el-input v-model="destWarehouseKeyword" :placeholder="$t('wms.warehousePicker.search')" clearable class="mb-3" />
      <el-table v-loading="destWarehouseLoading" :data="filteredDestWarehouseOptions" border stripe highlight-current-row max-height="420" :empty-text="$t('wms.warehousePicker.empty')" @row-click="selectDestWarehouseRow">
        <el-table-column width="56" align="center">
          <template #default="scope">
            <el-radio v-model="pendingDestWarehouseCode" :value="String(scope.row.dictValue || '')" @click.stop />
          </template>
        </el-table-column>
        <el-table-column prop="dictLabel" :label="$t('wms.warehousePicker.name')" min-width="220" show-overflow-tooltip>
          <template #default="{ row }">{{ translateDictLabel(row.dictLabel) }}</template>
        </el-table-column>
        <el-table-column prop="dictValue" :label="$t('common.fields.warehouseCode')" min-width="150" show-overflow-tooltip />
      </el-table>
      <template #footer>
        <el-button @click="destWarehouseDialogVisible = false">{{ $t('common.action.cancel') }}</el-button>
        <el-button type="primary" :disabled="!pendingDestWarehouseCode" @click="confirmDestWarehouseSelection">{{ $t('common.action.confirm') }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="mesProductData" lang="ts">
import { getExportTimestamp } from '@/utils';
import { translateMessage, translateDictLabel } from '@/utils/i18n';
import type { TabsPaneContext } from 'element-plus';
import { listMesProductData } from '@/api/report/mesProductData';
import { MesProductDataForm, MesProductDataQuery } from '@/api/report/mesProductData/types';
import ShopOrderDialog from '@/views/mes/workpanel/components/shopOrderDialog.vue';
import ItemDialog from '@/views/wms/item/components/itemDialog.vue';
import { getDicts } from '@/api/system/dict/data';
import type { DictDataVO } from '@/api/system/dict/data/types';
import { computed, ref } from 'vue';

const DEST_WAREHOUSE_DICT = 'wms_mi_shipping_destination_warehouse';

const shopOrderDialogRef = ref<InstanceType<typeof ShopOrderDialog>>();
const itemDialogRef = ref<InstanceType<typeof ItemDialog>>();
const podConfig = ref<Record<string, unknown>>({});

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const route = useRoute();
const mesProductDataList = ref([]);
const buttonLoading = ref(false);
const loading = ref(false);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const total = ref(0);
const tableKey = ref(1);
const currentPageTable = ref([]);
const queryFormRef = ref<ElFormInstance>();
const sfcFormRef = ref<ElFormInstance>();
const sfcTableData = ref([]);

watch(
  mesProductDataList,
  () => {
    tableKey.value = tableKey.value + 1;
  },
  { immediate: true }
);

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});
const siteOption = [
  {
    value: 'CN00',
    label: translateMessage('report.auto.environmentallyFriendly_b34aca')
  },
  {
    value: 'CN10',
    label: translateMessage('report.auto.precision_8154da')
  }
];
const shortcuts = [
  {
    text: translateMessage('report.auto.today_17e83c'),
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate());
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
      return [start, end];
    }
  },
  {
    text: translateMessage('report.auto.yesterday_59c4fc'),
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate() - 1);
      start.setHours(0, 0, 0, 0);
      end.setDate(end.getDate() - 1);
      end.setHours(23, 59, 59, 999);
      return [start, end];
    }
  },
  {
    text: translateMessage('report.auto.lastTwoDays_25e5ce'),
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate() - 1);
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
      return [start, end];
    }
  },
  {
    text: translateMessage('report.auto.lastThreeDays_a21e40'),
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate() - 2);
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
      return [start, end];
    }
  },
  {
    text: translateMessage('report.auto.nearlyAWeek_23d551'),
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate() - 6);
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
      return [start, end];
    }
  },
  {
    text: translateMessage('report.auto.nearlyAMonth_468bc9'),
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setMonth(start.getMonth() - 1);
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
      return [start, end];
    }
  },
  {
    text: translateMessage('report.auto.lastDays_bf9258'),
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate() - 89);
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
      return [start, end];
    }
  }
];

const ITEM_ONLY_MAX_DAYS = 90;

const isItemOnlyQuery = () => {
  const q = queryParams.value;
  const hasItem = !!String(q.item ?? '').trim();
  const hasShopOrder = !!String(q.shopOrder ?? '').trim();
  const hasSfc = !!String(q.sfcStr ?? '').trim() || (q.sfcList?.length ?? 0) > 0;
  const hasShipping = q.shippingCustomerNoticeId != null && q.shippingCustomerNoticeId !== '';
  const hasPallet = !!String(q.palletNo ?? '').trim();
  const hasDest = !!String(q.destWarehouseCode ?? '').trim();
  return hasItem && !hasShopOrder && !hasSfc && !hasShipping && !hasPallet && !hasDest;
};

const destWarehouseDialogVisible = ref(false);
const destWarehouseLoading = ref(false);
const destWarehouseKeyword = ref('');
const destWarehouseOptions = ref<DictDataVO[]>([]);
const pendingDestWarehouseCode = ref('');
const destWarehouseName = ref('');

const filteredDestWarehouseOptions = computed(() => {
  const keyword = destWarehouseKeyword.value.trim().toLowerCase();
  if (!keyword) {
    return destWarehouseOptions.value;
  }
  return destWarehouseOptions.value.filter((item) => `${item.dictLabel || ''} ${translateDictLabel(item.dictLabel)} ${item.dictValue || ''} ${item.remark || ''}`.toLowerCase().includes(keyword));
});

const loadDestWarehouseDict = async () => {
  destWarehouseLoading.value = true;
  try {
    const res = await getDicts(DEST_WAREHOUSE_DICT);
    destWarehouseOptions.value = res.data || [];
  } finally {
    destWarehouseLoading.value = false;
  }
};

const openDestWarehouseDialog = async () => {
  destWarehouseDialogVisible.value = true;
  pendingDestWarehouseCode.value = queryParams.value.destWarehouseCode || '';
  destWarehouseKeyword.value = '';
  if (!destWarehouseOptions.value.length) {
    await loadDestWarehouseDict();
  }
};

const selectDestWarehouseRow = (row: DictDataVO) => {
  pendingDestWarehouseCode.value = String(row.dictValue || '');
};

const confirmDestWarehouseSelection = () => {
  const row = destWarehouseOptions.value.find((item) => String(item.dictValue) === pendingDestWarehouseCode.value);
  queryParams.value.destWarehouseCode = pendingDestWarehouseCode.value || undefined;
  destWarehouseName.value = row?.dictLabel || '';
  destWarehouseDialogVisible.value = false;
};

const clearDestWarehouse = () => {
  queryParams.value.destWarehouseCode = undefined;
  destWarehouseName.value = '';
  pendingDestWarehouseCode.value = '';
};

const syncDestWarehouseNameFromCode = async () => {
  const code = String(queryParams.value.destWarehouseCode ?? '').trim();
  if (!code) {
    destWarehouseName.value = '';
    return;
  }
  if (!destWarehouseOptions.value.length) {
    await loadDestWarehouseDict();
  }
  const row = destWarehouseOptions.value.find((item) => String(item.dictValue) === code);
  destWarehouseName.value = row?.dictLabel || '';
};

const scanTimeRangeDays = (start: string, end: string) => {
  const s = new Date(start.replace(/-/g, '/'));
  const e = new Date(end.replace(/-/g, '/'));
  return Math.floor((e.getTime() - s.getTime()) / 86400000);
};

/** 仅按物料查询：必须选择扫码时间，且跨度不超过 90 天 */
const validateItemOnlyScanTimeRange = (): boolean => {
  if (!isItemOnlyQuery()) {
    return true;
  }
  const range = queryParams.value.dateTimeRange;
  if (!range || range.length !== 2 || !range[0] || !range[1]) {
    proxy?.$modal.msgWarning(translateMessage('report.mesProductData.forMaterialOnlyQueriesSelectUpTo90'));
    return false;
  }
  const days = scanTimeRangeDays(range[0], range[1]);
  if (days < 0) {
    proxy?.$modal.msgWarning(translateMessage('report.mesProductData.invalidScanPeriod'));
    return false;
  }
  if (days > ITEM_ONLY_MAX_DAYS) {
    proxy?.$modal.msgWarning(translateMessage('report.mesProductData.materialOnlyQueriesAllowAtMost90Scan'));
    return false;
  }
  return true;
};
const initFormData: MesProductDataForm = {
  item: undefined,
  sfcStr: undefined,
  sfcList: undefined
};
const data = reactive<PageData<MesProductDataForm, MesProductDataQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 20,
    shopOrder: undefined,
    item: undefined,
    dateTimeRange: undefined,
    shippingCustomerNoticeId: undefined,
    customerCode: undefined,
    sfcStr: undefined,
    sfcList: undefined,
    palletNo: undefined,
    destWarehouseCode: undefined,
    params: {}
  },
  rules: {
    dateTimeRange: [
      {
        validator: (_rule, value, callback) => {
          if (!isItemOnlyQuery()) {
            callback();
            return;
          }
          if (!value || value.length !== 2 || !value[0] || !value[1]) {
            callback(new Error(translateMessage('report.mesProductData.forMaterialOnlyQueriesSelectUpTo90')));
            return;
          }
          const days = scanTimeRangeDays(value[0], value[1]);
          if (days < 0) {
            callback(new Error(translateMessage('report.mesProductData.invalidScanPeriod')));
            return;
          }
          if (days > ITEM_ONLY_MAX_DAYS) {
            callback(new Error(translateMessage('report.auto.theScanTimeRange_e36618')));
            return;
          }
          callback();
        },
        trigger: 'change'
      }
    ]
  }
});

const { queryParams, form, rules } = toRefs(data);

const activeName = ref('');
const handleTabClick = (tab: TabsPaneContext, event: Event) => {
  queryParams.value.pageNum = 1;
};

/** 查询MES生产数据列表 */
const getList = async () => {
  mesProductDataList.value = [];
  if (route.query && (route.query.shippingCustomerNoticeId as string)) {
    queryParams.value.shippingCustomerNoticeId = route.query.shippingCustomerNoticeId;
  }
  if (!queryParams.value.sfcList && queryParams.value.sfcStr) {
    queryParams.value.sfcList = [queryParams.value.sfcStr];
  }
  loading.value = true;
  const res = await listMesProductData(queryParams.value);
  mesProductDataList.value = res.data;
  activeName.value = ((res.data || [])[0] || {}).tabName || '';
  total.value = res.total;
  loading.value = false;
};

const getCurrentPageData = (tableData) => {
  loading.value = true;
  const start = (queryParams.value.pageNum - 1) * queryParams.value.pageSize;
  const end = start + queryParams.value.pageSize;
  loading.value = false;
  currentPageTable.value = tableData.slice(start, end);
  return currentPageTable.value;
};

const handleAddSfc = () => {
  sfcTableData.value.push({ 'sfc': form.value.sfcStr });
};

/** 打开弹框 */
const getSfcList = () => {
  dialog.visible = true;
  dialog.title = 'Excel批量粘贴条码';
};

const openShopOrderDialog = () => {
  podConfig.value = {
    shopOrderTypeList: ['PRODUCTION', 'PRODUCTION-ZZ']
  };
  shopOrderDialogRef.value?.openDialog();
};

const shopOrderCallBack = (data: { shopOrder?: string; plannedItem?: string }) => {
  queryParams.value.shopOrder = data?.shopOrder || '';
  if (data?.plannedItem) {
    queryParams.value.item = data.plannedItem;
  }
};

const openItemDialog = () => {
  itemDialogRef.value?.openDialog();
  itemDialogRef.value?.handleQuery();
};

const itemSelectCallBack = (record: { item?: string }) => {
  queryParams.value.item = record?.item || '';
};
/** 提交按钮 */
const submitForm = (ignoreError: number) => {
  buttonLoading.value = false;
  form.value.sfcStr = '';
  if (sfcTableData.value.length > 0) {
    queryParams.value.sfcList = sfcTableData.value.map((s) => s.sfc);
    queryParams.value.sfcStr = queryParams.value.sfcList.join(',');
  } else {
    form.value.sfcStr = '';
    sfcTableData.value = [];
    queryParams.value.sfcStr = '';
    queryParams.value.sfcList = [];
  }
  dialog.visible = false;
};

/** 处理粘贴内容 */
const pasteContent = (e) => {
  // 复制过来的内容
  const source = e.clipboardData.getData('Text');
  // 首先对源头进行解析
  const rows = source.split('\n'); // 拆成很多行
  for (let i = 0; i < rows.length; i++) {
    if (rows[i] != '') {
      // 如果某一行不是空，再按列拆分
      const columns = rows[i].split('\r'); // 已经按列划分
      sfcTableData.value.push({ 'sfc': columns[0] });
    }
  }
};

/** 重置按钮 */
const resetSfc = () => {
  form.value.sfcStr = '';
  sfcTableData.value = [];
  queryParams.value.sfcList = [];
};
/** 删除按钮操作 */
const handleDelete = (row, index) => {
  sfcTableData.value.splice(index, 1);
};
/** 新增按钮操作 */
const addSfc = () => {
  sfcTableData.value.push({ 'sfc': form.value.sfcStr });
};

/** 取消按钮 */
const cancel = () => {
  reset();
  dialog.visible = false;
};

/** 表单重置 */
const reset = () => {
  form.value = { ...initFormData };
  sfcFormRef.value?.resetFields();
};

/** 搜索按钮操作 */
const handleQuery = () => {
  queryFormRef.value?.validate(async (valid: boolean) => {
    if (valid && validateItemOnlyScanTimeRange()) {
      queryParams.value.pageNum = 1;
      if (queryParams.value.sfcStr) {
        if (sfcTableData.value.length > 0) {
          queryParams.value.sfcList = sfcTableData.value.map((s) => s.sfc);
        } else {
          queryParams.value.sfcList = [queryParams.value.sfcStr];
        }
      } else {
        queryParams.value.sfcList = [];
      }
      getList();
    }
  });
};

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value?.resetFields();
  clearDestWarehouse();
  handleQuery();
};

/** 详细按钮操作 */
const handleView = (row: OperLogVO) => {
  dialog.visible = true;
  form.value = row;
};
/** 导出按钮操作 */
const handleExport = () => {
  if (!validateItemOnlyScanTimeRange()) {
    return;
  }
  if (route.query && (route.query.shippingCustomerNoticeId as string)) {
    queryParams.value.shippingCustomerNoticeId = route.query.shippingCustomerNoticeId;
  }

  proxy?.download(
    '/wms/report/mesProductData/export',
    {
      ...queryParams.value,
      sfcList: []
    },
    `MES关键件及检测数据_${getExportTimestamp()}.xlsx`
  );
};

// 计算文本宽度
const getTextWidth = (str) => {
  let width = 0;
  const html = document.createElement('span');
  html.innerText = str;
  html.className = 'getTextWidth';
  document.querySelector('body').appendChild(html);
  width = document.querySelector('.getTextWidth').offsetWidth * 0.9;
  document.querySelector('.getTextWidth').remove();
  return width;
};

// 动态计算列宽
const flexColumnWidth = (label, prop, data) => {
  // 将表头加入数组
  const arr = [label];
  data.map((x) => arr.push(x[prop]));
  // 计算每列内容最大的宽度
  const maxWidth = arr.slice(0, 3).reduce((acc, item) => {
    if (item) {
      const width = getTextWidth(item);
      acc = Math.max(acc, width);
    }
    return acc;
  }, 0);
  // 返回最大宽度加上额外的内间距
  return maxWidth + 25 + 'px';
};

onMounted(() => {});
</script>
<style scoped lang="scss">
.dest-warehouse-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.dest-warehouse-input {
  width: 280px;
}

.dest-warehouse-hint {
  font-size: 12px;
  color: var(--el-text-color-secondary);
  line-height: 1.2;
}

.badge-content {
  margin-left: 25px;
}
</style>
