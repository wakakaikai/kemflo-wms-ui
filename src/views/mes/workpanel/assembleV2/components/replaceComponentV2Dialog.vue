<template>
  <el-dialog v-model="visible" :title="title" width="70%" append-to-body @opened="handleDialogOpened">
    <el-form v-loading="loading" ref="queryFormRef" :model="form" :rules="rules" label-width="120px" class="optimized-form">
      <el-row :gutter="20">
        <el-col :lg="12" :md="12" :xs="24">
          <el-form-item :label="$t('mes.auto.process_0056eb')">
            <el-text class="form-text">{{ podConfig.operation }}</el-text>
          </el-form-item>
        </el-col>
        <el-col :lg="12" :md="12" :xs="24">
          <el-form-item :label="$t('mes.auto.resources_14d9ea')">
            <el-text class="form-text">{{ podConfig.resource }}</el-text>
          </el-form-item>
        </el-col>
        <el-col :lg="12" :md="12" :xs="24">
          <el-form-item :label="$t('mes.auto.materials_39112c')">
            <el-text class="form-text">{{ form.bomItem }}</el-text>
          </el-form-item>
        </el-col>

        <el-col :lg="12" :md="12" :xs="24">
          <el-form-item :label="$t('mes.auto.description_8390a0')">
            <el-text class="form-text">{{ form.bomItemDesc }}</el-text>
          </el-form-item>
        </el-col>
        <el-col :lg="12" :md="12" :xs="24">
          <el-form-item :label="$t('mes.auto.productBarcode_d4b626')">
            <el-text class="form-text">{{ form.sfc }}</el-text>
          </el-form-item>
        </el-col>
        <el-col :lg="12" :md="12" :xs="24">
          <el-form-item :label="$t('mes.auto.originalComponentBarcode_ee0e84')" class="form-item-content deleting-notice">
            <el-text class="form-text deleting-notice">{{ form.bomItemSfc }}</el-text>
          </el-form-item>
        </el-col>
        <el-col :lg="12" :md="12" :xs="24" v-if="form.fixedSfc"> </el-col>
        <el-col :lg="12" :md="12" :xs="24" v-if="form.fixedSfc">
          <el-form-item :label="$t('mes.auto.fixedBarcode_172699')" class="form-item-content deleting-notice">
            <el-text class="form-text deleting-notice">{{ form.fixedSfc }}</el-text>
          </el-form-item>
        </el-col>
        <el-col :lg="12" :md="12" :xs="24">
          <el-form-item :label="$t('mes.auto.materialRegex_cb1c48')" class="form-item-content deleting-notice">
            <el-text class="form-text deleting-notice">{{ form.sfcItemRule }}</el-text>
          </el-form-item>
        </el-col>

        <el-col :lg="12" :md="12" :xs="24">
          <el-form-item :label="$t('mes.auto.replacementComponentBarcode_25d719')" prop="newBomItemSfc" :class="['dynamic-error-item', { 'has-error': !!validateResult.validateMsg }]">
            <el-input ref="newBomItemSfcRef" v-model="form.newBomItemSfc" :placeholder="$t('mes.auto.pleaseEnterTheBarcode_c95be9')" @keydown.tab.prevent="keyDownTab" @keydown.enter.prevent="keyDownTab" clearable />
            <div v-if="validateResult.validateMsg" class="custom-error-msg">
              {{ validateResult.validateMsg }}
            </div>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button @click="cancel">{{ $t('common.action.cancel') }}</el-button>
      <el-button type="primary" @click="submitForm">{{ $t('common.action.confirm') }}</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { requiredFieldMessage, translateMessage } from '@/utils/i18n';
import useDialog from '@/hooks/useDialog';
import { nextTick, onMounted, reactive, ref } from 'vue';
import { AssembleForm, AssembleQuery } from '@/api/mes/workpanel/assemble/types';

/** 替换弹窗表单：含 AssembleForm 与 BOM 行字段 */
type ReplaceComponentForm = AssembleForm &
  Partial<{
    bomItem: string;
    bomItemDesc: string;
    bomItemSfc: string;
    fixedSfc: string;
    sfcItemRule: string;
    sfcItemGroupRule: string;
    componentSnType: string;
    itemSfcLength: number;
  }>;
import * as services from '@/api/mes/workpanel';
import { audioPlayer } from '@/utils/audioPlayer';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const warnVoice = () => audioPlayer.playWarning();
const successVoice = () => audioPlayer.playSuccess();

const { title, visible, openDialog, closeDialog } = useDialog({
  title: translateMessage('mes.auto.replaceKeyComponent_e708c2')
});

