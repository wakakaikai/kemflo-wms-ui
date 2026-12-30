<template>
  <el-dialog v-model="visible" :title="title" width="90%" append-to-body>
    <el-card>
      <template #header>
        <el-form ref="queryFormRef" :model="queryParams" :inline="true">
          <el-form-item :label="$t('common.fields.material')" prop="item">
            <el-input v-model="queryParams.item" :placeholder="$t('common.message.enter', { field: $t('common.fields.material') })" clearable @keyup.enter="handleQuery" />
          </el-form-item>
          <el-form-item :label="$t('common.fields.description')" prop="itemDesc">
            <el-input v-model="queryParams.itemDesc" :placeholder="$t('common.message.enter', { field: $t('common.fields.description') })" clearable @keyup.enter="handleQuery" />
          </el-form-item>
          <el-form-item :label="$t('common.fields.previousItemNumber')" prop="oldItem">
            <el-input v-model="queryParams.oldItem" :placeholder="$t('common.message.enter', { field: $t('common.fields.previousItemNumber') })" clearable @keyup.enter="handleQuery" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" icon="Search" @click="handleQuery">{{ $t('common.action.search') }}</el-button>
            <el-button icon="Refresh" @click="resetQuery">{{ $t('common.action.reset') }}</el-button>
          </el-form-item>
        </el-form>
      </template>
      <el-table v-loading="loading" :data="itemList" border highlight-current-row @current-change="handleSelectionChange">
        <!-- 单选列（通过高亮行实现） -->
        <el-table-column width="55">
          <template #default="scope">
            <el-radio v-model="selectedRow.id" :label="scope.row?.id" class="radio-no-label">
              <span class="el-radio__label"></span>
            </el-radio>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.material')" align="center" prop="item" />
        <el-table-column :label="$t('common.fields.description')" align="center" prop="itemDesc" />
        <el-table-column :label="$t('common.fields.previousItemNumber')" align="center" prop="oldItem" />
        <el-table-column :label="$t('common.fields.materialGroup')" align="center" prop="itemGroup" />
        <el-table-column :label="$t('common.fields.unit')" align="center" prop="unit" />
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel">{{ $t('common.action.cancel') }}</el-button>
        <el-button :loading="buttonLoading" type="primary" @click="submitForm">{{ $t('common.action.confirm') }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup name="Item" lang="ts">
import { translateMessage } from '@/utils/i18n';
import { requiredFieldMessage } from '@/utils/i18n';
import { listItem } from '@/api/wms/item';
import { ItemVO, ItemQuery, ItemForm } from '@/api/wms/item/types';
import useDialog from '@/hooks/useDialog';
import { StorageLocationForm } from '@/api/wms/storageLocation/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { sys_normal_disable } = toRefs<any>(proxy?.useDict('sys_normal_disable'));

const itemList = ref<ItemVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const itemFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: ItemForm = {
  id: undefined,
  item: undefined,
  itemDesc: undefined,
  oldItem: undefined,
  itemGroup: undefined,
  unit: undefined,
  outboundInspectionCheck: undefined,
  remark: undefined
};
const data = reactive<PageData<ItemForm, ItemQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    item: undefined,
    itemDesc: undefined,
    oldItem: undefined,
    itemGroup: undefined,
    unit: undefined,
    outboundInspectionCheck: null,
    params: {}
  },
  rules: {
    id: [{ required: true, message: requiredFieldMessage('uniqueId'), trigger: 'blur' }],
    item: [{ required: true, message: requiredFieldMessage('material'), trigger: 'blur' }],
    itemDesc: [{ required: true, message: requiredFieldMessage('description'), trigger: 'blur' }],
    itemGroup: [{ required: true, message: requiredFieldMessage('materialGroup'), trigger: 'blur' }],
    outboundInspectionCheck: [{ required: true, message: requiredFieldMessage('inspectionResultEnabled'), trigger: 'change' }]
  }
});

const { queryParams, form, rules } = toRefs(data);
const emit = defineEmits(['itemSelectCallBack']);
const { title, visible, openDialog, closeDialog } = useDialog({
  title: translateMessage('wms.auto.selectMaterials_384f68')
});

/** 查询物料列表 */
const getList = async () => {
  loading.value = true;
  const res = await listItem(queryParams.value);
  itemList.value = res.rows;
  total.value = res.total;
  loading.value = false;
};

/** 取消按钮 */
const cancel = () => {
  reset();
  closeDialog();
};

/** 表单重置 */
const reset = () => {
  form.value = { ...initFormData };
  itemFormRef.value?.resetFields();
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
const selectedRow = ref<ItemForm>(initFormData);
const handleSelectionChange = (selection: any) => {
  selectedRow.value = selection || {};
};

/** 提交按钮 */
const submitForm = () => {
  emit('itemSelectCallBack', selectedRow.value);
  closeDialog();
};

onMounted(() => {
  getList();
});

defineExpose({
  openDialog,
  closeDialog,
  handleQuery
});
</script>
<style lang="scss" scoped>
.radio-no-label {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: -12px;
  .el-radio__label {
    display: none;
  }
}
</style>
