<template>
  <el-form ref="basicInfoForm" :model="infoForm" :rules="rules" label-width="150px">
    <el-row>
      <el-col :span="12">
        <el-form-item :label="$t('common.fields.tableName')" prop="tableName">
          <el-input v-model="infoForm.tableName" :placeholder="$t('common.message.enter', { field: $t('common.fields.warehouseName') })" />
        </el-form-item>
      </el-col>
      <el-col :span="12">
        <el-form-item :label="$t('common.fields.tableDescription')" prop="tableComment">
          <el-input v-model="infoForm.tableComment" :placeholder="$t('common.label.enterAValue')" />
        </el-form-item>
      </el-col>
      <el-col :span="12">
        <el-form-item :label="$t('common.fields.entityClassName')" prop="className">
          <el-input v-model="infoForm.className" :placeholder="$t('common.label.enterAValue')" />
        </el-form-item>
      </el-col>
      <el-col :span="12">
        <el-form-item :label="$t('common.fields.author')" prop="functionAuthor">
          <el-input v-model="infoForm.functionAuthor" :placeholder="$t('common.label.enterAValue')" />
        </el-form-item>
      </el-col>
      <el-col :span="24">
        <el-form-item :label="$t('common.label.remark')" prop="remark">
          <el-input v-model="infoForm.remark" type="textarea" :rows="3"></el-input>
        </el-form-item>
      </el-col>
    </el-row>
  </el-form>
</template>

<script setup lang="ts">
import { requiredFieldMessage } from '@/utils/i18n';
import { propTypes } from '@/utils/propTypes';

const prop = defineProps({
  info: propTypes.any.def({})
});

const infoForm = computed(() => prop.info);

// 表单校验
const rules = ref({
  tableName: [{ required: true, message: requiredFieldMessage('tableName', 'enter'), trigger: 'blur' }],
  tableComment: [{ required: true, message: requiredFieldMessage('tableDescription', 'enter'), trigger: 'blur' }],
  className: [{ required: true, message: requiredFieldMessage('entityClassName', 'enter'), trigger: 'blur' }],
  functionAuthor: [{ required: true, message: requiredFieldMessage('author', 'enter'), trigger: 'blur' }]
});
</script>
