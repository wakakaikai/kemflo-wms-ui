<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item :label="$t('fields.customerCode')" prop="kunnr">
              <el-input v-model="queryParams.kunnr" :placeholder="$t('common.enter', { field: $t('fields.customerCode') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('fields.name')" prop="name">
              <el-input v-model="queryParams.name" :placeholder="$t('common.enter', { field: $t('fields.name') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('fields.company')" prop="bukrs">
              <el-input v-model="queryParams.bukrs" :placeholder="$t('common.enter', { field: $t('fields.company') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('fields.address')" prop="address">
              <el-input v-model="queryParams.address" :placeholder="$t('common.enter', { field: $t('fields.address') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('fields.account')" prop="akont">
              <el-input v-model="queryParams.akont" :placeholder="$t('common.enter', { field: $t('fields.account') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('fields.paymentTerms')" prop="zterm">
              <el-input v-model="queryParams.zterm" :placeholder="$t('common.enter', { field: $t('fields.paymentTerms') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('fields.salesRegion')" prop="bzirk">
              <el-input v-model="queryParams.bzirk" :placeholder="$t('common.enter', { field: $t('fields.salesRegion') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('fields.customerGroup')" prop="kdgrp">
              <el-input v-model="queryParams.kdgrp" :placeholder="$t('common.enter', { field: $t('fields.customerGroup') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('fields.currency')" prop="waers">
              <el-input v-model="queryParams.waers" :placeholder="$t('common.enter', { field: $t('fields.currency') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('fields.tradeTerms1')" prop="inco1">
              <el-input v-model="queryParams.inco1" :placeholder="$t('common.enter', { field: $t('fields.tradeTerms1') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('fields.paymentTerms2')" prop="inco2">
              <el-input v-model="queryParams.inco2" :placeholder="$t('common.enter', { field: $t('fields.paymentTerms2') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('fields.accountAssignmentGroup')" prop="ktgrd">
              <el-input v-model="queryParams.ktgrd" :placeholder="$t('common.enter', { field: $t('fields.accountAssignmentGroup') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('fields.taxClassification')" prop="taxkd">
              <el-input v-model="queryParams.taxkd" :placeholder="$t('common.enter', { field: $t('fields.taxClassification') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleQuery">{{ $t('common.search') }}</el-button>
              <el-button icon="Refresh" @click="resetQuery">{{ $t('common.reset') }}</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </div>
    </transition>

    <el-card shadow="never">
      <template #header>
        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5">
            <el-button v-hasPermi="['wms:customerProfile:add']" type="primary" plain icon="Plus" @click="handleAdd">{{ $t('common.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['wms:customerProfile:edit']" type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()">{{ $t('common.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['wms:customerProfile:remove']" type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()">{{ $t('common.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['wms:customerProfile:export']" type="warning" plain icon="Download" @click="handleExport">{{ $t('common.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" :columns="columns" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table :key="tableKey" v-loading="loading" :data="customerProfileList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column v-if="columns[0].visible" :label="$t('fields.company')" align="left" prop="bukrs" />
        <el-table-column v-if="columns[1].visible" :label="$t('fields.customerCode')" width="100" align="center" prop="kunnr" />
        <el-table-column v-if="columns[2].visible" :label="$t('fields.name')" width="240" align="left" prop="name" fixed />
        <el-table-column v-if="columns[3].visible" :label="$t('fields.address')" width="260" align="left" prop="address" />
        <el-table-column v-if="columns[4].visible" :label="$t('fields.country')" align="left" prop="country" />
        <el-table-column v-if="columns[5].visible" :label="$t('fields.city')" align="left" prop="city" />
        <el-table-column v-if="columns[6].visible" :label="$t('fields.language')" align="left" prop="language" />
        <el-table-column v-if="columns[7].visible" :label="$t('fields.phoneNumber')" width="150" align="left" prop="telNumber" />
        <el-table-column v-if="columns[8].visible" :label="$t('fields.emailAddress')" width="200" align="left" prop="smtpAddr" />
        <el-table-column v-if="columns[9].visible" :label="$t('fields.account')" width="120" align="left" prop="akont" />
        <el-table-column v-if="columns[10].visible" :label="$t('fields.paymentTerms')" align="left" prop="zterm" />
        <el-table-column v-if="columns[11].visible" :label="$t('fields.salesRegion')" align="left" prop="bzirk" />
        <el-table-column v-if="columns[12].visible" :label="$t('fields.customerGroup')" align="left" prop="kdgrp" />
        <el-table-column v-if="columns[13].visible" :label="$t('fields.currency')" align="left" prop="waers" />
        <el-table-column v-if="columns[14].visible" :label="$t('fields.tradeTerms1')" width="100" align="left" prop="inco1" />
        <el-table-column v-if="columns[15].visible" :label="$t('fields.paymentTerms2')" width="100" align="left" prop="inco2" />
        <el-table-column v-if="columns[16].visible" :label="$t('fields.accountAssignmentGroup')" width="100" align="left" prop="ktgrd" />
        <el-table-column v-if="columns[17].visible" :label="$t('fields.taxClassification')" align="left" prop="taxkd" />
        <el-table-column :label="$t('common.operations')" align="left" class-name="small-padding fixed-width" fixed="right">
          <template #default="scope">
            <el-tooltip :content="$t('common.edit')" placement="top">
              <el-button v-hasPermi="['wms:customerProfile:edit']" link type="primary" icon="Edit" @click="handleUpdate(scope.row)"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.delete')" placement="top">
              <el-button v-hasPermi="['wms:customerProfile:remove']" link type="danger" icon="Delete" @click="handleDelete(scope.row)"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>
    <!-- 添加或修改客户档案对话框 -->
    <el-dialog v-model="dialog.visible" :title="translateDialogTitle(dialog.title)" width="600px" append-to-body>
      <el-form ref="customerProfileFormRef" :model="form" :rules="rules" label-width="auto">
        <el-form-item :label="$t('fields.company')" prop="bukrs">
          <el-input v-model="form.bukrs" :placeholder="$t('common.enter', { field: $t('fields.company') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.customerCode')" prop="kunnr">
          <el-input v-model="form.kunnr" :placeholder="$t('common.enter', { field: $t('fields.customerCode') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.name')" prop="name">
          <el-input v-model="form.name" :placeholder="$t('common.enter', { field: $t('fields.name') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.address')" prop="address">
          <el-input v-model="form.address" :placeholder="$t('common.enter', { field: $t('fields.address') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.country')" prop="country">
          <el-input v-model="form.country" :placeholder="$t('common.enter', { field: $t('fields.country') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.city')" prop="city">
          <el-input v-model="form.city" :placeholder="$t('common.enter', { field: $t('fields.city') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.language')" prop="language">
          <el-input v-model="form.language" :placeholder="$t('common.enter', { field: $t('fields.language') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.phoneNumber')" prop="telNumber">
          <el-input v-model="form.telNumber" :placeholder="$t('common.enter', { field: $t('fields.phoneNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.emailAddress')" prop="smtpAddr">
          <el-input v-model="form.smtpAddr" :placeholder="$t('common.enter', { field: $t('fields.emailAddress') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.account')" prop="akont">
          <el-input v-model="form.akont" :placeholder="$t('common.enter', { field: $t('fields.account') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.paymentTerms')" prop="zterm">
          <el-input v-model="form.zterm" :placeholder="$t('common.enter', { field: $t('fields.paymentTerms') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.salesRegion')" prop="bzirk">
          <el-input v-model="form.bzirk" :placeholder="$t('common.enter', { field: $t('fields.salesRegion') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.customerGroup')" prop="kdgrp">
          <el-input v-model="form.kdgrp" :placeholder="$t('common.enter', { field: $t('fields.customerGroup') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.currency')" prop="waers">
          <el-input v-model="form.waers" :placeholder="$t('common.enter', { field: $t('fields.currency') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.tradeTerms1')" prop="inco1">
          <el-input v-model="form.inco1" :placeholder="$t('common.enter', { field: $t('fields.tradeTerms1') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.paymentTerms2')" prop="inco2">
          <el-input v-model="form.inco2" :placeholder="$t('common.enter', { field: $t('fields.paymentTerms2') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.accountAssignmentGroup')" prop="ktgrd">
          <el-input v-model="form.ktgrd" :placeholder="$t('common.enter', { field: $t('fields.accountAssignmentGroup') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.taxClassification')" prop="taxkd">
          <el-input v-model="form.taxkd" :placeholder="$t('common.enter', { field: $t('fields.taxClassification') })" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancel">{{ $t('common.cancel') }}</el-button>
          <el-button :loading="buttonLoading" type="primary" @click="submitForm">{{ $t('common.confirm') }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="CustomerProfile" lang="ts">
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { listCustomerProfile, getCustomerProfile, delCustomerProfile, addCustomerProfile, updateCustomerProfile } from '@/api/wms/customerProfile';
import { CustomerProfileVO, CustomerProfileQuery, CustomerProfileForm } from '@/api/wms/customerProfile/types';
import { ref } from 'vue';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const tableKey = ref(1);
// 创建响应式数组对象
const columns = ref<FieldOption[]>([
  { key: 1, label: '公司', visible: true },
  { key: 2, label: '客户代码', visible: true },
  { key: 3, label: '名称', visible: true },
  { key: 4, label: '地址', visible: true },
  { key: 5, label: '国家', visible: true },
  { key: 6, label: '城市', visible: true },
  { key: 7, label: '语言', visible: true },
  { key: 8, label: '电话号码', visible: true },
  { key: 9, label: '邮箱地址', visible: true },
  { key: 10, label: '科目', visible: true },
  { key: 11, label: '付款条件', visible: true },
  { key: 12, label: '销售地区', visible: true },
  { key: 13, label: '客户组', visible: true },
  { key: 14, label: '币别', visible: true },
  { key: 15, label: '贸易条件1', visible: true },
  { key: 16, label: '付款条件2', visible: true },
  { key: 17, label: '账户分配组', visible: true },
  { key: 18, label: '税分类', visible: true }
]);
watch(
  columns,
  () => {
    tableKey.value = tableKey.value + 1;
  },
  { immediate: true }
);
const customerProfileList = ref<CustomerProfileVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const customerProfileFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: CustomerProfileForm = {
  id: undefined,
  bukrs: undefined,
  kunnr: undefined,
  name: undefined,
  address: undefined,
  country: undefined,
  city: undefined,
  language: undefined,
  telNumber: undefined,
  smtpAddr: undefined,
  akont: undefined,
  zterm: undefined,
  loevm: undefined,
  bzirk: undefined,
  kdgrp: undefined,
  waers: undefined,
  inco1: undefined,
  inco2: undefined,
  ktgrd: undefined,
  taxkd: undefined,
  flag: undefined
};
const data = reactive<PageData<CustomerProfileForm, CustomerProfileQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    id: undefined,
    bukrs: undefined,
    kunnr: undefined,
    name: undefined,
    address: undefined,
    country: undefined,
    city: undefined,
    language: undefined,
    telNumber: undefined,
    smtpAddr: undefined,
    akont: undefined,
    zterm: undefined,
    loevm: undefined,
    bzirk: undefined,
    kdgrp: undefined,
    waers: undefined,
    inco1: undefined,
    inco2: undefined,
    ktgrd: undefined,
    taxkd: undefined,
    flag: undefined,
    params: {}
  },
  rules: {
    bukrs: [{ required: true, message: requiredFieldMessage('company'), trigger: 'blur' }],
    kunnr: [{ required: true, message: requiredFieldMessage('customerCode'), trigger: 'blur' }],
    name: [{ required: true, message: requiredFieldMessage('name'), trigger: 'blur' }]
    // address: [{ required: true, message: requiredFieldMessage('address'), trigger: 'blur' }],
    // country: [{ required: true, message: requiredFieldMessage('country'), trigger: 'blur' }],
    // city: [{ required: true, message: requiredFieldMessage('city'), trigger: 'blur' }],
    // language: [{ required: true, message: requiredFieldMessage('language'), trigger: 'blur' }],
    // telNumber: [{ required: true, message: requiredFieldMessage('phoneNumber'), trigger: 'blur' }],
    // smtpAddr: [{ required: true, message: requiredFieldMessage('emailAddress'), trigger: 'blur' }],
    // akont: [{ required: true, message: requiredFieldMessage('account'), trigger: 'blur' }],
    // zterm: [{ required: true, message: requiredFieldMessage('paymentTerms'), trigger: 'blur' }],
    // loevm: [{ required: true, message: requiredFieldMessage('deletionFlag'), trigger: 'blur' }],
    // bzirk: [{ required: true, message: requiredFieldMessage('salesRegion'), trigger: 'blur' }],
    // kdgrp: [{ required: true, message: requiredFieldMessage('customerGroup'), trigger: 'blur' }],
    // waers: [{ required: true, message: requiredFieldMessage('currency'), trigger: 'blur' }],
    // inco1: [{ required: true, message: requiredFieldMessage('tradeTerms1'), trigger: 'blur' }],
    // inco2: [{ required: true, message: requiredFieldMessage('paymentTerms2'), trigger: 'blur' }],
    // ktgrd: [{ required: true, message: requiredFieldMessage('accountAssignmentGroup'), trigger: 'blur' }],
    // taxkd: [{ required: true, message: requiredFieldMessage('taxClassification'), trigger: 'blur' }],
    // flag: [{ required: true, message: requiredFieldMessage('flag'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询客户档案列表 */
const getList = async () => {
  loading.value = true;
  const res = await listCustomerProfile(queryParams.value);
  customerProfileList.value = res.rows.map((item) => ({ ...item, id: item.bukrs.concat('-', item.kunnr) }));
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
  customerProfileFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: CustomerProfileVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加客户档案';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: CustomerProfileVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getCustomerProfile(_id);
  Object.assign(form.value, { ...res.data, id: res.data.bukrs.concat('-', res.data.kunnr) });
  dialog.visible = true;
  dialog.title = '修改客户档案';
};

/** 提交按钮 */
const submitForm = () => {
  customerProfileFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateCustomerProfile(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addCustomerProfile(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: CustomerProfileVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('customerRecord', _ids)).finally(() => (loading.value = false));
  await delCustomerProfile(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.deleted'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'wms/customerProfile/export',
    {
      ...queryParams.value
    },
    `customerProfile_${new Date().getTime()}.xlsx`
  );
};

onMounted(() => {
  getList();
});
</script>
