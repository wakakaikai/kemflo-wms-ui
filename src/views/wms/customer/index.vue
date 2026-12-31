<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item :label="$t('common.fields.customerCode')" prop="customerCode">
              <el-input v-model="queryParams.customerCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.customerCode') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.customerName')" prop="customerName">
              <el-input v-model="queryParams.customerName" :placeholder="$t('common.message.enter', { field: $t('common.fields.customerName') })" clearable @keyup.enter="handleQuery" />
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
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['wms:customer:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['wms:customer:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['wms:customer:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['wms:customer:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="customerList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column :label="$t('common.fields.customerCode')" align="center" prop="customerCode" />
        <el-table-column :label="$t('common.fields.customerName')" align="center" prop="customerName" />
        <el-table-column :label="$t('wms.common.countryCode')" align="center" prop="countryCode" />
        <el-table-column :label="$t('wms.common.countryName')" align="center" prop="countryName" />
        <el-table-column :label="$t('common.fields.language')" align="center" prop="language" />
        <el-table-column :label="$t('common.fields.address')" align="center" prop="address" />
        <el-table-column :label="$t('common.fields.city')" align="center" prop="city" />
        <el-table-column :label="$t('wms.common.region')" align="center" prop="region" />
        <el-table-column :label="$t('wms.common.postalCode')" align="center" prop="postalCode" />
        <el-table-column :label="$t('common.fields.contact')" align="center" prop="contactPerson" />
        <el-table-column :label="$t('wms.common.phone')" align="center" prop="phone" />
        <el-table-column :label="$t('wms.common.fax')" align="center" prop="fax" />
        <el-table-column :label="$t('wms.common.extension')" align="center" prop="extension" />
        <el-table-column :label="$t('wms.common.email')" align="center" prop="email" />
        <el-table-column :label="$t('wms.auto.statusActiveInactive_a600ac')" align="center" prop="status" />
        <el-table-column :label="$t('common.label.remark')" align="center" prop="remark" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['wms:customer:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['wms:customer:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改客户档案对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="customerFormRef" :model="form" :rules="rules" label-width="auto">
        <el-form-item :label="$t('common.fields.customerCode')" prop="customerCode">
          <el-input v-model="form.customerCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.customerCode') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.customerName')" prop="customerName">
          <el-input v-model="form.customerName" :placeholder="$t('common.message.enter', { field: $t('common.fields.customerName') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.common.countryCode')" prop="countryCode">
          <el-input v-model="form.countryCode" :placeholder="$t('common.message.enter', { field: $t('wms.common.countryCode') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.common.countryName')" prop="countryName">
          <el-input v-model="form.countryName" :placeholder="$t('common.message.enter', { field: $t('wms.common.countryName') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.language')" prop="language">
          <el-input v-model="form.language" :placeholder="$t('common.message.enter', { field: $t('common.fields.language') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.address')" prop="address">
          <el-input v-model="form.address" :placeholder="$t('common.message.enter', { field: $t('common.fields.address') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.city')" prop="city">
          <el-input v-model="form.city" :placeholder="$t('common.message.enter', { field: $t('common.fields.city') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.common.region')" prop="region">
          <el-input v-model="form.region" :placeholder="$t('common.message.enter', { field: $t('wms.common.region') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.common.postalCode')" prop="postalCode">
          <el-input v-model="form.postalCode" :placeholder="$t('common.message.enter', { field: $t('wms.common.postalCode') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.contact')" prop="contactPerson">
          <el-input v-model="form.contactPerson" :placeholder="$t('common.message.enter', { field: $t('common.fields.contact') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.common.phone')" prop="phone">
          <el-input v-model="form.phone" :placeholder="$t('common.message.enter', { field: $t('wms.common.phone') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.common.fax')" prop="fax">
          <el-input v-model="form.fax" :placeholder="$t('common.message.enter', { field: $t('wms.common.fax') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.common.extension')" prop="extension">
          <el-input v-model="form.extension" :placeholder="$t('common.message.enter', { field: $t('wms.common.extension') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.common.email')" prop="email">
          <el-input v-model="form.email" :placeholder="$t('common.message.enter', { field: $t('wms.common.email') })" />
        </el-form-item>
        <el-form-item :label="$t('common.label.remark')" prop="remark">
            <el-input v-model="form.remark" type="textarea" :placeholder="$t('common.label.enterText')" />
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

<script setup name="Customer" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, validationMessage, translateDialogTitle } from '@/utils/i18n';
import { listCustomer, getCustomer, delCustomer, addCustomer, updateCustomer } from '@/api/wms/customer';
import { CustomerVO, CustomerQuery, CustomerForm } from '@/api/wms/customer/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const customerList = ref<CustomerVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const customerFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: CustomerForm = {
  id: undefined,
  customerCode: undefined,
  customerName: undefined,
  countryCode: undefined,
  countryName: undefined,
  language: undefined,
  address: undefined,
  city: undefined,
  region: undefined,
  postalCode: undefined,
  contactPerson: undefined,
  phone: undefined,
  fax: undefined,
  extension: undefined,
  email: undefined,
  status: undefined,
  remark: undefined,
}
const data = reactive<PageData<CustomerForm, CustomerQuery>>({
  form: {...initFormData},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    customerCode: undefined,
    customerName: undefined,
    countryCode: undefined,
    countryName: undefined,
    language: undefined,
    address: undefined,
    city: undefined,
    region: undefined,
    postalCode: undefined,
    contactPerson: undefined,
    phone: undefined,
    fax: undefined,
    extension: undefined,
    email: undefined,
    status: undefined,
    params: {
    }
  },
  rules: {
    id: [
      { required: true, message: requiredFieldMessage('uniqueId'), trigger: "blur" }
    ],
    customerCode: [
      { required: true, message: requiredFieldMessage('customerCode'), trigger: "blur" }
    ],
    status: [
      { required: true, message: validationMessage('common.validation.statusRequired1Active0'), trigger: "change" }
    ],
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询客户档案列表 */
const getList = async () => {
  loading.value = true;
  const res = await listCustomer(queryParams.value);
  customerList.value = res.rows;
  total.value = res.total;
  loading.value = false;
}

/** 取消按钮 */
const cancel = () => {
  reset();
  dialog.visible = false;
}

/** 表单重置 */
const reset = () => {
  form.value = {...initFormData};
  customerFormRef.value?.resetFields();
}

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value?.resetFields();
  handleQuery();
}

/** 多选框选中数据 */
const handleSelectionChange = (selection: CustomerVO[]) => {
  ids.value = selection.map(item => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
}

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = "添加客户档案";
}

/** 修改按钮操作 */
const handleUpdate = async (row?: CustomerVO) => {
  reset();
  const _id = row?.id || ids.value[0]
  const res = await getCustomer(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = "修改客户档案";
}

/** 提交按钮 */
const submitForm = () => {
  customerFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateCustomer(form.value).finally(() =>  buttonLoading.value = false);
      } else {
        await addCustomer(form.value).finally(() =>  buttonLoading.value = false);
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
}

/** 删除按钮操作 */
const handleDelete = async (row?: CustomerVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('customerRecord', _ids)).finally(() => loading.value = false);
  await delCustomer(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
}

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download('wms/customer/export', {
    ...queryParams.value
  }, `customer_${getExportTimestamp()}.xlsx`)
}

onMounted(() => {
  getList();
});
</script>
