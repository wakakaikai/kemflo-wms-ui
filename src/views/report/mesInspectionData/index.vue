<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :rules="rules" :inline="true" label-width="auto">
            <el-form-item :label="$t('common.fields.resource')" prop="resource">
              <el-input v-model="queryParams.resource" :placeholder="$t('report.auto.pleaseEnterOrSelect_c4ec09')" clearable @keyup.enter="handleQuery">
                <template #append>
                  <el-button icon="Search" @click="openResourceDialog" />
                </template>
              </el-input>
            </el-form-item>
            <el-form-item :label="$t('report.auto.inspectionTime_d6c09d')" prop="dateTimeRange">
              <el-date-picker v-model="queryParams.dateTimeRange" type="datetimerange" :shortcuts="shortcuts" value-format="YYYY-MM-DD HH:mm:ss" range-separator="-" :start-placeholder="$t('common.message.choose', { field: $t('common.label.startDate') })" :end-placeholder="$t('common.message.choose', { field: $t('common.label.endDate') })" :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]" />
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
            <el-badge :value="tableItem.dataList.length || 0" :max="9999999" :offset="[10, 0]">{{ tableItem.tabName }}</el-badge>
          </template>
          <el-table v-if="activeName == tableItem.tabName" :key="tableKey" v-loading="loading" :data="getCurrentPageData(tableItem.dataList)" row-key="sfc">
            <el-table-column type="selection" width="55" align="center" />
            <el-table-column v-for="(item, index) in tableItem.colsList" :key="index" :label="item.label" :prop="item.prop" :min-width="flexColumnWidth(item.label, item.prop, currentPageTable)">
              <template #default="scope">
                <span>{{ scope.row[item.prop] }}</span>
              </template>
            </el-table-column>
          </el-table>
          <pagination v-if="tableItem.dataList.length > 0 && activeName == tableItem.tabName" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="tableItem.dataList.length" @pagination="getCurrentPageData(tableItem.dataList)" />
        </el-tab-pane>
      </el-tabs>
    </el-card>
    <!-- 添加产品条码搜索对话框 -->
    <el-dialog v-model="dialog.visible" :title="dialog.title" width="35%" append-to-body>
      <el-form ref="sfcFormRef" :model="form" :inline="true" label-width="auto">
        <el-form-item :label="$t('report.auto.barcodeInputBox_726cfd')" prop="sfcStr" @paste.native.prevent="pasteContent" @keyup.enter.prevent="handleAddSfc">
          <el-input v-model="form.sfcStr" text :placeholder="$t('report.auto.supportsBatchPastingFrom_c4ee02')" clearable />
        </el-form-item>
        <el-form-item>
          <el-button icon="Plus" plain type="primary" @click="addSfc">{{ $t('common.action.add') }}</el-button>
          <el-button icon="Refresh" @click="resetSfc">{{ $t('common.action.reset') }}</el-button>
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

    <!-- 弹框 -->
    <ResourceDialog ref="resourceDialogRef" @resource-call-back="resourceCallBack" />
  </div>
</template>

<script setup name="mesProductData" lang="ts">
import { getExportTimestamp } from '@/utils';
import { translateMessage } from '@/utils/i18n';
import { requiredFieldMessage } from '@/utils/i18n';
import type { TabsPaneContext } from 'element-plus';
import { listMesInspectionData } from '@/api/report/mesProductData';
import { MesProductDataForm, MesProductDataQuery } from '@/api/report/mesProductData/types';
import { ref } from 'vue';
import ResourceDialog from '@/views/mes/workpanel/components/resourceDialog.vue';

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

const resourceDialogRef = ref<InstanceType<typeof ResourceDialog>>();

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
    text: translateMessage('report.auto.lastThreeMonths_19244f'),
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setMonth(start.getMonth() - 3);
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
      return [start, end];
    }
  }
];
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
    shippingCustomerNoticeId: undefined,
    customerCode: undefined,
    sfcStr: undefined,
    sfcList: undefined,
    params: {}
  },
  rules: {
    resource: [{ required: true, message: requiredFieldMessage('resource') }]
  }
});

const { queryParams, form, rules } = toRefs(data);

const activeName = ref('');
const handleTabClick = (tab: TabsPaneContext, event: Event) => {
  queryParams.value.pageNum = 1;
};

// 资源对话框
const openResourceDialog = () => {
  resourceDialogRef.value.openDialog();
};

const resourceCallBack = (data: any) => {
  queryParams.value.resource = data.resrce;
  queryParams.value.resourceDesc = data.description;
};
/** 查询MES生产数据列表 */
const getList = async () => {
  mesProductDataList.value = [];
  loading.value = true;
  const res = await listMesInspectionData(queryParams.value);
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
    if (valid) {
      queryParams.value.pageNum = 1;
      getList();
    }
  });
};

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value?.resetFields();
  handleQuery();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    '/wms/report/inspectionData/export',
    {
      ...queryParams.value
    },
    `MES巡检数据_${getExportTimestamp()}.xlsx`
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
.badge-content {
  margin-left: 25px;
}
</style>
