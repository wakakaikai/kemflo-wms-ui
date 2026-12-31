<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item :label="$t('common.fields.inspectionOrderNumber')" prop="checkNo">
              <el-input v-model="queryParams.checkNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.inspectionOrderNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.receiptNumber')" prop="receiptOrderNo">
              <el-input v-model="queryParams.receiptOrderNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.receiptNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.workOrderNumber')" prop="shopOrder">
              <el-input v-model="queryParams.shopOrder" :placeholder="$t('common.message.enter', { field: $t('common.fields.workOrderNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.material')" prop="item">
              <el-input v-model="queryParams.item" :placeholder="$t('common.message.enter', { field: $t('common.fields.material') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.materialDescription')" prop="itemDesc">
              <el-input v-model="queryParams.itemDesc" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialDescription') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('wms.recCheck.firstBarcode')" prop="startSfc">
              <el-input v-model="queryParams.startSfc" :placeholder="$t('common.message.enter', { field: $t('wms.recCheck.firstBarcode') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('wms.recCheck.lastBarcode')" prop="endSfc">
              <el-input v-model="queryParams.endSfc" :placeholder="$t('common.message.enter', { field: $t('wms.recCheck.lastBarcode') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.qualityInspector')" prop="checkUser">
              <el-input v-model="queryParams.checkUser" :placeholder="$t('common.message.enter', { field: $t('common.fields.qualityInspector') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.qualityInspectionTime')" prop="checkTime">
              <el-date-picker v-model="queryParams.checkTime" clearable type="date" value-format="YYYY-MM-DD" :placeholder="$t('common.message.choose', { field: $t('common.fields.qualityInspectionTime') })" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.qualityInspectionResult')" prop="result">
              <DictRadio v-model="queryParams.result" :radio-data="wms_check_result" :show-all="'all'" size="small" @change="handleQuery"></DictRadio>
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
            <el-button v-hasPermi="['wms:recCheck:add']" type="primary" plain icon="Plus" @click="handleAdd">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['wms:recCheck:edit']" type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['wms:recCheck:remove']" type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['wms:recCheck:export']" type="warning" plain icon="Download" @click="handleExport">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" :columns="columns" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table :key="tableKey" v-loading="loading" :data="recCheckList" row-key="id" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column v-if="columns[0].visible" :label="$t('common.fields.inspectionOrderNumber')" align="center" prop="checkNo">
          <template #default="scope">
            <router-link :to="'/wms/check/checkDetail/index/' + scope.row.checkNo" class="link-type">
              <span>{{ scope.row.checkNo }}</span>
            </router-link>
          </template>
        </el-table-column>
        <el-table-column v-if="columns[1].visible" :label="$t('common.fields.receiptNumber')" align="center" prop="receiptOrderNo" />
        <el-table-column v-if="columns[2].visible" :label="$t('common.fields.workOrderNumber')" align="center" prop="shopOrder" />
        <el-table-column v-if="columns[3].visible" :label="$t('common.fields.material')" align="center" prop="item" />
        <el-table-column v-if="columns[4].visible" :label="$t('common.fields.materialDescription')" align="center" prop="itemDesc" show-overflow-tooltip />
        <el-table-column v-if="columns[5].visible" :label="$t('wms.recCheck.firstBarcode')" align="center" prop="startSfc" />
        <el-table-column v-if="columns[6].visible" :label="$t('wms.recCheck.lastBarcode')" align="center" prop="endSfc" />
        <el-table-column v-if="columns[7].visible" :label="$t('common.fields.qualityInspector')" align="center" prop="checkUser" />
        <el-table-column v-if="columns[8].visible" :label="$t('common.fields.qualityInspectionTime')" align="center" prop="checkTime">
          <template #default="scope">
            <span>{{ parseTime(scope.row.checkTime, '{y}-{m}-{d}') }}</span>
          </template>
        </el-table-column>
        <el-table-column v-if="columns[9].visible" :label="$t('common.label.inspectedQuantity')" align="center" prop="checkQuantity" />
        <el-table-column v-if="columns[10].visible" :label="$t('common.fields.sampleQuantity')" align="center" prop="samplingQuantity" />
        <el-table-column v-if="columns[11].visible" :label="$t('common.fields.qualityInspectionResult')" align="center" prop="result">
          <template #default="scope">
            <dict-tag :options="wms_check_result" :value="scope.row.result" />
          </template>
        </el-table-column>
        <el-table-column v-if="columns[12].visible" :label="$t('common.label.remark')" align="center" prop="remark" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button v-hasPermi="['wms:recCheck:edit']" link type="primary" icon="Edit" @click="handleUpdate(scope.row)"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button v-hasPermi="['wms:recCheck:remove']" link type="primary" icon="Delete" @click="handleDelete(scope.row)"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>
    <!-- 添加或修改收货检验单对话框 -->
    <el-dialog v-model="dialog.visible" :title="translateDialogTitle(dialog.title)" width="700px" append-to-body>
      <el-form ref="recCheckFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item :label="$t('common.fields.inspectionOrderNumber')" prop="checkNo">
          <el-input v-model="form.checkNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.inspectionOrderNumber') })" :disabled="!!form.id" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.receiptNumber')" prop="receiptOrderNo">
          <el-input v-model="form.receiptOrderNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.receiptNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.workOrderNumber')" prop="shopOrder">
          <el-input v-model="form.shopOrder" :placeholder="$t('common.message.enter', { field: $t('common.fields.workOrderNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.material')" prop="item">
          <el-input v-model="form.item" :placeholder="$t('common.message.choose', { field: $t('common.fields.material') })" readonly>
            <template #append>
              <el-button icon="Search" @click="showItemDialog" />
            </template>
          </el-input>
        </el-form-item>
        <el-form-item :label="$t('common.fields.materialDescription')" prop="itemDesc">
          <el-input v-model="form.itemDesc" :placeholder="$t('wms.auto.broughtOutByMaterial_735f10')" disabled />
        </el-form-item>
        <el-form-item :label="$t('wms.recCheck.firstBarcode')" prop="startSfc">
          <el-input v-model="form.startSfc" :placeholder="$t('common.message.enter', { field: $t('wms.recCheck.firstBarcode') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.recCheck.lastBarcode')" prop="endSfc">
          <el-input v-model="form.endSfc" :placeholder="$t('common.message.enter', { field: $t('wms.recCheck.lastBarcode') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.qualityInspector')" prop="checkUser">
          <el-input v-model="form.checkUser" :placeholder="$t('common.message.enter', { field: $t('common.fields.qualityInspector') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.qualityInspectionTime')" prop="checkTime">
          <el-date-picker v-model="form.checkTime" clearable type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('common.message.choose', { field: $t('common.fields.qualityInspectionTime') })" style="min-width: 50%" />
        </el-form-item>
        <el-form-item :label="$t('common.label.inspectedQuantity')" prop="checkQuantity">
          <el-input-number v-model="form.checkQuantity" :min="0" controls-position="right" :placeholder="$t('common.message.enter', { field: $t('common.fields.inspectionLotQuantity') })" style="min-width: 50%" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.sampleQuantity')" prop="samplingQuantity">
          <el-input-number v-model="form.samplingQuantity" :min="0" controls-position="right" :placeholder="$t('common.message.enter', { field: $t('common.fields.sampleQuantity') })" style="min-width: 50%" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.qualityInspectionResult')" prop="result">
          <el-radio-group v-model="form.result">
            <el-radio v-for="dict in wms_check_result" :key="dict.value" :value="dict.value">{{ dict.label }}</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item :label="$t('common.label.remark')" prop="remark">
          <el-input v-model="form.remark" type="textarea" :placeholder="$t('common.message.enter', { field: $t('common.fields.remark') })" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancel">{{ $t('common.action.cancel') }}</el-button>
          <el-button :loading="buttonLoading" type="primary" @click="submitForm">{{ $t('common.action.confirm') }}</el-button>
        </div>
      </template>
    </el-dialog>
    <ItemDialog ref="itemDialogRef" @item-select-call-back="itemSelectCallBack" />
  </div>
