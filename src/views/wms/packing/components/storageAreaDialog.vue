<template>
  <el-dialog v-model="visible" :title="title" width="70%" append-to-body @opened="handleDialogOpen">
    <el-card>
      <template #header>
        <el-form ref="storageLocationFormRef" :model="queryParams" :inline="true" label-width="auto" class="mt-[18px]">
          <el-row>
            <el-col :lg="8" :md="8" :sm="24">
              <el-form-item :label="$t('common.fields.storageAreaCode')" prop="areaCode">
                <el-input v-model="queryParams.areaCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.storageAreaCode') })" clearable @keyup.enter="handleQuery" />
              </el-form-item>
            </el-col>
            <el-col :lg="8" :md="8" :sm="24">
              <el-form-item :label="$t('common.fields.storageAreaName')" prop="areaName">
                <el-input v-model="queryParams.areaName" :placeholder="$t('common.message.enter', { field: $t('common.fields.storageAreaName') })" clearable @keyup.enter="handleQuery" />
              </el-form-item>
            </el-col>
            <el-col :lg="8" :md="8" :sm="24">
              <el-form-item>
                <el-button type="primary" icon="Search" @click="handleQuery">{{ $t('common.action.search') }}</el-button>
                <el-button icon="Refresh" @click="resetQuery">{{ $t('common.action.reset') }}</el-button>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </template>

      <el-table ref="tableRef" v-loading="loading" :data="storageAreaList" style="width: 100%" border highlight-current-row @current-change="handleSelectionChange">
        <!-- 单选列（通过高亮行实现） -->
        <el-table-column width="55">
          <template #default="scope">
            <el-radio v-model="selectedRow.id" :label="scope.row?.id" class="radio-no-label">
              <span class="el-radio__label"></span>
            </el-radio>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.locationCode')" align="center" prop="areaCode" />
        <el-table-column :label="$t('common.fields.storageAreaName')" align="center" prop="areaName" />
        <el-table-column :label="$t('common.fields.enabled')" align="center" prop="enableFlag">
          <template #default="scope">
            <dict-tag :options="sys_yes_no" :value="scope.row.enableFlag" />
          </template>
        </el-table-column>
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

<script setup name="WarehouseAreaDialog" lang="ts">
import { translateMessage } from '@/utils/i18n';
import useDialog from '@/hooks/useDialog';
import { listStorageArea } from '@/api/wms/storageArea';
import { StorageAreaVO, StorageAreaQuery, StorageAreaForm } from '@/api/wms/storageArea/types';
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { sys_yes_no } = toRefs<any>(proxy?.useDict('sys_yes_no'));

const storageAreaList = ref<StorageAreaVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const total = ref(0);
const tableRef = ref(null);

const queryFormRef = ref<ElFormInstance>();
const storageLocationFormRef = ref<ElFormInstance>();

const { title, visible, openDialog, closeDialog } = useDialog({
  title: translateMessage('wms.auto.selectStorageArea_72d1e0')
});

const emit = defineEmits(['storageAreaSelectCallBack']);
const initFormData: StorageAreaForm = {
  id: undefined,
  areaCode: undefined,
  areaName: undefined,
  warehouseId: undefined,
  area: undefined,
  enableFlag: undefined,
  enableFlagBoolean: true,
  remark: undefined
};
const data = reactive<PageData<StorageAreaForm, StorageAreaQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    areaCode: undefined,
    areaName: undefined,
    warehouseId: undefined,
    area: undefined,
    enableFlag: undefined,
    enableFlagBoolean: undefined,
    params: {}
  },
  rules: {}
});

const { queryParams, form } = toRefs(data);
/** 查询库区信息列表 */
const getList = async () => {
  loading.value = true;
  const res = await listStorageArea(queryParams.value);
  storageAreaList.value = res.rows;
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
  storageLocationFormRef.value?.resetFields();
};

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  selectedRow.value = initFormData;
  selectedRow.value.id = '';
  getList();
};

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value?.resetFields();
  handleQuery();
};

/** 多选框选中数据 */
const selectedRow = ref<StorageAreaForm>(initFormData);
const handleSelectionChange = (val: any) => {
  selectedRow.value = val || {};
};

/** 提交按钮 */
const submitForm = () => {
  emit('storageAreaSelectCallBack', selectedRow.value);
  closeDialog();
};

const handleDialogOpen = () => {
  reset();
  getList();
};

onMounted(() => {});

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
