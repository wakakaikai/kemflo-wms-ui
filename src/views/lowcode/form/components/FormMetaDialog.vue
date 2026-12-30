<template>
  <el-dialog v-model="visible" :title="title" width="520px" append-to-body :close-on-click-modal="false" @closed="onClosed">
    <el-form ref="formRef" :model="form" :rules="rules" label-width="88px">
      <el-form-item :label="$t('common.fields.formName')" prop="formName">
        <el-input v-model="form.formName" :placeholder="$t('common.message.enter', { field: $t('common.fields.formName') })" maxlength="64" show-word-limit />
      </el-form-item>
      <el-form-item :label="$t('common.fields.formCode')" prop="formCode">
        <el-input v-model="form.formCode" :placeholder="$t('lowcode.auto.pleaseEnterTheForm_277868')" maxlength="64" :disabled="!!form.id" />
      </el-form-item>
      <el-form-item :label="$t('common.label.status')" prop="status">
        <el-radio-group v-model="form.status">
          <el-radio value="0">{{ $t('common.label.normal') }}</el-radio>
          <el-radio value="1">{{ $t('common.label.disabled') }}</el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="visible = false">{{ $t('common.action.cancel') }}</el-button>
      <el-button type="primary" :loading="submitting" @click="submit">{{ $t('common.action.confirm') }}</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { requiredFieldMessage, validationMessage } from '@/utils/i18n';
import { computed, reactive, ref } from 'vue';
import type { FormInstance, FormRules } from 'element-plus';
import { addForm, updateForm } from '@/api/lowcode/form';
import type { FormForm, FormVO } from '@/api/lowcode/form/types';

const emit = defineEmits<{ success: [] }>();

const visible = ref(false);
const submitting = ref(false);
const formRef = ref<FormInstance>();
const form = reactive<FormForm>({
  id: undefined,
  formName: '',
  formCode: '',
  status: '0'
});

const title = computed(() => (form.id ? '编辑表单' : '新增表单'));

const rules: FormRules = {
  formName: [{ required: true, message: requiredFieldMessage('formName', 'enter'), trigger: 'blur' }],
  formCode: [
    { required: true, message: requiredFieldMessage('formCode', 'enter'), trigger: 'blur' },
    { pattern: /^[a-z][a-z0-9_]*$/, message: validationMessage('common.validation.startWithALowercaseLetter'), trigger: 'blur' }
  ]
};

function open(row?: FormVO) {
  Object.assign(form, {
    id: row?.id,
    formName: row?.formName || '',
    formCode: row?.formCode || '',
    status: row?.status || '0'
  });
  visible.value = true;
}

function onClosed() {
  formRef.value?.resetFields();
}

async function submit() {
  await formRef.value?.validate();
  submitting.value = true;
  try {
    if (form.id) {
      await updateForm(form);
    } else {
      await addForm(form);
    }
    visible.value = false;
    emit('success');
  } finally {
    submitting.value = false;
  }
}

defineExpose({ open });
</script>
