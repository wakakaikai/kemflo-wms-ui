<template>
  <div>
    <el-dialog v-model="visible" :title="title" width="500px" append-to-body @opened="handleOpenDialog">
      <el-form ref="printCountFormRef" :model="form" :rules="rules" label-width="auto">
        <el-form-item :label="$t('common.label.basicInformation')">
          <el-descriptions :column="2" border>
            <el-descriptions-item :label="$t('common.fields.workOrderNumber')">{{ form.shopOrder }}</el-descriptions-item>
            <el-descriptions-item :label="$t('mes.auto.numberOfBarcodes_1e4877')">{{ props.selectedShopOrderSfcList.length }}</el-descriptions-item>
          </el-descriptions>
        </el-form-item>
        <el-form-item :label="$t('common.fields.printType')" prop="printType">
          <el-select v-model="form.printType" filterable :placeholder="$t('common.message.choose', { field: $t('common.fields.printType') })" style="width: 100%">
            <el-option v-for="item in printTypeList" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('common.fields.additionalCount')" prop="reprintQuantity">
          <el-input-number v-model="form.reprintQuantity" :min="1" :max="999" :placeholder="$t('mes.auto.pleaseEnterTheNumber_40d5c7')" style="width: 100%" />
        </el-form-item>
        <el-form-item :label="$t('common.label.remark')" prop="remark">
          <el-input v-model="form.remark" type="textarea" :placeholder="$t('common.message.enter', { field: $t('common.fields.notes') })" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancel">{{ $t('common.action.cancel') }}</el-button>
          <el-button type="primary" @click="submitForm" :loading="buttonLoading">{{ $t('common.action.confirm') }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { requiredFieldMessage, translateMessage } from '@/utils/i18n';
import { ref, reactive } from 'vue';
import { ShopOrderSfcReprintAuthorizeHistoryForm, ShopOrderSfcReprintAuthorizeHistoryQuery } from '@/api/mes/shopOrderSfcReprintAuthorizeHistory/types';
import useDialog from '@/hooks/useDialog';
import { addPrintCount } from '@/api/mes/shopOrderSfcReprintAuthorizeHistory';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const props = defineProps({
  selectedShopOrderSfcList: {
    type: Array,
    required: false,
    default: () => []
  }
});

const { title, visible, openDialog, closeDialog } = useDialog({
  title: translateMessage('mes.auto.printAuthorization_5a0321')
});

const printTypeList = ref<any[]>([
  { value: 1, label: translateMessage('mes.auto.standardLabel_c15d13') },
  { value: 2, label: translateMessage('mes.auto.scanAndPrintLabels_38ab1a') }
]);

const emit = defineEmits(['confirm']);
const initFormData: ShopOrderSfcReprintAuthorizeHistoryForm = {
  id: undefined,
  traceId: undefined,
  shopOrder: undefined,
  sfc: undefined,
  dateTime: undefined,
  reprintQuantity: undefined,
  printType: undefined,
  creator: undefined,
  updater: undefined,
  modifyTime: undefined,
  tenantOrgId: undefined,
  belongOrgId: undefined,
  deleteFlag: undefined
};
const data = reactive<PageData<ShopOrderSfcReprintAuthorizeHistoryForm, ShopOrderSfcReprintAuthorizeHistoryQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    traceId: undefined,
    shopOrder: undefined,
    sfc: undefined,
    dateTime: undefined,
    reprintQuantity: null,
    printType: 2,
    creator: undefined,
    updater: undefined,
    modifyTime: undefined,
    tenantOrgId: undefined,
    belongOrgId: undefined,
    deleteFlag: undefined,
    params: {}
  },
  rules: {
    id: [{ required: true, message: requiredFieldMessage('uniqueId'), trigger: 'blur' }],
    shopOrder: [{ required: true, message: requiredFieldMessage('workOrderNumber'), trigger: 'blur' }],
    reprintQuantity: [{ required: true, message: requiredFieldMessage('additionalCount'), trigger: 'blur' }],
    printType: [{ required: true, message: requiredFieldMessage('printType'), trigger: 'blur' }],
    remark: [{ required: true, message: requiredFieldMessage('notes'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

const buttonLoading = ref(false);
const printCountFormRef = ref<ElFormInstance>();

/** 表单重置 */
const reset = () => {
  form.value = { ...initFormData };
  printCountFormRef.value?.resetFields();
};

/** 取消按钮 */
const cancel = () => {
  reset();
  closeDialog();
};
// 确认
const submitForm = async () => {
  printCountFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      await addPrintCount(form.value).finally(() => (buttonLoading.value = false));
      emit('confirm', { ...form });
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      closeDialog();
    }
  });
};
const handleOpenDialog = () => {
  form.value.shopOrder = props.selectedShopOrderSfcList[0].shopOrder || '';
  form.value.shopOrderSfcBoList = props.selectedShopOrderSfcList;
  form.value.printType = 2;
};
onMounted(() => {});

// 暴露方法给父组件
defineExpose({
  openDialog,
  closeDialog
});
</script>

<style scoped>
.dialog-footer {
  text-align: right;
  padding-top: 20px;
}
</style>
