<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item :label="$t('common.fields.workCenter')" prop="workCenter">
              <el-input v-model="queryParams.workCenter" :placeholder="$t('common.message.enter', { field: $t('common.fields.workCenterLine') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.workOrderNumber')" prop="shopOrder">
              <el-input v-model="queryParams.shopOrder" :placeholder="$t('common.message.enter', { field: $t('common.fields.workOrderLine') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.label.downtimeStart')" prop="shutdownStartTime">
              <el-date-picker clearable v-model="queryParams.shutdownStartTime" type="date" value-format="YYYY-MM-DD" :placeholder="$t('common.message.choose', { field: $t('common.label.downtimeStart') })" />
            </el-form-item>
            <el-form-item :label="$t('common.label.downtimeEnd')" prop="shutdownEndTime">
              <el-date-picker clearable v-model="queryParams.shutdownEndTime" type="date" value-format="YYYY-MM-DD" :placeholder="$t('common.message.choose', { field: $t('common.label.downtimeEnd') })" />
            </el-form-item>
            <el-form-item :label="$t('mes.common.downtimeCategory')" prop="abnormalClass">
              <el-select v-model="queryParams.abnormalClass" clearable :placeholder="$t('common.message.choose', { field: $t('mes.common.downtimeCategory') })">
                <el-option v-for="item in mes_abnormal_class" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
            <el-form-item :label="$t('mes.common.downtimeType')" prop="abnormalType">
              <el-select v-model="queryParams.abnormalType" clearable :placeholder="$t('common.message.choose', { field: $t('mes.common.downtimeType') })">
                <el-option v-for="item in mes_abnormal_type" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
            <el-form-item :label="$t('common.label.downtimeReason')" prop="shutdownReason">
              <el-select v-model="queryParams.shutdownReason" clearable :placeholder="$t('common.message.choose', { field: $t('common.label.downtimeReason') })">
                <el-option v-for="item in queryShutdownReasonOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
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
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['mes:workCenterAbnormalTimeRecord:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['mes:workCenterAbnormalTimeRecord:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['mes:workCenterAbnormalTimeRecord:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['mes:workCenterAbnormalTimeRecord:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" border :data="workCenterAbnormalTimeRecordList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column :label="$t('common.fields.workCenter')" align="center" prop="workCenter" />
        <el-table-column :label="$t('common.fields.workOrderNumber')" align="center" prop="shopOrder" />
        <el-table-column :label="$t('common.label.downtimeStart')" align="center" prop="shutdownStartTime" width="180"></el-table-column>
        <el-table-column :label="$t('common.label.downtimeEnd')" align="center" prop="shutdownEndTime" width="180"></el-table-column>
        <el-table-column :label="$t('mes.common.downtimeCategory')" align="center" prop="abnormalClass">
          <template #default="scope">
            <dict-tag :options="mes_abnormal_class" :value="scope.row.abnormalClass" />
          </template>
        </el-table-column>
        <el-table-column :label="$t('mes.common.downtimeType')" align="center" prop="abnormalType">
          <template #default="scope">
            <dict-tag :options="mes_abnormal_type" :value="scope.row.abnormalType" />
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.label.downtimeReason')" align="center" prop="shutdownReason">
          <template #default="scope">
            <dict-tag :options="mes_shutdown_reason" :value="scope.row.shutdownReason" />
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.label.operations')" align="center" fixed="right" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['mes:workCenterAbnormalTimeRecord:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['mes:workCenterAbnormalTimeRecord:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改产线异常时间登记对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="workCenterAbnormalTimeRecordFormRef" :model="form" :rules="rules" label-width="auto">
        <el-form-item :label="$t('common.fields.workCenterLine')" prop="workCenterBo">
          <el-input v-model="form.workCenterBo" :placeholder="$t('common.message.enter', { field: $t('common.fields.workCenterLine') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.workOrderLine')" prop="shopOrderBo">
          <el-input v-model="form.shopOrderBo" :placeholder="$t('common.message.enter', { field: $t('common.fields.workOrderLine') })" />
        </el-form-item>
        <el-form-item :label="$t('mes.workCenterAbnormalTimeRecord.shiftStartDate')" prop="productionShiftStartDate">
          <el-date-picker clearable v-model="form.productionShiftStartDate" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('common.message.choose', { field: $t('mes.workCenterAbnormalTimeRecord.shiftStartDate') })"></el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('common.label.downtimeStart')" prop="shutdownStartTime">
          <el-date-picker clearable v-model="form.shutdownStartTime" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('common.message.choose', { field: $t('common.label.downtimeStart') })"></el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('common.label.downtimeEnd')" prop="shutdownEndTime">
          <el-date-picker clearable v-model="form.shutdownEndTime" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('common.message.choose', { field: $t('common.label.downtimeEnd') })"></el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('mes.common.downtimeCategory')" prop="abnormalClass">
          <el-select v-model="form.abnormalClass" clearable :placeholder="$t('common.message.choose', { field: $t('mes.common.downtimeCategory') })">
            <el-option v-for="item in mes_abnormal_class" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('mes.common.downtimeType')" prop="abnormalType">
          <el-select v-model="form.abnormalType" clearable :placeholder="$t('common.message.choose', { field: $t('mes.common.downtimeType') })">
            <el-option v-for="item in mes_abnormal_type" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('common.label.downtimeReason')" prop="shutdownReason">
          <el-select v-model="form.shutdownReason" clearable :placeholder="$t('common.message.choose', { field: $t('common.label.downtimeReason') })">
            <el-option v-for="item in formShutdownReasonOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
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

<script setup name="WorkCenterAbnormalTimeRecord" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateDialogTitle, translateMessage } from '@/utils/i18n';
import { addWorkCenterAbnormalTimeRecord, delWorkCenterAbnormalTimeRecord, getWorkCenterAbnormalTimeRecord, listWorkCenterAbnormalTimeRecord, updateWorkCenterAbnormalTimeRecord } from '@/api/mes/workCenterAbnormalTimeRecord';
import { WorkCenterAbnormalTimeRecordForm, WorkCenterAbnormalTimeRecordQuery, WorkCenterAbnormalTimeRecordVO } from '@/api/mes/workCenterAbnormalTimeRecord/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { mes_abnormal_class, mes_abnormal_type, mes_shutdown_reason } = toRefs<any>(proxy?.useDict('mes_abnormal_class', 'mes_abnormal_type', 'mes_shutdown_reason'));

const workCenterAbnormalTimeRecordList = ref<WorkCenterAbnormalTimeRecordVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const workCenterAbnormalTimeRecordFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: WorkCenterAbnormalTimeRecordForm = {
  id: undefined,
  workCenterBo: undefined,
  shopOrderBo: undefined,
  productionShiftStartDate: undefined,
  shutdownStartTime: undefined,
  shutdownEndTime: undefined,
  abnormalClass: undefined,
  abnormalType: undefined,
  shutdownReason: undefined
};
const data = reactive<PageData<WorkCenterAbnormalTimeRecordForm, WorkCenterAbnormalTimeRecordQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    workCenterBo: undefined,
    shopOrderBo: undefined,
    productionShiftStartDate: undefined,
    shutdownStartTime: undefined,
    shutdownEndTime: undefined,
    abnormalClass: undefined,
    abnormalType: undefined,
    shutdownReason: undefined,
    params: {}
  },
  rules: {
    id: [{ required: true, message: requiredFieldMessage('uniqueRecordId'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 停机原因字典通过 parentDictValue 关联停机类型编码。 */
const filterShutdownReasons = (parentType: unknown) => {
  const parent = String(parentType ?? '').trim();
  if (!parent) return [];
  return (mes_shutdown_reason.value || []).filter((item: DictDataOption) => String(item.parentDictValue ?? '').trim() === parent);
};
const queryShutdownReasonOptions = computed(() => filterShutdownReasons(queryParams.value.abnormalType));
const formShutdownReasonOptions = computed(() => filterShutdownReasons(form.value.abnormalType));

watch(
  () => queryParams.value.abnormalType,
  () => {
    if (queryParams.value.shutdownReason && !queryShutdownReasonOptions.value.some((item) => item.value === queryParams.value.shutdownReason)) {
      queryParams.value.shutdownReason = undefined;
    }
  }
);
watch(
  () => form.value.abnormalType,
  () => {
    if (form.value.shutdownReason && !formShutdownReasonOptions.value.some((item) => item.value === form.value.shutdownReason)) {
      form.value.shutdownReason = undefined;
    }
  }
);

/** 查询产线异常时间登记列表 */
const getList = async () => {
  loading.value = true;
  const res = await listWorkCenterAbnormalTimeRecord(queryParams.value);
  workCenterAbnormalTimeRecordList.value = res.rows;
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
  workCenterAbnormalTimeRecordFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: WorkCenterAbnormalTimeRecordVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加产线异常时间登记';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: WorkCenterAbnormalTimeRecordVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getWorkCenterAbnormalTimeRecord(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改产线异常时间登记';
};

/** 提交按钮 */
const submitForm = () => {
  workCenterAbnormalTimeRecordFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateWorkCenterAbnormalTimeRecord(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addWorkCenterAbnormalTimeRecord(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: WorkCenterAbnormalTimeRecordVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('lineDowntimeRecord', _ids)).finally(() => (loading.value = false));
  await delWorkCenterAbnormalTimeRecord(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'mes/workCenterAbnormalTimeRecord/export',
    {
      ...queryParams.value
    },
    `workCenterAbnormalTimeRecord_${getExportTimestamp()}.xlsx`
  );
};

onMounted(() => {
  getList();
});
</script>
