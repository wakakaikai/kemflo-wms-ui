<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item :label="$t('common.fields.packingNumber')" prop="packingCode">
              <el-input v-model="queryParams.packingCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.packingNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.palletNumber')" prop="palletCode">
              <el-input v-model="queryParams.palletCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.palletNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.workOrderNumber')" prop="workOrderNo">
              <el-input v-model="queryParams.workOrderNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.workOrderNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.itemNumber')" prop="item">
              <el-input v-model="queryParams.item" :placeholder="$t('common.message.enter', { field: $t('common.fields.itemNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.materialDocumentNumber')" prop="materialOrderNo">
              <el-input v-model="queryParams.materialOrderNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialDocumentNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.materialDocumentItem')" prop="materialItem">
              <el-input v-model="queryParams.materialItem" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialDocumentItem') })" clearable @keyup.enter="handleQuery" />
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
            <el-button v-hasPermi="['wms:packingDetail:add']" type="primary" plain icon="Plus" @click="handleAdd">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['wms:packingDetail:edit']" type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['wms:packingDetail:remove']" type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['wms:packingDetail:export']" type="warning" plain icon="Download" @click="handleExport">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="packingDetailList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column :label="$t('common.fields.packingNumber')" align="center" prop="packingCode" width="150" />
        <el-table-column :label="$t('common.fields.palletNumber')" align="center" prop="palletCode" />
        <el-table-column :label="$t('common.fields.workOrderNumber')" align="center" prop="workOrderNo" />
        <el-table-column :label="$t('common.fields.labelCode')" align="center" width="130" prop="sn" />
        <el-table-column :label="$t('common.fields.itemNumber')" align="center" prop="item" />
        <el-table-column :label="$t('common.fields.quantity')" align="center" prop="packingQty" />
        <el-table-column :label="$t('common.fields.materialDocumentNumber')" align="center" prop="materialOrderNo" />
        <el-table-column :label="$t('common.fields.materialDocumentItem')" align="center" prop="materialItem" />
<!--        <el-table-column label="备注" align="center" prop="remark" />-->
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button v-hasPermi="['wms:packingDetail:edit']" link type="primary" icon="Edit" @click="handleUpdate(scope.row)"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button v-hasPermi="['wms:packingDetail:remove']" link type="primary" icon="Delete" @click="handleDelete(scope.row)"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>
    <!-- 添加或修改打包明细对话框 -->
    <el-dialog v-model="dialog.visible" :title="translateDialogTitle(dialog.title)" width="500px" append-to-body>
      <el-form ref="packingDetailFormRef" :model="form" :rules="rules" label-width="auto">
        <el-form-item :label="$t('common.fields.packingNumber')" prop="packingCode">
          <el-input v-model="form.packingCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.packingNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.palletNumber')" prop="palletCode">
          <el-input v-model="form.palletCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.palletNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.workOrderNumber')" prop="workOrderNo">
          <el-input v-model="form.workOrderNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.workOrderNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.itemNumber')" prop="item">
          <el-input v-model="form.item" :placeholder="$t('common.message.enter', { field: $t('common.fields.itemNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.packingQuantity')" prop="packingQty">
          <el-input v-model="form.packingQty" :placeholder="$t('common.message.enter', { field: $t('common.fields.quantity') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.materialDocumentNumber')" prop="materialOrderNo">
          <el-input v-model="form.materialOrderNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialDocumentNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.materialDocumentItem')" prop="materialItem">
          <el-input v-model="form.materialItem" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialDocumentItem') })" />
        </el-form-item>
<!--        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" placeholder="请输入内容" />
        </el-form-item>-->
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancel">{{ $t('common.action.cancel') }}</el-button>
          <el-button :loading="buttonLoading" type="primary" @click="submitForm">{{ $t('common.action.confirm') }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="PackingDetail" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { listPackingDetail, getPackingDetail, delPackingDetail, addPackingDetail, updatePackingDetail } from '@/api/wms/packingDetail';
import { PackingDetailVO, PackingDetailQuery, PackingDetailForm } from '@/api/wms/packingDetail/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const packingDetailList = ref<PackingDetailVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const packingDetailFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: PackingDetailForm = {
  id: undefined,
  packingCode: undefined,
  palletCode: undefined,
  workOrderNo: undefined,
  item: undefined,
  packingQty: undefined,
  materialOrderNo: undefined,
  materialItem: undefined,
  remark: undefined
};
const data = reactive<PageData<PackingDetailForm, PackingDetailQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    packingCode: undefined,
    palletCode: undefined,
    workOrderNo: undefined,
    item: undefined,
    packingQty: undefined,
    materialOrderNo: undefined,
    materialItem: undefined,
    params: {}
  },
  rules: {
    id: [{ required: true, message: requiredFieldMessage('uniqueId'), trigger: 'blur' }],
    packingCode: [{ required: true, message: requiredFieldMessage('packingNumber'), trigger: 'blur' }],
    palletCode: [{ required: true, message: requiredFieldMessage('palletNumber'), trigger: 'blur' }],
    workOrderNo: [{ required: true, message: requiredFieldMessage('workOrderNumber'), trigger: 'blur' }],
    item: [{ required: true, message: requiredFieldMessage('itemNumber'), trigger: 'blur' }],
    packingQty: [{ required: true, message: requiredFieldMessage('packingQuantity'), trigger: 'blur' }],
    // materialOrderNo: [{ required: true, message: requiredFieldMessage('materialDocumentNumber'), trigger: 'blur' }],
    // materialItem: [{ required: true, message: requiredFieldMessage('materialDocumentItem'), trigger: 'blur' }],
    // remark: [{ required: true, message: requiredFieldMessage('remark'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询打包明细列表 */
const getList = async () => {
  loading.value = true;
  const res = await listPackingDetail(queryParams.value);
  packingDetailList.value = res.rows;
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
  packingDetailFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: PackingDetailVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加打包明细';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: PackingDetailVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getPackingDetail(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改打包明细';
};

/** 提交按钮 */
const submitForm = () => {
  packingDetailFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updatePackingDetail(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addPackingDetail(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: PackingDetailVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('packingLine', _ids)).finally(() => (loading.value = false));
  await delPackingDetail(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'wms/packingDetail/export',
    {
      ...queryParams.value
    },
    `packingDetail_${getExportTimestamp()}.xlsx`
  );
};

onMounted(() => {
  getList();
});
</script>
