<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="100px">
            <el-form-item :label="$t('common.fields.code')" prop="code">
              <el-input v-model="queryParams.code" :placeholder="$t('common.message.enter', { field: $t('common.fields.code') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.name')" prop="name">
              <el-input v-model="queryParams.name" :placeholder="$t('common.message.enter', { field: $t('common.fields.name') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.warehouseType')" prop="warehouseType">
              <el-select v-model="queryParams.warehouseType" :placeholder="$t('common.message.choose', { field: $t('common.fields.warehouseType') })" clearable>
                <el-option v-for="dict in wms_warehouse_type" :key="dict.value" :label="dict.label" :value="dict.value" />
              </el-select>
            </el-form-item>
            <el-form-item :label="$t('common.label.status')" prop="status">
              <el-select v-model="queryParams.status" :placeholder="$t('common.message.choose', { field: $t('common.fields.status') })" clearable>
                <el-option v-for="dict in wms_warehouse_status" :key="dict.value" :label="dict.label" :value="dict.value" />
              </el-select>
            </el-form-item>
            <el-form-item :label="$t('wms.warehouseLocation.allowMixedProducts')" prop="productMixing">
              <el-select v-model="queryParams.productMixing" :placeholder="$t('common.message.choose', { field: $t('common.fields.mixedBatchPermission') })" clearable>
                <el-option v-for="dict in sys_yes_no" :key="dict.value" :label="dict.label" :value="dict.value" />
              </el-select>
            </el-form-item>
            <el-form-item :label="$t('wms.warehouseLocation.allowMixedBatches')" prop="batchMixing">
              <el-select v-model="queryParams.batchMixing" :placeholder="$t('common.message.choose', { field: $t('common.fields.mixedBatchPermission') })" clearable>
                <el-option v-for="dict in sys_yes_no" :key="dict.value" :label="dict.label" :value="dict.value" />
              </el-select>
            </el-form-item>
            <el-form-item :label="$t('common.fields.enabled')" prop="enableFlag">
              <el-select v-model="queryParams.enableFlag" :placeholder="$t('common.message.choose', { field: $t('common.fields.mixedBatchPermission') })" clearable>
                <el-option v-for="dict in sys_yes_no" :key="dict.value" :label="dict.label" :value="dict.value" />
              </el-select>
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
            <el-button v-hasPermi="['wms:warehouseLocation:add']" type="primary" plain icon="Plus" @click="handleAdd">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['wms:warehouseLocation:edit']" type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['wms:warehouseLocation:remove']" type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['wms:warehouseLocation:export']" type="warning" plain icon="Download" @click="handleExport">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="warehouseLocationList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column type="index" prop="" width="55" :label="$t('common.fields.sequenceNumber')" align="center">
          <template #default="scope">
            <span>{{ scope.$index + 1 + (queryParams.pageNum - 1) * queryParams.pageSize }}</span>
          </template>
        </el-table-column>

        <el-table-column :label="$t('common.fields.code')" align="left" prop="code" />
        <el-table-column :label="$t('common.fields.name')" align="left" prop="name" width="200" />
        <el-table-column :label="$t('common.fields.storageBarcode')" align="left" prop="barcode" width="140" />
        <el-table-column :label="$t('common.fields.displayOrder')" align="center" prop="orderNum" />
        <el-table-column :label="$t('common.fields.level')" align="center" prop="level">
          <template #default="scope">
            <dict-tag :options="wms_warehouse_level" :value="scope.row.level" />
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.warehouseType')" align="center" prop="warehouseType">
          <template #default="scope">
            <dict-tag :options="wms_warehouse_type" :value="scope.row.warehouseType" />
          </template>
        </el-table-column>

        <el-table-column :label="$t('wms.warehouseLocation.allowMixedProducts')" align="center" prop="productMixing" width="110">
          <template #default="scope">
            <dict-tag :options="sys_yes_no" :value="scope.row.productMixing" />
          </template>
        </el-table-column>
        <el-table-column :label="$t('wms.warehouseLocation.allowMixedBatches')" align="center" prop="batchMixing" width="110">
          <template #default="scope">
            <dict-tag :options="sys_yes_no" :value="scope.row.batchMixing" />
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.label.enable')" align="center" prop="enableFlag">
          <template #default="scope">
            <dict-tag :options="sys_yes_no" :value="scope.row.enableFlag" />
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.label.status')" align="center" prop="status">
          <template #default="scope">
            <dict-tag :options="wms_warehouse_status" :value="scope.row.status" />
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.xCoordinate')" align="center" prop="xAxis" />
        <el-table-column :label="$t('common.fields.yCoordinate')" align="center" prop="yAxis" />
        <el-table-column :label="$t('common.fields.zCoordinate')" align="center" prop="zAxis" />
        <el-table-column :label="$t('common.label.remark')" align="center" prop="remark" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width" width="260" fixed="right">
          <template #default="scope">
            <el-button v-if="queryParams.level == 1" v-hasPermi="['wms:warehouseLocation:list']" link type="primary" icon="Shop" @click="handleStorageArea(scope.row)">{{ $t('wms.warehouseLocation.warehouseZones') }}</el-button>
            <el-button v-if="queryParams.level == 2" v-hasPermi="['wms:warehouseLocation:list']" link type="primary" icon="Shop" @click="handleShelf(scope.row)">{{ $t('wms.warehouseLocation.rackManagement') }}</el-button>
            <el-button v-if="queryParams.level == 3" v-hasPermi="['wms:warehouseLocation:list']" link type="primary" icon="Shop" @click="handleWarehouseLocation(scope.row)">{{ $t('wms.warehouseLocation.storageLocations') }}</el-button>
            <el-divider direction="vertical" />
            <el-button v-hasPermi="['wms:warehouseLocation:edit']" link type="primary" icon="Edit" @click="handleUpdate(scope.row)">{{ $t('common.action.edit') }}</el-button>
            <el-divider direction="vertical" />
            <el-button v-hasPermi="['wms:warehouseLocation:remove']" link type="primary" icon="Delete" @click="handleDelete(scope.row)">{{ $t('common.action.delete') }}</el-button>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>
    <!-- 添加或修改仓位信息对话框 -->
    <el-dialog v-model="dialog.visible" :title="translateDialogTitle(dialog.title)" width="50%" append-to-body>
      <el-form ref="warehouseLocationFormRef" :model="form" :rules="rules" label-width="120px">
        <el-form-item :label="$t('common.fields.code')" prop="code">
          <el-input v-model="form.code" :placeholder="$t('common.message.enter', { field: $t('common.fields.code') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.name')" prop="name">
          <el-input v-model="form.name" :placeholder="$t('common.message.enter', { field: $t('common.fields.name') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.displayOrder')" prop="orderNum">
          <el-input-number v-model="form.orderNum" controls-position="right" :min="1" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.warehouseType')" prop="warehouseType">
          <el-select v-model="form.warehouseType" :placeholder="$t('common.message.choose', { field: $t('common.fields.warehouseType') })">
            <el-option v-for="dict in wms_warehouse_type" :key="dict.value" :label="dict.label" :value="parseInt(dict.value)"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('common.fields.storageBarcode')" prop="barcode">
          <el-input v-model="form.barcode" :placeholder="$t('common.message.enter', { field: $t('common.fields.storageBarcode') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.warehouseLocation.allowMixedProducts')" prop="productMixing">
          <el-radio-group v-model="form.productMixing">
            <el-radio v-for="dict in sys_yes_no" :key="dict.value" :value="dict.value">{{ dict.label }}</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item :label="$t('wms.warehouseLocation.allowMixedBatches')" prop="batchMixing">
          <el-radio-group v-model="form.batchMixing">
            <el-radio v-for="dict in sys_yes_no" :key="dict.value" :value="dict.value">{{ dict.label }}</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item :label="$t('common.label.enable')" prop="enableFlag">
          <el-radio-group v-model="form.enableFlag">
            <el-radio v-for="dict in sys_yes_no" :key="dict.value" :value="dict.value">{{ dict.label }}</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item :label="$t('common.label.status')" prop="status">
          <el-select v-model="form.status" :placeholder="$t('common.message.choose', { field: $t('common.fields.status') })">
            <el-option v-for="dict in wms_warehouse_status" :key="dict.value" :label="dict.label" :value="parseInt(dict.value)"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('common.fields.xCoordinate')" prop="xAxis">
          <el-input v-model="form.xAxis" :placeholder="$t('common.message.enter', { field: $t('common.fields.xCoordinate') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.yCoordinate')" prop="yAxis">
          <el-input v-model="form.yAxis" :placeholder="$t('common.message.enter', { field: $t('common.fields.yCoordinate') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.zCoordinate')" prop="zAxis">
          <el-input v-model="form.zAxis" :placeholder="$t('common.message.enter', { field: $t('common.fields.zCoordinate') })" />
        </el-form-item>
        <el-form-item :label="$t('common.label.remark')" prop="remark">
          <el-input v-model="form.remark" :placeholder="$t('common.message.enter', { field: $t('common.fields.remark') })" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancel">{{ $t('common.action.cancel') }}</el-button>
          <el-button :loading="buttonLoading" type="primary" @click="submitForm">{{ $t('common.action.confirm') }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="WarehouseLocation" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { pageWarehouseLocation, getWarehouseLocation, delWarehouseLocation, addWarehouseLocation, updateWarehouseLocation } from '@/api/wms/warehouseLocation';
import { WarehouseLocationVO, WarehouseLocationQuery, WarehouseLocationForm } from '@/api/wms/warehouseLocation/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { wms_warehouse_level, wms_warehouse_status, wms_warehouse_type, sys_yes_no } = toRefs<any>(proxy?.useDict('wms_warehouse_level', 'wms_warehouse_status', 'wms_warehouse_type', 'sys_yes_no'));
const route = useRoute();
const warehouseLocationList = ref<WarehouseLocationVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const warehouseLocationFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: WarehouseLocationForm = {
  id: undefined,
  code: undefined,
  name: undefined,
  parentId: 0,
  ancestors: undefined,
  orderNum: undefined,
  level: 1,
  warehouseType: undefined,
  barcode: undefined,
  productMixing: undefined,
  batchMixing: undefined,
  enableFlag: undefined,
  status: undefined,
  xAxis: undefined,
  yAxis: undefined,
  zAxis: undefined,
  remark: undefined
};
const data = reactive<PageData<WarehouseLocationForm, WarehouseLocationQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    code: undefined,
    name: undefined,
    parentId: 0,
    ancestors: undefined,
    orderNum: undefined,
    level: undefined,
    warehouseType: undefined,
    barcode: undefined,
    productMixing: undefined,
    batchMixing: undefined,
    enableFlag: undefined,
    status: undefined,
    xAxis: undefined,
    yAxis: undefined,
    zAxis: undefined,
    params: {}
  },
  rules: {
    // id: [{ required: true, message: requiredFieldMessage('uniqueId'), trigger: 'blur' }],
    code: [{ required: true, message: requiredFieldMessage('code'), trigger: 'blur' }],
    name: [{ required: true, message: requiredFieldMessage('name'), trigger: 'blur' }],
    // parentId: [{ required: true, message: requiredFieldMessage('parentId'), trigger: 'blur' }],
    // ancestors: [{ required: true, message: requiredFieldMessage('ancestorList'), trigger: 'blur' }],
    orderNum: [{ required: true, message: requiredFieldMessage('displayOrder'), trigger: 'blur' }],
    // level: [{ required: true, message: requiredFieldMessage('level'), trigger: 'change' }],
    warehouseType: [{ required: true, message: requiredFieldMessage('warehouseType'), trigger: 'change' }],
    // barcode: [{ required: true, message: requiredFieldMessage('storageBarcode'), trigger: 'blur' }],
    productMixing: [{ required: true, message: requiredFieldMessage('mixedProductPermission'), trigger: 'change' }],
    batchMixing: [{ required: true, message: requiredFieldMessage('mixedBatchPermission'), trigger: 'change' }],
    enableFlag: [{ required: true, message: requiredFieldMessage('enabled'), trigger: 'change' }],
    status: [{ required: true, message: requiredFieldMessage('status'), trigger: 'change' }]
    // xAxis: [{ required: true, message: requiredFieldMessage('xCoordinate'), trigger: 'blur' }],
    // yAxis: [{ required: true, message: requiredFieldMessage('yCoordinate'), trigger: 'blur' }],
    // zAxis: [{ required: true, message: requiredFieldMessage('zCoordinate'), trigger: 'blur' }],
    // remark: [{ required: true, message: requiredFieldMessage('remark'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询仓位信息列表 */
const getList = async () => {
  loading.value = true;
  const res = await pageWarehouseLocation(queryParams.value);
  warehouseLocationList.value = res.rows;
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
  warehouseLocationFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: WarehouseLocationVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  getRouterParams();
  console.log(form.value);
  dialog.visible = true;
  dialog.title = '添加仓位信息';
};

/** 库区按钮操作 */
const handleStorageArea = async (row?: WarehouseLocationVO) => {
  const warehouseLocateIds = row?.id || ids.value[0];
  proxy.$router.push({
    path: '/warehouse/storage/index/' + warehouseLocateIds,
    query: {
      // id: warehouseLocateIds,
      level: 2,
      ancestors: row.ancestors,
      name: row.name
    }
  });
};

/** 货架按钮操作 */
const handleShelf = async (row?: WarehouseLocationVO) => {
  const warehouseLocateIds = row?.id || ids.value[0];
  proxy.$router.push({
    path: '/warehouse/shelf/index/' + warehouseLocateIds,
    query: {
      // id: warehouseLocateIds,
      level: 3,
      ancestors: row.ancestors,
      name: row.name
    }
  });
};

/** 库位按钮操作 */
const handleWarehouseLocation = async (row?: WarehouseLocationVO) => {
  const warehouseLocateIds = row?.id || ids.value[0];
  proxy.$router.push({
    path: '/warehouse/location/index/' + warehouseLocateIds,
    query: {
      // id: warehouseLocateIds,
      level: 4,
      ancestors: row.ancestors,
      name: row.name
    }
  });
};

/** 修改按钮操作 */
const handleUpdate = async (row?: WarehouseLocationVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getWarehouseLocation(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改仓位信息';
};

/** 提交按钮 */
const submitForm = () => {
  warehouseLocationFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateWarehouseLocation(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addWarehouseLocation(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: WarehouseLocationVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('binInformation', _ids)).finally(() => (loading.value = false));
  await delWarehouseLocation(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'wms/warehouseLocation/export',
    {
      ...queryParams.value
    },
    `warehouseLocation_${getExportTimestamp()}.xlsx`
  );
};
/** 获取路由数据 */
const getRouterParams = async () => {
  if (route.params && route.params.warehouseLocateIds) {
    queryParams.value.parentId = route.params.warehouseLocateIds;
    form.value.parentId = route.params.warehouseLocateIds;
  }
  if (route.query) {
    if (route.query.level) {
      queryParams.value.level = route.query.level;
      form.value.level = route.query.level;
    }
    if (route.query.ancestors) {
      // queryParams.value.ancestors = route.query.ancestors;
      form.value.ancestors = route.query.ancestors;
    }
  }
};
onMounted(() => {
  queryParams.value.level = 1;
  form.value.level = 1;
  form.value.parentId = 0;
  getRouterParams();
  getList();
});
</script>
