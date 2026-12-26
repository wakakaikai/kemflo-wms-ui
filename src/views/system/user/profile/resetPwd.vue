<template>
  <el-form ref="pwdRef" :model="user" :rules="rules" label-width="80px">
    <el-form-item :label="$t('fields.oldPassword')" prop="oldPassword">
      <el-input v-model="user.oldPassword" :placeholder="$t('common.enter', { field: $t('fields.oldPassword') })" type="password" show-password />
    </el-form-item>
    <el-form-item :label="$t('fields.newPassword')" prop="newPassword">
      <el-input v-model="user.newPassword" :placeholder="$t('common.enter', { field: $t('fields.newPassword') })" type="password" show-password />
    </el-form-item>
    <el-form-item :label="$t('fields.passwordConfirmation')" prop="confirmPassword">
      <el-input v-model="user.confirmPassword" placeholder="请确认新密码" type="password" show-password />
    </el-form-item>
    <el-form-item>
      <el-button type="primary" @click="submit">{{ $t('common.save') }}</el-button>
      <el-button type="danger" @click="close">{{ $t('common.close') }}</el-button>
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
    callback(new Error('两次输入的密码不一致'));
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
      message: validationMessage('validation.lengthMustBe6To'),
      trigger: 'blur'
    },
    { pattern: /^[^<>"'|\\]+$/, message: validationMessage('register.rule.password.pattern', { strings: "< > \" ' \\ |" }), trigger: 'blur' }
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
      proxy?.$modal.msgSuccess(translateMessage('common.updated'));
    }
  });
};
/** 关闭按钮 */
const close = () => {
  proxy?.$tab.closePage();
};
</script>
