<template>
  <el-dialog v-model="visible" :title="title" width="70%" append-to-body @opened="handleDialogOpen">
    <el-card>
      <template #header>
        <el-form ref="storageLocationFormRef" :model="queryParams" :inline="true" label-width="auto" class="mt-[18px]">
          <el-row>
            <el-col :lg="8" :md="8" :sm="24">
              <el-form-item :label="$t('common.fields.locationCode')" prop="locationCode">
                <el-input v-model="queryParams.locationCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.locationCode') })" clearable @keyup.enter="handleQuery" />
              </el-form-item>
            </el-col>
            <el-col :lg="8" :md="8" :sm="24">
              <el-form-item :label="$t('common.fields.locationName')" prop="locationName">
                <el-input v-model="queryParams.locationName" :placeholder="$t('common.message.enter', { field: $t('common.fields.locationName') })" clearable @keyup.enter="handleQuery" />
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

      <el-table ref="tableRef" v-loading="loading" :data="storageLocationList" style="width: 100%" border highlight-current-row @current-change="handleSelectionChange">
        <!-- 单选列（通过高亮行实现） -->
        <el-table-column width="55">
          <template #default="scope">
            <el-radio v-model="selectedRow.id" :label="scope.row?.id" class="radio-no-label">
              <span class="el-radio__label"></span>
            </el-radio>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.warehouseCode')" align="center" prop="warehouseCode" />
        <el-table-column :label="$t('common.fields.warehouseName')" align="center" prop="warehouseName" />
        <el-table-column :label="$t('common.fields.storageAreaCode')" align="center" prop="areaCode" />
        <el-table-column :label="$t('common.fields.storageAreaName')" align="center" prop="areaName" />
        <el-table-column :label="$t('common.fields.locationCode')" align="center" prop="locationCode" />
        <el-table-column :label="$t('common.fields.locationName')" align="center" prop="locationName" />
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

<script setup name="WarehouseLocationDialog" lang="ts">
import { translateMessage } from '@/utils/i18n';
import useDialog from '@/hooks/useDialog';

import { StorageLocationVO, StorageLocationQuery, StorageLocationForm } from '@/api/wms/storageLocation/types';
import { getStorageLocationPage } from '@/api/wms/storageLocation';
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { sys_yes_no } = toRefs<any>(proxy?.useDict('sys_yes_no'));

const storageLocationList = ref<StorageLocationVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const total = ref(0);
const tableRef = ref(null);

const queryFormRef = ref<ElFormInstance>();
const storageLocationFormRef = ref<ElFormInstance>();

const { title, visible, openDialog, closeDialog } = useDialog({
  title: translateMessage('wms.auto.selectStorageLocation_704a41')
});

const emit = defineEmits(['storageLocationSelectCallBack']);
const initFormData: StorageLocationForm = {
  id: undefined,
  locationCode: undefined,
  locationName: undefined,
  areaId: undefined,
  area: undefined,
  positionX: undefined,
  positionY: undefined,
  positionZ: undefined,
  enableFlag: undefined,
  remark: undefined
};
const data = reactive<PageData<StorageLocationForm, StorageLocationQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    locationCode: undefined,
    locationName: undefined,
    areaId: undefined,
    area: undefined,
    positionX: undefined,
    positionY: undefined,
    positionZ: undefined,
    enableFlag: undefined,
    params: {}
  },
  rules: {}
});

const { queryParams, form } = toRefs(data);
/** 查询栈板信息列表 */
const getList = async () => {
  loading.value = true;
  const res = await getStorageLocationPage(queryParams.value);
  storageLocationList.value = res.rows;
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
const selectedRow = ref<StorageLocationForm>(initFormData);
const handleSelectionChange = (val: any) => {
  selectedRow.value = val || {};
};

/** 提交按钮 */
const submitForm = () => {
  emit('storageLocationSelectCallBack', selectedRow.value);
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
