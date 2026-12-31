<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item :label="$t('common.fields.workOrderNumber')" prop="workOrderNo">
              <el-input v-model="queryParams.workOrderNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.workOrderNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.barcode')" prop="sn">
              <el-input v-model="queryParams.sn" :placeholder="$t('common.message.enter', { field: $t('common.fields.barcode') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.label.actionTime')" prop="dateTime">
              <el-date-picker clearable
                v-model="queryParams.dateTime"
                type="date"
                value-format="YYYY-MM-DD"
                :placeholder="$t('common.message.choose', { field: $t('common.label.actionTime') })"
              />
            </el-form-item>
            <el-form-item :label="$t('wms.snPrintHistory.printQuantity')" prop="printQuantity">
              <el-input v-model="queryParams.printQuantity" :placeholder="$t('common.message.enter', { field: $t('wms.snPrintHistory.printQuantity') })" clearable @keyup.enter="handleQuery" />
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
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['wms:snPrintHistory:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['wms:snPrintHistory:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['wms:snPrintHistory:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['wms:snPrintHistory:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="snPrintHistoryList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column :label="$t('common.fields.uniqueId')" align="center" prop="id" v-if="false" />
        <el-table-column :label="$t('common.fields.workOrderNumber')" align="center" prop="workOrderNo" />
        <el-table-column :label="$t('common.fields.barcode')" align="center" prop="sn" />
        <el-table-column :label="$t('common.fields.type')" align="center" prop="type" />
        <el-table-column :label="$t('common.label.actionTime')" align="center" prop="dateTime" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.dateTime, '{y}-{m}-{d}') }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('wms.snPrintHistory.printQuantity')" align="center" prop="printQuantity" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['wms:snPrintHistory:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['wms:snPrintHistory:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改SN打印历史对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="snPrintHistoryFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item :label="$t('common.fields.workOrderNumber')" prop="workOrderNo">
          <el-input v-model="form.workOrderNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.workOrderNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.barcode')" prop="sn">
          <el-input v-model="form.sn" :placeholder="$t('common.message.enter', { field: $t('common.fields.barcode') })" />
        </el-form-item>
        <el-form-item :label="$t('common.label.actionTime')" prop="dateTime">
          <el-date-picker clearable
            v-model="form.dateTime"
            type="datetime"
            value-format="YYYY-MM-DD HH:mm:ss"
            :placeholder="$t('common.message.choose', { field: $t('common.label.actionTime') })">
          </el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('wms.snPrintHistory.printQuantity')" prop="printQuantity">
          <el-input v-model="form.printQuantity" :placeholder="$t('common.message.enter', { field: $t('wms.snPrintHistory.printQuantity') })" />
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

<script setup name="SnPrintHistory" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { listSnPrintHistory, getSnPrintHistory, delSnPrintHistory, addSnPrintHistory, updateSnPrintHistory } from '@/api/wms/snPrintHistory';
import { SnPrintHistoryVO, SnPrintHistoryQuery, SnPrintHistoryForm } from '@/api/wms/snPrintHistory/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const snPrintHistoryList = ref<SnPrintHistoryVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const snPrintHistoryFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: SnPrintHistoryForm = {
  id: undefined,
  workOrderNo: undefined,
  sn: undefined,
  type: undefined,
  dateTime: undefined,
  printQuantity: undefined,
}
const data = reactive<PageData<SnPrintHistoryForm, SnPrintHistoryQuery>>({
  form: {...initFormData},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    workOrderNo: undefined,
    sn: undefined,
    type: undefined,
    dateTime: undefined,
    printQuantity: undefined,
    params: {
    }
  },
  rules: {
    id: [
      { required: true, message: requiredFieldMessage('uniqueId'), trigger: "blur" }
    ],
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询SN打印历史列表 */
const getList = async () => {
  loading.value = true;
  const res = await listSnPrintHistory(queryParams.value);
  snPrintHistoryList.value = res.rows;
  total.value = res.total;
  loading.value = false;
}

/** 取消按钮 */
const cancel = () => {
  reset();
  dialog.visible = false;
}

/** 表单重置 */
const reset = () => {
  form.value = {...initFormData};
  snPrintHistoryFormRef.value?.resetFields();
}

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value?.resetFields();
  handleQuery();
}

/** 多选框选中数据 */
const handleSelectionChange = (selection: SnPrintHistoryVO[]) => {
  ids.value = selection.map(item => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
}

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = "添加SN打印历史";
}

/** 修改按钮操作 */
const handleUpdate = async (row?: SnPrintHistoryVO) => {
  reset();
  const _id = row?.id || ids.value[0]
  const res = await getSnPrintHistory(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = "修改SN打印历史";
}

/** 提交按钮 */
const submitForm = () => {
  snPrintHistoryFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateSnPrintHistory(form.value).finally(() =>  buttonLoading.value = false);
      } else {
        await addSnPrintHistory(form.value).finally(() =>  buttonLoading.value = false);
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
}

/** 删除按钮操作 */
const handleDelete = async (row?: SnPrintHistoryVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('serialPrintHistory', _ids)).finally(() => loading.value = false);
  await delSnPrintHistory(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
}

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download('wms/snPrintHistory/export', {
    ...queryParams.value
  }, `snPrintHistory_${getExportTimestamp()}.xlsx`)
}

onMounted(() => {
  getList();
});
</script>