const loading = ref(false);
const validateResult = ref<{ [key: string]: any }>({});
const queryFormRef = ref<ElFormInstance>();
const newBomItemSfcRef = ref<HTMLInputElement | null>(null);
const podConfig = ref<{ [key: string]: any }>({});
const initFormData: ReplaceComponentForm = {
  sfc: '',
  steps: [],
  stepActive: 0,
  stepName: '',
  bomComponentVo: {},
  bomComponentVoList: [],
  canAssembleComponents: false,
  assembleId: 0,
  newBomItemSfc: '',
  itemNeedValid: false,
  itemNeedCheck: false
};
const data = reactive<PageData<ReplaceComponentForm, AssembleQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    sfc: '',
    steps: [],
    stepActive: 0,
    stepName: '',
    bomComponentVo: {},
    bomComponentVoList: [],
    canAssembleComponents: false,
    assembleId: 0,
    newBomItemSfc: '',
    itemNeedValid: false,
    itemNeedCheck: false
  },
  rules: {
    newBomItemSfc: [{ required: true, message: requiredFieldMessage('keyComponentBarcode'), trigger: 'change' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

const validateSfc = (value: any): { validateStatus: string; validateMsg: string } => {
  if (value) {
    value = value.replace(/\s/g, '');
    if (value.length > 0) {
      return {
        validateStatus: 'success',
        validateMsg: ''
      };
    }
  }
  return {
    validateStatus: 'error',
    validateMsg: '组件条码不能为空'
  };
};

const checkRepeat = (content: any) => {
  const regex = /^(.+)\1+$/;
  return regex.test(content);
};

const callbackValidate = (validateMsg: any, validateStatus: any, record: any) => {
  validateResult.value.validateMsg = validateMsg;
  validateResult.value.validateStatus = validateStatus;
  return validateStatus;
};

const handleChange = async (record: any) => {
  const sfc = record.newBomItemSfc;
  let { validateMsg, validateStatus } = validateSfc(sfc);
  if (checkRepeat(sfc)) {
    validateMsg = `条码:${sfc}扫码内容重复`;
    validateStatus = 'error';
    return callbackValidate(validateMsg, validateStatus, record);
  }

  if (Number(record.itemSfcLength) > 0 && sfc.length !== record.itemSfcLength) {
    validateMsg = `条码:${sfc}长度:${sfc.length}与设置的长度:${record.itemSfcLength}不匹配`;
    validateStatus = 'error';
    return callbackValidate(validateMsg, validateStatus, record);
  }
  if (record.sfcItemRule) {
    const regex = new RegExp(record.sfcItemRule);
    if (!regex.test(sfc)) {
      validateMsg = `条码:${sfc} 与设置的物料规则:${record.sfcItemRule}不匹配`;
      validateStatus = 'error';
      return callbackValidate(validateMsg, validateStatus, record);
    }
  } else if (record.sfcItemGroupRule) {
    const regex = new RegExp(record.sfcItemGroupRule);
    if (!regex.test(sfc)) {
      validateMsg = `条码:${sfc} 与设置的物料组规则:${record.sfcItemGroupRule}不匹配`;
      validateStatus = 'error';
      return callbackValidate(validateMsg, validateStatus, record);
    }
  }
  return validateStatus;
};

/** 键盘回车事件 */
const keyDownTab = async () => {
  const validateStatus = await handleChange(form.value);
  console.log(validateResult.value);
  if (validateStatus == 'error') {
    warnVoice();
    return;
  }
  submitForm();
};

/** 取消按钮 */
const cancel = () => {
  queryFormRef.value?.resetFields();
  loading.value = false;
  validateResult.value = {};
  visible.value = false;
};

/** 提交按钮 */
const submitForm = () => {
  queryFormRef.value.validate(async (valid) => {
    if (valid) {
      form.value.newBomItemSfc = form.value.newBomItemSfc.trim();
      const params = {
        operation: podConfig?.value.operation,
        resource: podConfig?.value.resource,
        sfc: form.value.sfc,
        assembleId: form.value.assembleId,
        newComponentSfc: form.value.newBomItemSfc,
        itemNeedValid: form.value.itemNeedValid,
        itemNeedCheck: form.value.itemNeedCheck,
        componentSnType: form.value.componentSnType,
        activityId: ''
      };
      loading.value = true;
      const res: any = await services.replaceSfcBomComponent(params).finally(() => (loading.value = false));
      if (res.success) {
        successVoice();
        proxy?.$modal.msgSuccess(translateMessage('mes.common.keyComponentReplaced'));
        proxy.$emit('replaceComponentCallBack', null);

        form.value.newBomItemSfc = '';
        closeDialog();
      } else {
        warnVoice();
        validateResult.value = res.data;
      }
    }
  });
};
const handleDialogOpened = () => {
  form.value.newBomItemSfc = '';
  nextTick(() => {
    queryFormRef.value?.clearValidate();
  });
  if (newBomItemSfcRef.value) {
    newBomItemSfcRef.value.focus();
  }
};

onMounted(async () => {});
defineExpose({
  openDialog(params: { podConfig: any; rowRecord: any }) {
    visible.value = true;
    loading.value = false;
    podConfig.value = params.podConfig;
    form.value = params.rowRecord;
    validateResult.value = {};
  },
  closeDialog
});
</script>
<style scoped lang="scss">
.deleting-notice {
  display: flex;
  align-items: center;
  gap: 8px;
}

.dynamic-error-item {
  position: relative;
  transition: margin-bottom 0.2s;
}

.dynamic-error-item.has-error {
  margin-bottom: 8px;
}

.custom-error-msg {
  font-size: 13px;
  white-space: pre-wrap;
  word-break: break-all;
  word-wrap: break-word;
  overflow-wrap: anywhere;
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  padding: 6px 8px;
  line-height: 1.5;
  display: block;
  background: #fef0f0;
  border-left: 2px solid #f56c6c;
  border-radius: 4px;
  margin-top: 4px;
  color: #f56c6c;
  hyphens: none;
  text-align: left;
}

.table-cell-wrapper {
  width: 100%;
  position: relative;
  min-height: 40px;
}

.error-row {
  background-color: rgba(245, 108, 108, 0.05) !important;
}
</style>
