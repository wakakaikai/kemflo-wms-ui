<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item :label="$t('common.fields.productionReportId')" prop="reportId">
              <el-input v-model="queryParams.reportId" :placeholder="$t('common.message.enter', { field: $t('common.fields.productionReportId') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.workCenter')" prop="workCenter">
              <el-input v-model="queryParams.workCenter" :placeholder="$t('common.message.enter', { field: $t('common.fields.workCenter') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.workOrderNumber')" prop="shopOrder">
              <el-input v-model="queryParams.shopOrder" :placeholder="$t('common.message.enter', { field: $t('common.fields.workOrderNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.label.downtimeStart')" prop="shutdownStartTime">
              <el-date-picker clearable v-model="queryParams.shutdownStartTime" type="date" value-format="YYYY-MM-DD" :placeholder="$t('common.message.choose', { field: $t('common.label.downtimeStart') })" />
            </el-form-item>
            <el-form-item :label="$t('common.label.downtimeEnd')" prop="shutdownEndTime">
              <el-date-picker clearable v-model="queryParams.shutdownEndTime" type="date" value-format="YYYY-MM-DD" :placeholder="$t('common.message.choose', { field: $t('common.label.downtimeEnd') })" />
            </el-form-item>
            <el-form-item :label="$t('common.label.downtimeReason')" prop="shutdownReason">
              <el-input v-model="queryParams.shutdownReason" :placeholder="$t('common.message.enter', { field: $t('common.label.downtimeReason') })" clearable @keyup.enter="handleQuery" />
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
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['mes:shopOrderReportAbnormalTime:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['mes:shopOrderReportAbnormalTime:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['mes:shopOrderReportAbnormalTime:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['mes:shopOrderReportAbnormalTime:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="shopOrderReportAbnormalTimeList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column :label="$t('common.fields.productionReportId')" align="center" prop="reportId" />
        <el-table-column :label="$t('common.fields.workCenter')" align="center" prop="workCenter" />
        <el-table-column :label="$t('common.fields.workOrderNumber')" align="center" prop="shopOrder" />
        <el-table-column :label="$t('common.label.downtimeStart')" align="center" prop="shutdownStartTime" width="180" />
        <el-table-column :label="$t('common.label.downtimeEnd')" align="center" prop="shutdownEndTime" width="180" />
        <el-table-column :label="$t('mes.common.downtimeCategory')" align="center" prop="abnormalClass" />
        <el-table-column :label="$t('mes.common.downtimeType')" align="center" prop="abnormalType" />
        <el-table-column :label="$t('common.label.downtimeReason')" align="center" prop="shutdownReason">
          <template #default="scope">
            <dict-tag :options="mes_shutdown_reason" :value="scope.row.shutdownReason" />
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.label.downtime')" align="center" prop="shutdownDuration" />
        <el-table-column :label="$t('common.label.netDowntime')" align="center" prop="effectiveShutdownDuration" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['mes:shopOrderReportAbnormalTime:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['mes:shopOrderReportAbnormalTime:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改工单报工异常时间明细对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="shopOrderReportAbnormalTimeFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item :label="$t('common.fields.productionReportId')" prop="reportId">
          <el-input v-model="form.reportId" :placeholder="$t('common.message.enter', { field: $t('common.fields.productionReportId') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.workCenter')" prop="workCenter">
          <el-input v-model="form.workCenter" :placeholder="$t('common.message.enter', { field: $t('common.fields.workCenter') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.workOrderNumber')" prop="shopOrder">
          <el-input v-model="form.shopOrder" :placeholder="$t('common.message.enter', { field: $t('common.fields.workOrderNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.label.downtimeStart')" prop="shutdownStartTime">
          <el-date-picker clearable v-model="form.shutdownStartTime" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('common.message.choose', { field: $t('common.label.downtimeStart') })"> </el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('common.label.downtimeEnd')" prop="shutdownEndTime">
          <el-date-picker clearable v-model="form.shutdownEndTime" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('common.message.choose', { field: $t('common.label.downtimeEnd') })"> </el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('mes.common.downtimeCategory')" prop="abnormalClass">
          <el-input v-model="form.abnormalClass" :placeholder="$t('common.message.enter', { field: $t('mes.common.downtimeCategory') })" />
        </el-form-item>
        <el-form-item :label="$t('common.label.downtimeReason')" prop="shutdownReason">
          <el-input v-model="form.shutdownReason" :placeholder="$t('common.message.enter', { field: $t('common.label.downtimeReason') })" />
        </el-form-item>
        <el-form-item :label="$t('mes.shopOrderReportAbnormalTime.exceptionTimeId')" prop="abnormalId">
          <el-input v-model="form.abnormalId" :placeholder="$t('common.message.enter', { field: $t('mes.shopOrderReportAbnormalTime.exceptionTimeId') })" />
        </el-form-item>
        <el-form-item :label="$t('common.label.downtime')" prop="shutdownDuration">
          <el-input v-model="form.shutdownDuration" :placeholder="$t('common.message.enter', { field: $t('common.label.downtime') })" />
        </el-form-item>
        <el-form-item :label="$t('common.label.netDowntime')" prop="effectiveShutdownDuration">
          <el-input v-model="form.effectiveShutdownDuration" :placeholder="$t('common.message.enter', { field: $t('common.label.netDowntime') })" />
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

<script setup name="ShopOrderReportAbnormalTime" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import {
  listShopOrderReportAbnormalTime,
  getShopOrderReportAbnormalTime,
  delShopOrderReportAbnormalTime,
  addShopOrderReportAbnormalTime,
  updateShopOrderReportAbnormalTime
} from '@/api/mes/shopOrderReportAbnormalTime';
import { ShopOrderReportAbnormalTimeVO, ShopOrderReportAbnormalTimeQuery, ShopOrderReportAbnormalTimeForm } from '@/api/mes/shopOrderReportAbnormalTime/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { mes_shutdown_reason } = toRefs<any>(proxy?.useDict('mes_shutdown_reason'));
const shopOrderReportAbnormalTimeList = ref<ShopOrderReportAbnormalTimeVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const shopOrderReportAbnormalTimeFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: ShopOrderReportAbnormalTimeForm = {
  id: undefined,
  reportId: undefined,
  workCenter: undefined,
  shopOrder: undefined,
  shutdownStartTime: undefined,
  shutdownEndTime: undefined,
  abnormalClass: undefined,
  abnormalType: undefined,
  shutdownReason: undefined,
  abnormalId: undefined,
  shutdownDuration: undefined,
  effectiveShutdownDuration: undefined
};
const data = reactive<PageData<ShopOrderReportAbnormalTimeForm, ShopOrderReportAbnormalTimeQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    reportId: undefined,
    workCenter: undefined,
    shopOrder: undefined,
    shutdownStartTime: undefined,
    shutdownEndTime: undefined,
    abnormalClass: undefined,
    abnormalType: undefined,
    shutdownReason: undefined,
    abnormalId: undefined,
    shutdownDuration: undefined,
    effectiveShutdownDuration: undefined,
    params: {}
  },
  rules: {
    id: [{ required: true, message: requiredFieldMessage('uniqueRecordId'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询工单报工异常时间明细列表 */
const getList = async () => {
  loading.value = true;
  const res = await listShopOrderReportAbnormalTime(queryParams.value);
  shopOrderReportAbnormalTimeList.value = res.rows;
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
  shopOrderReportAbnormalTimeFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: ShopOrderReportAbnormalTimeVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加工单报工异常时间明细';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: ShopOrderReportAbnormalTimeVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getShopOrderReportAbnormalTime(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改工单报工异常时间明细';
};

/** 提交按钮 */
const submitForm = () => {
  shopOrderReportAbnormalTimeFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateShopOrderReportAbnormalTime(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addShopOrderReportAbnormalTime(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: ShopOrderReportAbnormalTimeVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('productionDowntimeLine', _ids)).finally(() => (loading.value = false));
  await delShopOrderReportAbnormalTime(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'mes/shopOrderReportAbnormalTime/export',
    {
      ...queryParams.value
    },
    `shopOrderReportAbnormalTime_${getExportTimestamp()}.xlsx`
  );
};

onMounted(() => {
  getList();
});
</script>
