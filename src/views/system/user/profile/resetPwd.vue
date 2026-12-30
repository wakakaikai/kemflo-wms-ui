<template>
  <el-form ref="pwdRef" :model="user" :rules="rules" label-width="80px">
    <el-form-item :label="$t('common.fields.oldPassword')" prop="oldPassword">
      <el-input v-model="user.oldPassword" :placeholder="$t('common.message.enter', { field: $t('common.fields.oldPassword') })" type="password" show-password />
    </el-form-item>
    <el-form-item :label="$t('common.fields.newPassword')" prop="newPassword">
      <el-input v-model="user.newPassword" :placeholder="$t('common.message.enter', { field: $t('common.fields.newPassword') })" type="password" show-password />
    </el-form-item>
    <el-form-item :label="$t('common.fields.passwordConfirmation')" prop="confirmPassword">
      <el-input v-model="user.confirmPassword" :placeholder="$t('system.auto.pleaseConfirmTheNew_c2d891')" type="password" show-password />
    </el-form-item>
    <el-form-item>
      <el-button type="primary" @click="submit">{{ $t('common.action.save') }}</el-button>
      <el-button type="danger" @click="close">{{ $t('common.action.close') }}</el-button>
    </el-form-item>
  </el-form>
</template>

<script setup lang="ts">
import { requiredFieldMessage, translateMessage, validationMessage } from '@/utils/i18n';
import { updateUserPwd } from '@/api/system/user';
import type { ResetPwdForm } from '@/api/system/user/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const pwdRef = ref<ElFormInstance>();
const user = ref<ResetPwdForm>({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
});

const equalToPassword = (rule: any, value: string, callback: any) => {
  if (user.value.newPassword !== value) {
    callback(new Error(translateMessage('auth.register.rule.confirmPassword.equalToPassword')));
  } else {
    callback();
  }
};
const rules = ref({
  oldPassword: [{ required: true, message: requiredFieldMessage('oldPassword'), trigger: 'blur' }],
  newPassword: [
    { required: true, message: requiredFieldMessage('newPassword'), trigger: 'blur' },
    {
      min: 6,
      max: 20,
      message: validationMessage('common.validation.lengthMustBe6To'),
      trigger: 'blur'
    },
    { pattern: /^[^<>"'|\\]+$/, message: validationMessage('auth.register.rule.password.pattern', { strings: "< > \" ' \\ |" }), trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: requiredFieldMessage('passwordConfirmation'), trigger: 'blur' },
    {
      required: true,
      validator: equalToPassword,
      trigger: 'blur'
    }
  ]
});

/** 提交按钮 */
const submit = () => {
  pwdRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      await updateUserPwd(user.value.oldPassword, user.value.newPassword);
      proxy?.$modal.msgSuccess(translateMessage('common.message.updated'));
    }
  });
};
/** 关闭按钮 */
const close = () => {
  proxy?.$tab.closePage();
};
</script>
