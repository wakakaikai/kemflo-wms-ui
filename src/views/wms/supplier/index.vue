<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item :label="$t('fields.supplierCode')" prop="supplierCode">
              <el-input v-model="queryParams.supplierCode" :placeholder="$t('common.enter', { field: $t('fields.supplierCode') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('fields.supplierName')" prop="supplierName">
              <el-input v-model="queryParams.supplierName" :placeholder="$t('common.enter', { field: $t('fields.supplierName') })" clearable @keyup.enter="handleQuery" />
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
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['wms:supplier:add']">{{ $t('common.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['wms:supplier:edit']">{{ $t('common.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['wms:supplier:remove']">{{ $t('common.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['wms:supplier:export']">{{ $t('common.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="supplierList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column :label="$t('fields.supplierCode')" align="center" prop="supplierCode" />
        <el-table-column :label="$t('fields.supplierName')" align="center" prop="supplierName" />
        <el-table-column :label="$t('pageLabels.countryCode')" align="center" prop="countryCode" />
        <el-table-column :label="$t('pageLabels.countryName')" align="center" prop="countryName" />
        <el-table-column :label="$t('fields.language')" align="center" prop="language" />
        <el-table-column :label="$t('fields.address')" align="center" prop="address" />
        <el-table-column :label="$t('fields.city')" align="center" prop="city" />
        <el-table-column :label="$t('pageLabels.region')" align="center" prop="region" />
        <el-table-column :label="$t('pageLabels.postalCode')" align="center" prop="postalCode" />
        <el-table-column :label="$t('fields.contact')" align="center" prop="contactPerson" />
        <el-table-column :label="$t('pageLabels.phone')" align="center" prop="phone" />
        <el-table-column :label="$t('pageLabels.fax')" align="center" prop="fax" />
        <el-table-column :label="$t('pageLabels.extension')" align="center" prop="extension" />
        <el-table-column :label="$t('pageLabels.email')" align="center" prop="email" />
        <el-table-column label="状态：1-有效 0-无效" align="center" prop="status" />
        <el-table-column :label="$t('common.remark')" align="center" prop="remark" />
        <el-table-column :label="$t('common.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['wms:supplier:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['wms:supplier:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改供应商档案对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="supplierFormRef" :model="form" :rules="rules" label-width="auto">
        <el-form-item :label="$t('fields.supplierCode')" prop="supplierCode">
          <el-input v-model="form.supplierCode" :placeholder="$t('common.enter', { field: $t('fields.supplierCode') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.supplierName')" prop="supplierName">
          <el-input v-model="form.supplierName" :placeholder="$t('common.enter', { field: $t('fields.supplierName') })" />
        </el-form-item>
        <el-form-item :label="$t('pageLabels.countryCode')" prop="countryCode">
          <el-input v-model="form.countryCode" :placeholder="$t('common.enter', { field: $t('pageLabels.countryCode') })" />
        </el-form-item>
        <el-form-item :label="$t('pageLabels.countryName')" prop="countryName">
          <el-input v-model="form.countryName" :placeholder="$t('common.enter', { field: $t('pageLabels.countryName') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.language')" prop="language">
          <el-input v-model="form.language" :placeholder="$t('common.enter', { field: $t('fields.language') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.address')" prop="address">
          <el-input v-model="form.address" :placeholder="$t('common.enter', { field: $t('fields.address') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.city')" prop="city">
          <el-input v-model="form.city" :placeholder="$t('common.enter', { field: $t('fields.city') })" />
        </el-form-item>
        <el-form-item :label="$t('pageLabels.region')" prop="region">
          <el-input v-model="form.region" :placeholder="$t('common.enter', { field: $t('pageLabels.region') })" />
        </el-form-item>
        <el-form-item :label="$t('pageLabels.postalCode')" prop="postalCode">
          <el-input v-model="form.postalCode" :placeholder="$t('common.enter', { field: $t('pageLabels.postalCode') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.contact')" prop="contactPerson">
          <el-input v-model="form.contactPerson" :placeholder="$t('common.enter', { field: $t('fields.contact') })" />
        </el-form-item>
        <el-form-item :label="$t('pageLabels.phone')" prop="phone">
          <el-input v-model="form.phone" :placeholder="$t('common.enter', { field: $t('pageLabels.phone') })" />
        </el-form-item>
        <el-form-item :label="$t('pageLabels.fax')" prop="fax">
          <el-input v-model="form.fax" :placeholder="$t('common.enter', { field: $t('pageLabels.fax') })" />
        </el-form-item>
        <el-form-item :label="$t('pageLabels.extension')" prop="extension">
          <el-input v-model="form.extension" :placeholder="$t('common.enter', { field: $t('pageLabels.extension') })" />
        </el-form-item>
        <el-form-item :label="$t('pageLabels.email')" prop="email">
          <el-input v-model="form.email" :placeholder="$t('common.enter', { field: $t('pageLabels.email') })" />
        </el-form-item>
        <el-form-item :label="$t('common.remark')" prop="remark">
            <el-input v-model="form.remark" type="textarea" :placeholder="$t('pages.enterText')" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button :loading="buttonLoading" type="primary" @click="submitForm">{{ $t('common.confirm') }}</el-button>
          <el-button @click="cancel">{{ $t('common.cancel') }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Supplier" lang="ts">
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { listSupplier, getSupplier, delSupplier, addSupplier, updateSupplier } from '@/api/wms/supplier';
import { SupplierVO, SupplierQuery, SupplierForm } from '@/api/wms/supplier/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const supplierList = ref<SupplierVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const supplierFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: SupplierForm = {
  id: undefined,
  supplierCode: undefined,
  supplierName: undefined,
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
const data = reactive<PageData<SupplierForm, SupplierQuery>>({
  form: {...initFormData},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    supplierCode: undefined,
    supplierName: undefined,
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
    supplierCode: [
      { required: true, message: requiredFieldMessage('supplierCode'), trigger: "blur" }
    ],
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询供应商档案列表 */
const getList = async () => {
  loading.value = true;
  const res = await listSupplier(queryParams.value);
  supplierList.value = res.rows;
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
  supplierFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: SupplierVO[]) => {
  ids.value = selection.map(item => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
}

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = "添加供应商档案";
}

/** 修改按钮操作 */
const handleUpdate = async (row?: SupplierVO) => {
  reset();
  const _id = row?.id || ids.value[0]
  const res = await getSupplier(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = "修改供应商档案";
}

/** 提交按钮 */
const submitForm = () => {
  supplierFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateSupplier(form.value).finally(() =>  buttonLoading.value = false);
      } else {
        await addSupplier(form.value).finally(() =>  buttonLoading.value = false);
      }
      proxy?.$modal.msgSuccess(translateMessage('common.success'));
      dialog.visible = false;
      await getList();
    }
  });
}

/** 删除按钮操作 */
const handleDelete = async (row?: SupplierVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('supplierRecord', _ids)).finally(() => loading.value = false);
  await delSupplier(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.deleted'));
  await getList();
}

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download('wms/supplier/export', {
    ...queryParams.value
  }, `supplier_${new Date().getTime()}.xlsx`)
}

onMounted(() => {
  getList();
});
</script>
