<template>
  <el-form ref="userRef" :model="userForm" :rules="rules" label-width="80px">
    <el-form-item :label="$t('common.fields.fullName')" prop="nickName">
      <el-input v-model="userForm.nickName" maxlength="30" />
    </el-form-item>
    <el-form-item :label="$t('common.fields.mobilePhone')" prop="phonenumber">
      <el-input v-model="userForm.phonenumber" maxlength="11" />
    </el-form-item>
    <el-form-item :label="$t('common.fields.email')" prop="email">
      <el-input v-model="userForm.email" maxlength="50" />
    </el-form-item>
    <el-form-item :label="$t('common.fields.gender')">
      <el-radio-group v-model="userForm.sex">
        <el-radio value="0">{{ $t('system.auto.male_51625d') }}</el-radio>
        <el-radio value="1">{{ $t('system.auto.female_26bc84') }}</el-radio>
      </el-radio-group>
    </el-form-item>
    <el-form-item>
      <el-button type="primary" @click="submit">{{ $t('common.action.save') }}</el-button>
      <el-button type="danger" @click="close">{{ $t('common.action.close') }}</el-button>
    </el-form-item>
  </el-form>
</template>

<script setup lang="ts">
import { requiredFieldMessage, translateMessage, validationMessage } from '@/utils/i18n';
import { updateUserProfile } from '@/api/system/user';
import { propTypes } from '@/utils/propTypes';

const props = defineProps({
  user: propTypes.any.isRequired
});
const userForm = computed(() => props.user);
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const userRef = ref<ElFormInstance>();
const rule: ElFormRules = {
  nickName: [{ required: true, message: requiredFieldMessage('fullName'), trigger: 'blur' }],
  email: [
    { required: true, message: requiredFieldMessage('emailAddress'), trigger: 'blur' },
    {
      type: 'email',
      message: validationMessage('common.validation.enterAValidEmailAddress'),
      trigger: ['blur', 'change']
    }
  ],
  phonenumber: [
    {
      required: true,
      message: requiredFieldMessage('mobilePhone'),
      trigger: 'blur'
    },
    { pattern: /^1[3456789][0-9]\d{8}$/, message: validationMessage('common.validation.enterAValidMobileNumber'), trigger: 'blur' }
  ]
};
const rules = ref<ElFormRules>(rule);

/** 提交按钮 */
const submit = () => {
  userRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      await updateUserProfile(props.user);
      proxy?.$modal.msgSuccess(translateMessage('common.message.updated'));
    }
  });
};
/** 关闭按钮 */
const close = () => {
  proxy?.$tab.closePage();
};
</script>