</template>

<script setup name="RecCheck" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { listRecCheck, getRecCheck, delRecCheck, addRecCheck, updateRecCheck } from '@/api/wms/recCheck';
import { RecCheckVO, RecCheckQuery, RecCheckForm } from '@/api/wms/recCheck/types';
import ItemDialog from '@/views/wms/item/components/itemDialog.vue';
import { ref } from 'vue';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { wms_check_result } = toRefs<any>(proxy?.useDict('wms_check_result'));
const tableKey = ref(1);
// 创建响应式数组对象
const columns = ref<FieldOption[]>([
  { key: 1, label: translateMessage('common.fields.inspectionOrderNumber'), visible: true },
  { key: 2, label: translateMessage('common.fields.receiptNumber'), visible: true },
  { key: 3, label: translateMessage('common.fields.workOrderNumber'), visible: true },
  { key: 4, label: translateMessage('common.entity.material'), visible: true },
  { key: 5, label: translateMessage('common.fields.materialDescription'), visible: true },
  { key: 6, label: translateMessage('wms.recCheck.firstBarcode'), visible: true },
  { key: 7, label: translateMessage('wms.recCheck.lastBarcode'), visible: true },
  { key: 8, label: translateMessage('common.fields.qualityInspector'), visible: true },
  { key: 9, label: translateMessage('common.fields.qualityInspectionTime'), visible: true },
  { key: 10, label: translateMessage('common.label.inspectedQuantity'), visible: true },
  { key: 11, label: translateMessage('common.fields.sampleQuantity'), visible: true },
  { key: 12, label: translateMessage('common.fields.qualityInspectionResult'), visible: true },
  { key: 13, label: translateMessage('common.fields.remark'), visible: true }
]);
watch(
  columns,
  () => {
    tableKey.value = tableKey.value + 1;
  },
  { immediate: true }
);
const recCheckList = ref<RecCheckVO[]>([]);

