<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item :label="$t('common.fields.palletNumberAlt')" prop="palletNo">
              <el-input v-model="queryParams.palletNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.palletNumberAlt') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.material')" prop="item">
              <el-input v-model="queryParams.item" :placeholder="$t('common.message.enter', { field: $t('common.fields.material') })" clearable @keyup.enter="handleQuery" />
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
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['mes:pallet:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['mes:pallet:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['mes:pallet:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['mes:pallet:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" :columns="columns"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="palletList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column v-if="columns[0].visible" :label="$t('common.fields.palletNumberAlt')" align="center" prop="palletNo" />
        <!--        <el-table-column label="状态" align="center" prop="status" />
        <el-table-column label="业务类型" align="center" prop="businessType" />-->
        <el-table-column v-if="columns[1].visible" :label="$t('common.fields.productionDate')" align="center" prop="productTime" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.productTime, '{y}-{m}-{d}') }}</span>
          </template>
        </el-table-column>
        <el-table-column v-if="columns[2].visible" :label="$t('mes.auto.netWeightOfPallet_7fb542')" align="center" prop="palletNetWeight" />
        <el-table-column v-if="columns[3].visible" :label="$t('mes.auto.palletGrossWeight_a68bbc')" align="center" prop="palletGrossWeight" />
        <el-table-column v-if="columns[4].visible" :label="$t('common.label.palletizedQuantity')" align="center" prop="palletNumber" />
        <el-table-column v-if="columns[5].visible" :label="$t('common.label.customerPo')" align="center" prop="customerPo" />
        <el-table-column v-if="columns[6].visible" :label="$t('common.fields.material')" align="center" prop="item" />
        <el-table-column v-if="columns[7].visible" :label="$t('common.fields.createdBy')" align="center" prop="creator" />
        <el-table-column v-if="columns[8].visible" :label="$t('common.label.createdAt')" align="center" prop="createTime" />
        <el-table-column v-if="columns[9].visible" :label="$t('common.fields.updatedBy')" align="center" prop="updater" />
        <el-table-column v-if="columns[10].visible" :label="$t('common.label.updatedAt')" align="center" prop="modifyTime" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['mes:pallet:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['mes:pallet:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改MES栈板对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="palletFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item :label="$t('common.fields.palletNumberAlt')" prop="palletNo">
          <el-input v-model="form.palletNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.palletNumberAlt') })" />
        </el-form-item>
        <el-form-item :label="$t('mes.auto.palletOuterBox_6b7159')" prop="palletLevel">
          <el-input v-model="form.palletLevel" :placeholder="$t('mes.auto.pleaseEnterPalletOuter_cca81c')" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.batchNumber')" prop="batchId">
          <el-input v-model="form.batchId" :placeholder="$t('common.message.enter', { field: $t('common.fields.batchNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.productionDate')" prop="productTime">
          <el-date-picker clearable v-model="form.productTime" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('common.message.choose', { field: $t('common.fields.productionDate') })"> </el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('mes.auto.netWeightOfPallet_7fb542')" prop="palletNetWeight">
          <el-input v-model="form.palletNetWeight" :placeholder="$t('mes.auto.pleaseEnterTheNet_b8f7e6')" />
        </el-form-item>
        <el-form-item :label="$t('mes.auto.palletGrossWeight_a68bbc')" prop="palletGrossWeight">
          <el-input v-model="form.palletGrossWeight" :placeholder="$t('mes.auto.pleaseEnterTheGross_2d5cfd')" />
        </el-form-item>
        <el-form-item :label="$t('common.label.palletizedQuantity')" prop="palletNumber">
          <el-input v-model="form.palletNumber" :placeholder="$t('common.message.enter', { field: $t('common.label.palletizedQuantity') })" />
        </el-form-item>
        <el-form-item :label="$t('common.label.customerPo')" prop="customerPo">
          <el-input v-model="form.customerPo" :placeholder="$t('common.message.enterCustomerPo')" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.material')" prop="item">
          <el-input v-model="form.item" :placeholder="$t('common.message.enter', { field: $t('common.fields.material') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.createdBy')" prop="creator">
          <el-input v-model="form.creator" :placeholder="$t('common.message.enter', { field: $t('common.fields.createdBy') })" />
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

<script setup name="Pallet" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { listPallet, getPallet, delPallet, addPallet, updatePallet } from '@/api/mes/pallet';
import { PalletVO, PalletQuery, PalletForm } from '@/api/mes/pallet/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const palletList = ref<PalletVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const palletFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: PalletForm = {
  id: undefined,
  palletNo: undefined,
  palletLevel: undefined,
  batchId: undefined,
  status: undefined,
  businessType: undefined,
  productTime: undefined,
  palletNetWeight: undefined,
  palletGrossWeight: undefined,
  palletNumber: undefined,
  customerPo: undefined,
  item: undefined,
  creator: undefined
};
const data = reactive<PageData<PalletForm, PalletQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    palletNo: undefined,
    palletLevel: undefined,
    batchId: undefined,
    status: undefined,
    businessType: undefined,
    productTime: undefined,
    palletNetWeight: undefined,
    palletGrossWeight: undefined,
    palletNumber: undefined,
    customerPo: undefined,
    item: undefined,
    creator: undefined,
    params: {}
  },
  rules: {
    id: [{ required: true, message: requiredFieldMessage('uniqueId'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

// 创建响应式数组对象
const columns = ref<FieldOption[]>([
  { key: 1, label: translateMessage('common.fields.palletNumberAlt'), visible: true },
  { key: 2, label: translateMessage('common.fields.productionDate'), visible: true },
  { key: 3, label: translateMessage('mes.auto.netWeightOfPallet_7fb542'), visible: true },
  { key: 4, label: translateMessage('mes.auto.palletGrossWeight_a68bbc'), visible: true },
  { key: 5, label: translateMessage('common.label.palletizedQuantity'), visible: true },
  { key: 6, label: translateMessage('common.label.customerPo'), visible: true },
  { key: 7, label: translateMessage('common.entity.material'), visible: true },
  { key: 8, label: translateMessage('common.fields.createdBy'), visible: false },
  { key: 9, label: translateMessage('common.label.createdAt'), visible: false },
  { key: 10, label: translateMessage('common.fields.updatedBy'), visible: false },
  { key: 11, label: translateMessage('common.label.updatedAt'), visible: false }
]);

/** 查询MES栈板列表 */
const getList = async () => {
  loading.value = true;
  const res = await listPallet(queryParams.value);
  palletList.value = res.rows;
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
  palletFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: PalletVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加MES栈板';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: PalletVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getPallet(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改MES栈板';
};

/** 提交按钮 */
const submitForm = () => {
  palletFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updatePallet(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addPallet(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: PalletVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('mesPallet', _ids)).finally(() => (loading.value = false));
  await delPallet(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'mes/pallet/export',
    {
      ...queryParams.value
    },
    `pallet_${getExportTimestamp()}.xlsx`
  );
};

onMounted(() => {
  getList();
});
</script>
