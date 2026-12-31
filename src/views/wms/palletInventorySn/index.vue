<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item :label="$t('common.fields.palletNumber')" prop="palletCode">
              <el-input v-model="queryParams.palletCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.palletNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.workOrderNumber')" prop="orderNo">
              <el-input v-model="queryParams.orderNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.workOrderNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.barcode')" prop="sn">
              <el-input v-model="queryParams.sn" :placeholder="$t('common.message.enter', { field: $t('common.fields.barcode') })" clearable @keyup.enter="handleQuery" />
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
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['wms:palletInventorySn:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['wms:palletInventorySn:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['wms:palletInventorySn:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['wms:palletInventorySn:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="palletInventorySnList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
<!--        <el-table-column label="唯一ID" align="center" prop="id" v-if="true" />-->
        <el-table-column :label="$t('common.fields.palletNumber')" align="center" prop="palletCode" />
        <el-table-column :label="$t('common.fields.workOrderNumber')" align="center" prop="orderNo" />
        <el-table-column :label="$t('common.fields.barcode')" align="center" prop="sn" />
        <el-table-column :label="$t('common.fields.quantity')" align="center" prop="quantity" />
        <el-table-column :label="$t('common.fields.unit')" align="center" prop="unit" />
        <el-table-column :label="$t('common.fields.productionDate')" align="center" prop="productDate" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.productDate, '{y}-{m}-{d}') }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.label.remark')" align="center" prop="remark" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['wms:palletInventorySn:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['wms:palletInventorySn:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改栈板SN库存明细对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="palletInventorySnFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item :label="$t('common.fields.palletNumber')" prop="palletCode">
          <el-input v-model="form.palletCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.palletNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.workOrderNumber')" prop="orderNo">
          <el-input v-model="form.orderNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.workOrderNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.barcode')" prop="sn">
          <el-input v-model="form.sn" :placeholder="$t('common.message.enter', { field: $t('common.fields.barcode') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.quantity')" prop="quantity">
          <el-input v-model="form.quantity" :placeholder="$t('common.message.enter', { field: $t('common.fields.quantity') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.unit')" prop="unit">
          <el-input v-model="form.unit" :placeholder="$t('common.message.enter', { field: $t('common.fields.unit') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.productionDate')" prop="productDate">
          <el-date-picker clearable
            v-model="form.productDate"
            type="datetime"
            value-format="YYYY-MM-DD HH:mm:ss"
            :placeholder="$t('common.message.choose', { field: $t('common.fields.productionDate') })">
          </el-date-picker>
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

<script setup name="PalletInventorySn" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { listPalletInventorySn, getPalletInventorySn, delPalletInventorySn, addPalletInventorySn, updatePalletInventorySn } from '@/api/wms/palletInventorySn';
import { PalletInventorySnVO, PalletInventorySnQuery, PalletInventorySnForm } from '@/api/wms/palletInventorySn/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const palletInventorySnList = ref<PalletInventorySnVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const palletInventorySnFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: PalletInventorySnForm = {
  id: undefined,
  palletCode: undefined,
  orderNo: undefined,
  sn: undefined,
  quantity: undefined,
  unit: undefined,
  productDate: undefined,
  remark: undefined
}
const data = reactive<PageData<PalletInventorySnForm, PalletInventorySnQuery>>({
  form: {...initFormData},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    palletCode: undefined,
    orderNo: undefined,
    sn: undefined,
    quantity: undefined,
    unit: undefined,
    productDate: undefined,
    params: {
    }
  },
  rules: {
    id: [
      { required: true, message: requiredFieldMessage('uniqueId'), trigger: "blur" }
    ],
    palletCode: [
      { required: true, message: requiredFieldMessage('palletNumber'), trigger: "blur" }
    ],
    orderNo: [
      { required: true, message: requiredFieldMessage('workOrderNumber'), trigger: "blur" }
    ],
    sn: [
      { required: true, message: requiredFieldMessage('barcode'), trigger: "blur" }
    ],
    quantity: [
      { required: true, message: requiredFieldMessage('quantity'), trigger: "blur" }
    ],
    unit: [
      { required: true, message: requiredFieldMessage('unit'), trigger: "blur" }
    ],
    productDate: [
      { required: true, message: requiredFieldMessage('productionDate'), trigger: "blur" }
    ],
    remark: [
      { required: true, message: requiredFieldMessage('remark'), trigger: "blur" }
    ]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询栈板SN库存明细列表 */
const getList = async () => {
  loading.value = true;
  const res = await listPalletInventorySn(queryParams.value);
  palletInventorySnList.value = res.rows;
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
  palletInventorySnFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: PalletInventorySnVO[]) => {
  ids.value = selection.map(item => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
}

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = "添加栈板SN库存明细";
}

/** 修改按钮操作 */
const handleUpdate = async (row?: PalletInventorySnVO) => {
  reset();
  const _id = row?.id || ids.value[0]
  const res = await getPalletInventorySn(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = "修改栈板SN库存明细";
}

/** 提交按钮 */
const submitForm = () => {
  palletInventorySnFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updatePalletInventorySn(form.value).finally(() =>  buttonLoading.value = false);
      } else {
        await addPalletInventorySn(form.value).finally(() =>  buttonLoading.value = false);
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
}

/** 删除按钮操作 */
const handleDelete = async (row?: PalletInventorySnVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('palletSnStockDetail', _ids)).finally(() => loading.value = false);
  await delPalletInventorySn(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
}

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download('wms/palletInventorySn/export', {
    ...queryParams.value
  }, `palletInventorySn_${getExportTimestamp()}.xlsx`)
}

onMounted(() => {
  getList();
});
</script>