const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const recCheckFormRef = ref<ElFormInstance>();
const itemDialogRef = ref<InstanceType<typeof ItemDialog>>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: RecCheckForm = {
  id: undefined,
  checkNo: undefined,
  receiptOrderNo: undefined,
  shopOrder: undefined,
  item: undefined,
  itemDesc: undefined,
  startSfc: undefined,
  endSfc: undefined,
  checkUser: undefined,
  checkTime: undefined,
  checkQuantity: undefined,
  samplingQuantity: undefined,
  result: null,
  remark: undefined
};
const data = reactive<PageData<RecCheckForm, RecCheckQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    checkNo: undefined,
    receiptOrderNo: undefined,
    shopOrder: undefined,
    item: undefined,
    itemDesc: undefined,
    startSfc: undefined,
    endSfc: undefined,
    checkUser: undefined,
    checkTime: undefined,
    checkQuantity: undefined,
    samplingQuantity: undefined,
    result: null,
    params: {}
  },
  rules: {
    id: [{ required: true, message: requiredFieldMessage('uniqueId'), trigger: 'blur' }],
    checkNo: [{ required: true, message: requiredFieldMessage('inspectionOrderNumber'), trigger: 'blur' }],
    receiptOrderNo: [{ required: true, message: requiredFieldMessage('receiptNumber'), trigger: 'blur' }],
    shopOrder: [{ required: true, message: requiredFieldMessage('workOrderNumber'), trigger: 'blur' }],
    item: [{ required: true, message: requiredFieldMessage('material'), trigger: 'blur' }],
    itemDesc: [{ required: true, message: requiredFieldMessage('materialDescription'), trigger: 'blur' }],
    checkUser: [{ required: true, message: requiredFieldMessage('qualityInspector'), trigger: 'blur' }],
    checkTime: [{ required: true, message: requiredFieldMessage('qualityInspectionTime'), trigger: 'blur' }],
    checkQuantity: [{ required: true, message: requiredFieldMessage('inspectionLotQuantity'), trigger: 'blur' }],
    samplingQuantity: [{ required: true, message: requiredFieldMessage('sampleQuantity'), trigger: 'blur' }],
    result: [{ required: true, message: requiredFieldMessage('qualityInspectionResult'), trigger: 'change' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询收货检验单列表 */
const getList = async () => {
  loading.value = true;
  const res = await listRecCheck(queryParams.value);
  recCheckList.value = res.rows;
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
  recCheckFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: RecCheckVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加收货检验单';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: RecCheckVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getRecCheck(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改收货检验单';
};

/** 提交按钮 */
const submitForm = () => {
  recCheckFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateRecCheck(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addRecCheck(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: RecCheckVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('receiptInspection', _ids)).finally(() => (loading.value = false));
  await delRecCheck(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'wms/recCheck/export',
    {
      ...queryParams.value
    },
    `recCheck_${getExportTimestamp()}.xlsx`
  );
};

/** 显示物料选择对话框 */
const showItemDialog = () => {
  itemDialogRef.value?.openDialog();
  itemDialogRef.value?.handleQuery();
};

/** 物料选择回调 */
const itemSelectCallBack = (record: any) => {
  form.value.item = record.item;
  form.value.itemDesc = record.itemDesc;
  recCheckFormRef.value?.clearValidate(['item', 'itemDesc']);
};

onMounted(() => {
  getList();
});
</script>
