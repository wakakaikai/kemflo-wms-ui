<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item :label="$t('common.fields.materialCode')" prop="materialCode">
              <el-input v-model="queryParams.materialCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialCode') })" clearable @keydown.tab.prevent="handleQuery" @keydown.enter.prevent="handleQuery" />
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
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['wms:materialUnitConversion:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['wms:materialUnitConversion:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['wms:materialUnitConversion:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['wms:materialUnitConversion:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="materialUnitConversionList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <!--        <el-table-column label="唯一ID" align="center" prop="id" v-if="true" />-->
        <el-table-column :label="$t('common.fields.materialCode')" align="center" prop="materialCode" />
        <el-table-column :label="$t('wms.auto.baseUnitOfMeasurement_884fb6')" align="center" prop="baseUnit" />
        <el-table-column :label="$t('wms.auto.optionalUnitOfMeasurement_9f7813')" align="center" prop="altUnit" />
        <el-table-column :label="$t('wms.auto.conversionNumerator_4f33ef')" align="center" prop="numerator" />
        <el-table-column :label="$t('wms.auto.conversionDenominator_9c2147')" align="center" prop="denominator" />
        <el-table-column :label="$t('wms.auto.conversionRate_1be3c0')" align="center" prop="conversionRate" />
        <el-table-column :label="$t('wms.auto.length_a53949')" align="center" prop="length" />
        <el-table-column :label="$t('wms.printDesigner.canvas.width')" align="center" prop="width" />
        <el-table-column :label="$t('wms.printDesigner.canvas.height')" align="center" prop="height" />
        <el-table-column :label="$t('wms.auto.unitOfMeasurement_f1bcd8')" align="center" prop="dimUnit" />
        <el-table-column :label="$t('wms.auto.volume_a79cfe')" align="center" prop="volume" />
        <el-table-column :label="$t('wms.auto.volumeUnit_ccc8fe')" align="center" prop="volUnit" />
        <el-table-column :label="$t('wms.auto.grossWeight_7711ba')" align="center" prop="grossWeight" />
        <el-table-column :label="$t('wms.auto.netWeight_0991e9')" align="center" prop="netWeight" />
        <el-table-column :label="$t('wms.auto.unitOfWeight_e3eabd')" align="center" prop="weightUnit" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['wms:materialUnitConversion:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['wms:materialUnitConversion:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改物料计量单位转换对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="materialUnitConversionFormRef" :model="form" :rules="rules" label-width="auto">
        <el-form-item :label="$t('common.fields.materialCode')" prop="materialCode">
          <el-input v-model="form.materialCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialCode') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.auto.baseUnitOfMeasurement_884fb6')" prop="baseUnit">
          <el-input v-model="form.baseUnit" :placeholder="$t('wms.auto.pleaseEnterTheBase_64b77f')" />
        </el-form-item>
        <el-form-item :label="$t('wms.auto.optionalUnitOfMeasurement_9f7813')" prop="altUnit">
          <el-input v-model="form.altUnit" :placeholder="$t('wms.auto.pleaseEnterAnOptional_b733cf')" />
        </el-form-item>
        <el-form-item :label="$t('wms.auto.conversionNumerator_4f33ef')" prop="numerator">
          <el-input v-model="form.numerator" :placeholder="$t('wms.auto.pleaseEnterTheConversion_29fdb4')" />
        </el-form-item>
        <el-form-item :label="$t('wms.auto.conversionDenominator_9c2147')" prop="denominator">
          <el-input v-model="form.denominator" :placeholder="$t('wms.auto.pleaseEnterTheConversion_129b9e')" />
        </el-form-item>
        <el-form-item :label="$t('wms.auto.conversionRate_1be3c0')" prop="conversionRate">
          <el-input v-model="form.conversionRate" :placeholder="$t('wms.auto.pleaseEnterTheConversion_3eae4b')" />
        </el-form-item>
        <el-form-item :label="$t('wms.auto.length_a53949')" prop="length">
          <el-input v-model="form.length" :placeholder="$t('wms.auto.pleaseEnterTheLength_46c644')" />
        </el-form-item>
        <el-form-item :label="$t('wms.printDesigner.canvas.width')" prop="width">
          <el-input v-model="form.width" :placeholder="$t('wms.auto.pleaseEnterTheWidth_9297b1')" />
        </el-form-item>
        <el-form-item :label="$t('wms.printDesigner.canvas.height')" prop="height">
          <el-input v-model="form.height" :placeholder="$t('wms.auto.pleaseEnterTheHeight_1fe606')" />
        </el-form-item>
        <el-form-item :label="$t('wms.auto.unitOfMeasurement_f1bcd8')" prop="dimUnit">
          <el-input v-model="form.dimUnit" :placeholder="$t('wms.auto.pleaseEnterTheUnit_7702ea')" />
        </el-form-item>
        <el-form-item :label="$t('wms.auto.volume_a79cfe')" prop="volume">
          <el-input v-model="form.volume" :placeholder="$t('wms.auto.pleaseEnterTheVolume_ab0989')" />
        </el-form-item>
        <el-form-item :label="$t('wms.auto.volumeUnit_ccc8fe')" prop="volUnit">
          <el-input v-model="form.volUnit" :placeholder="$t('wms.auto.pleaseEnterTheUnit_949b88')" />
        </el-form-item>
        <el-form-item :label="$t('wms.auto.grossWeight_7711ba')" prop="grossWeight">
          <el-input v-model="form.grossWeight" :placeholder="$t('wms.auto.pleaseEnterTheGross_f3e64e')" />
        </el-form-item>
        <el-form-item :label="$t('wms.auto.netWeight_0991e9')" prop="netWeight">
          <el-input v-model="form.netWeight" :placeholder="$t('wms.auto.pleaseEnterTheNet_93f8d4')" />
        </el-form-item>
        <el-form-item :label="$t('wms.auto.unitOfWeight_e3eabd')" prop="weightUnit">
          <el-input v-model="form.weightUnit" :placeholder="$t('wms.auto.pleaseEnterTheUnit_2695ab')" />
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

<script setup name="MaterialUnitConversion" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { listMaterialUnitConversion, getMaterialUnitConversion, delMaterialUnitConversion, addMaterialUnitConversion, updateMaterialUnitConversion } from '@/api/wms/materialUnitConversion';
import { MaterialUnitConversionVO, MaterialUnitConversionQuery, MaterialUnitConversionForm } from '@/api/wms/materialUnitConversion/types';
import {watch} from 'vue';
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const materialUnitConversionList = ref<MaterialUnitConversionVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const materialUnitConversionFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: MaterialUnitConversionForm = {
  id: undefined,
  materialCode: undefined,
  baseUnit: undefined,
  altUnit: undefined,
  numerator: undefined,
  denominator: undefined,
  conversionRate: undefined,
  length: undefined,
  width: undefined,
  height: undefined,
  dimUnit: undefined,
  volume: undefined,
  volUnit: undefined,
  grossWeight: undefined,
  netWeight: undefined,
  weightUnit: undefined
};
const data = reactive<PageData<MaterialUnitConversionForm, MaterialUnitConversionQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    materialCode: undefined,
    params: {}
  },
  rules: {
    id: [{ required: true, message: requiredFieldMessage('uniqueId'), trigger: 'blur' }],
    materialCode: [{ required: true, message: requiredFieldMessage('materialCode'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

interface Props {
  itemCode?: string;
}

const props = withDefaults(defineProps<Props>(), {
  itemCode: ''
});

/** 查询物料计量单位转换列表 */
const getList = async () => {
  loading.value = true;
  const res = await listMaterialUnitConversion(queryParams.value);
  materialUnitConversionList.value = res.rows;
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
  materialUnitConversionFormRef.value?.resetFields();
};

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
};

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value?.resetFields();
  // 如果有传入的 itemCode，重置时保留该值
  if (props.itemCode) {
    queryParams.value.materialCode = props.itemCode;
  }
  handleQuery();
};

/** 多选框选中数据 */
const handleSelectionChange = (selection: MaterialUnitConversionVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加物料计量单位转换';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: MaterialUnitConversionVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getMaterialUnitConversion(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改物料计量单位转换';
};

/** 提交按钮 */
const submitForm = () => {
  materialUnitConversionFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateMaterialUnitConversion(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addMaterialUnitConversion(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: MaterialUnitConversionVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('materialUnitConversion', _ids)).finally(() => (loading.value = false));
  await delMaterialUnitConversion(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'wms/materialUnitConversion/export',
    {
      ...queryParams.value
    },
    `materialUnitConversion_${getExportTimestamp()}.xlsx`
  );
};

// 监听 itemCode 变化，自动查询
watch(
  () => props.itemCode,
  (newVal) => {
    if (newVal) {
      queryParams.value.materialCode = newVal;
      queryParams.value.pageNum = 1;
      getList();
    }
  },
  { immediate: true }
);

onMounted(() => {
  // 如果没有传入 itemCode，则执行默认查询
  if (!props.itemCode) {
    getList();
  }
});
</script>
