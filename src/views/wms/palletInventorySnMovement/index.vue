<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item :label="$t('common.fields.productBarcode')" prop="productSn">
              <el-input v-model="queryParams.productSn" :placeholder="$t('common.message.enter', { field: $t('common.fields.productBarcode') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.materialCode')" prop="itemCode">
              <el-input v-model="queryParams.itemCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialCode') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.batchNumber')" prop="batchNo">
              <el-input v-model="queryParams.batchNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.batchNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.stockDirection')" prop="inventoryDirection">
              <el-input v-model="queryParams.inventoryDirection" :placeholder="$t('common.message.enter', { field: $t('common.fields.stockDirection') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.documentNumber')" prop="sourceDocCode">
              <el-input v-model="queryParams.sourceDocCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.documentNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.warehouseCode')" prop="warehouseCode">
              <el-input v-model="queryParams.warehouseCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.warehouseCode') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.storageAreaCode')" prop="areaCode">
              <el-input v-model="queryParams.areaCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.storageAreaCode') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.locationCode')" prop="locationCode">
              <el-input v-model="queryParams.locationCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.locationCode') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.palletNumber')" prop="palletCode">
              <el-input v-model="queryParams.palletCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.palletNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.specialStockIndicator')" prop="specialInventoryFlag">
              <el-input v-model="queryParams.specialInventoryFlag" :placeholder="$t('common.message.enter', { field: $t('common.fields.specialStockIndicator') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.movementTime')" prop="moveDate">
              <el-date-picker clearable v-model="queryParams.moveDate" type="date" value-format="YYYY-MM-DD" :placeholder="$t('common.message.choose', { field: $t('common.fields.movementTime') })" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.businessPartner')" prop="businessCode">
              <el-input v-model="queryParams.businessCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.businessPartner') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.sapDocumentYear')" prop="sapMaterialDocYear">
              <el-input v-model="queryParams.sapMaterialDocYear" :placeholder="$t('common.message.enter', { field: $t('common.fields.sapDocumentYear') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.sapMaterialDocumentNumber')" prop="sapMaterialOrderNo">
              <el-input v-model="queryParams.sapMaterialOrderNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.sapMaterialDocumentNumber') })" clearable @keyup.enter="handleQuery" />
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
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['wms:palletInventorySnMovement:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['wms:palletInventorySnMovement:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['wms:palletInventorySnMovement:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['wms:palletInventorySnMovement:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="palletInventorySnMovementList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column :label="$t('common.fields.movementRecordId')" align="center" prop="id" v-if="true" />
        <el-table-column :label="$t('common.fields.movementType')" align="center" prop="moveType" />
        <el-table-column :label="$t('common.fields.productBarcode')" align="center" prop="productSn" />
        <el-table-column :label="$t('common.fields.materialCode')" align="center" prop="itemCode" />
        <el-table-column :label="$t('common.fields.materialName')" align="center" prop="itemName" show-overflow-tooltip />
        <el-table-column :label="$t('common.fields.batchNumber')" align="center" prop="batchNo" />
        <el-table-column :label="$t('common.fields.stockDirection')" align="center" prop="inventoryDirection" />
        <el-table-column :label="$t('common.fields.relatedMovementId')" align="center" prop="relatedMoveId" />
        <el-table-column :label="$t('common.fields.quantity')" align="center" prop="quantity" />
        <el-table-column :label="$t('common.fields.baseUnit')" align="center" prop="unit" />
        <el-table-column :label="$t('common.fields.documentTypeField')" align="center" prop="sourceDocType" />
        <el-table-column :label="$t('common.fields.documentNumber')" align="center" prop="sourceDocCode" />
        <el-table-column :label="$t('common.fields.warehouseCode')" align="center" prop="warehouseCode" />
        <el-table-column :label="$t('common.fields.warehouseName')" align="center" prop="warehouseName" />
        <el-table-column :label="$t('common.fields.storageAreaCode')" align="center" prop="areaCode" />
        <el-table-column :label="$t('common.fields.storageAreaName')" align="center" prop="areaName" />
        <el-table-column :label="$t('common.fields.locationCode')" align="center" prop="locationCode" />
        <el-table-column :label="$t('common.fields.locationName')" align="center" prop="locationName" />
        <el-table-column :label="$t('common.fields.palletNumber')" align="center" prop="palletCode" />
        <el-table-column :label="$t('common.fields.packingNumber')" align="center" prop="packingCode" />
        <el-table-column :label="$t('common.fields.specialStockIndicator')" align="center" prop="specialInventoryFlag" />
        <el-table-column :label="$t('common.fields.movementTime')" align="center" prop="moveDate" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.moveDate, '{y}-{m}-{d}') }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.businessPartner')" align="center" prop="businessCode" />
        <el-table-column :label="$t('common.fields.partnerName')" align="center" prop="businessName" />
        <el-table-column :label="$t('common.fields.sapDocumentYear')" align="center" prop="sapMaterialDocYear" />
        <el-table-column :label="$t('common.fields.sapMaterialDocumentNumber')" align="center" prop="sapMaterialOrderNo" />
        <el-table-column :label="$t('common.fields.sapMaterialDocumentItem')" align="center" prop="sapMaterialItem" />
        <el-table-column :label="$t('common.label.remark')" align="center" prop="remark" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['wms:palletInventorySnMovement:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['wms:palletInventorySnMovement:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改栈板SN库存移动记录对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="palletInventorySnMovementFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item :label="$t('common.fields.productBarcode')" prop="productSn">
          <el-input v-model="form.productSn" :placeholder="$t('common.message.enter', { field: $t('common.fields.productBarcode') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.materialCode')" prop="itemCode">
          <el-input v-model="form.itemCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialCode') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.materialName')" prop="itemName">
          <el-input v-model="form.itemName" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialName') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.batchNumber')" prop="batchNo">
          <el-input v-model="form.batchNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.batchNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.stockDirection')" prop="inventoryDirection">
          <el-input v-model="form.inventoryDirection" :placeholder="$t('common.message.enter', { field: $t('common.fields.stockDirection') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.relatedMovementId')" prop="relatedMoveId">
          <el-input v-model="form.relatedMoveId" :placeholder="$t('common.message.enter', { field: $t('common.fields.relatedMovementId') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.quantity')" prop="quantity">
          <el-input v-model="form.quantity" :placeholder="$t('common.message.enter', { field: $t('common.fields.quantity') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.baseUnit')" prop="unit">
          <el-input v-model="form.unit" :placeholder="$t('common.message.enter', { field: $t('common.fields.baseUnit') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.documentNumber')" prop="sourceDocCode">
          <el-input v-model="form.sourceDocCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.documentNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.warehouseCode')" prop="warehouseCode">
          <el-input v-model="form.warehouseCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.warehouseCode') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.warehouseName')" prop="warehouseName">
          <el-input v-model="form.warehouseName" :placeholder="$t('common.message.enter', { field: $t('common.fields.warehouseName') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.storageAreaCode')" prop="areaCode">
          <el-input v-model="form.areaCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.storageAreaCode') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.storageAreaName')" prop="areaName">
          <el-input v-model="form.areaName" :placeholder="$t('common.message.enter', { field: $t('common.fields.storageAreaName') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.locationCode')" prop="locationCode">
          <el-input v-model="form.locationCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.locationCode') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.locationName')" prop="locationName">
          <el-input v-model="form.locationName" :placeholder="$t('common.message.enter', { field: $t('common.fields.locationName') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.palletNumber')" prop="palletCode">
          <el-input v-model="form.palletCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.palletNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.packingNumber')" prop="packingCode">
          <el-input v-model="form.packingCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.packingNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.specialStockIndicator')" prop="specialInventoryFlag">
          <el-input v-model="form.specialInventoryFlag" :placeholder="$t('common.message.enter', { field: $t('common.fields.specialStockIndicator') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.movementTime')" prop="moveDate">
          <el-date-picker clearable v-model="form.moveDate" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('common.message.choose', { field: $t('common.fields.movementTime') })"> </el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('common.fields.businessPartner')" prop="businessCode">
          <el-input v-model="form.businessCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.businessPartner') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.partnerName')" prop="businessName">
          <el-input v-model="form.businessName" :placeholder="$t('common.message.enter', { field: $t('common.fields.partnerName') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.sapDocumentYear')" prop="sapMaterialDocYear">
          <el-input v-model="form.sapMaterialDocYear" :placeholder="$t('common.message.enter', { field: $t('common.fields.sapDocumentYear') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.sapMaterialDocumentNumber')" prop="sapMaterialOrderNo">
          <el-input v-model="form.sapMaterialOrderNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.sapMaterialDocumentNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.sapMaterialDocumentItem')" prop="sapMaterialItem">
          <el-input v-model="form.sapMaterialItem" :placeholder="$t('common.message.enter', { field: $t('common.fields.sapMaterialDocumentItem') })" />
        </el-form-item>
        <el-form-item :label="$t('common.label.remark')" prop="remark">
          <el-input v-model="form.remark" :placeholder="$t('common.message.enter', { field: $t('common.fields.remark') })" />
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

<script setup name="PalletInventorySnMovement" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import {
  listPalletInventorySnMovement,
  getPalletInventorySnMovement,
  delPalletInventorySnMovement,
  addPalletInventorySnMovement,
  updatePalletInventorySnMovement
} from '@/api/wms/palletInventorySnMovement';
import { PalletInventorySnMovementVO, PalletInventorySnMovementQuery, PalletInventorySnMovementForm } from '@/api/wms/palletInventorySnMovement/types';
import { dayjs } from 'element-plus';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const palletInventorySnMovementList = ref<PalletInventorySnMovementVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const palletInventorySnMovementFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: PalletInventorySnMovementForm = {
  id: undefined,
  moveType: undefined,
  productSn: undefined,
  itemCode: undefined,
  itemName: undefined,
  batchNo: undefined,
  inventoryDirection: undefined,
  relatedMoveId: undefined,
  quantity: undefined,
  unit: undefined,
  sourceDocType: undefined,
  sourceDocCode: undefined,
  warehouseCode: undefined,
  warehouseName: undefined,
  areaCode: undefined,
  areaName: undefined,
  locationCode: undefined,
  locationName: undefined,
  palletCode: undefined,
  packingCode: undefined,
  specialInventoryFlag: undefined,
  moveDate: undefined,
  businessCode: undefined,
  businessName: undefined,
  sapMaterialDocYear: undefined,
  sapMaterialOrderNo: undefined,
  sapMaterialItem: undefined,
  remark: undefined
};
const data = reactive<PageData<PalletInventorySnMovementForm, PalletInventorySnMovementQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    moveType: undefined,
    productSn: undefined,
    itemCode: undefined,
    itemName: undefined,
    batchNo: undefined,
    inventoryDirection: undefined,
    relatedMoveId: undefined,
    quantity: undefined,
    unit: undefined,
    sourceDocType: undefined,
    sourceDocCode: undefined,
    warehouseCode: undefined,
    warehouseName: undefined,
    areaCode: undefined,
    areaName: undefined,
    locationCode: undefined,
    locationName: undefined,
    palletCode: undefined,
    packingCode: undefined,
    specialInventoryFlag: undefined,
    moveDate: undefined,
    businessCode: undefined,
    businessName: undefined,
    sapMaterialDocYear: undefined,
    sapMaterialOrderNo: undefined,
    sapMaterialItem: undefined,
    params: {}
  },
  rules: {
    id: [{ required: true, message: requiredFieldMessage('movementRecordId'), trigger: 'blur' }],
    moveType: [{ required: true, message: requiredFieldMessage('movementType'), trigger: 'change' }],
    productSn: [{ required: true, message: requiredFieldMessage('productBarcode'), trigger: 'blur' }],
    itemCode: [{ required: true, message: requiredFieldMessage('materialCode'), trigger: 'blur' }],
    itemName: [{ required: true, message: requiredFieldMessage('materialName'), trigger: 'blur' }],
    batchNo: [{ required: true, message: requiredFieldMessage('batchNumber'), trigger: 'blur' }],
    inventoryDirection: [{ required: true, message: requiredFieldMessage('stockDirection'), trigger: 'blur' }],
    relatedMoveId: [{ required: true, message: requiredFieldMessage('relatedMovementId'), trigger: 'blur' }],
    quantity: [{ required: true, message: requiredFieldMessage('quantity'), trigger: 'blur' }],
    unit: [{ required: true, message: requiredFieldMessage('baseUnit'), trigger: 'blur' }],
    sourceDocType: [{ required: true, message: requiredFieldMessage('documentTypeField'), trigger: 'change' }],
    sourceDocCode: [{ required: true, message: requiredFieldMessage('documentNumber'), trigger: 'blur' }],
    warehouseCode: [{ required: true, message: requiredFieldMessage('warehouseCode'), trigger: 'blur' }],
    warehouseName: [{ required: true, message: requiredFieldMessage('warehouseName'), trigger: 'blur' }],
    areaCode: [{ required: true, message: requiredFieldMessage('storageAreaCode'), trigger: 'blur' }],
    areaName: [{ required: true, message: requiredFieldMessage('storageAreaName'), trigger: 'blur' }],
    locationCode: [{ required: true, message: requiredFieldMessage('locationCode'), trigger: 'blur' }],
    locationName: [{ required: true, message: requiredFieldMessage('locationName'), trigger: 'blur' }],
    palletCode: [{ required: true, message: requiredFieldMessage('palletNumber'), trigger: 'blur' }],
    packingCode: [{ required: true, message: requiredFieldMessage('packingNumber'), trigger: 'blur' }],
    specialInventoryFlag: [{ required: true, message: requiredFieldMessage('specialStockIndicator'), trigger: 'blur' }],
    moveDate: [{ required: true, message: requiredFieldMessage('movementTime'), trigger: 'blur' }],
    businessCode: [{ required: true, message: requiredFieldMessage('businessPartner'), trigger: 'blur' }],
    businessName: [{ required: true, message: requiredFieldMessage('partnerName'), trigger: 'blur' }],
    sapMaterialDocYear: [{ required: true, message: requiredFieldMessage('sapDocumentYear'), trigger: 'blur' }],
    sapMaterialOrderNo: [{ required: true, message: requiredFieldMessage('sapMaterialDocumentNumber'), trigger: 'blur' }],
    sapMaterialItem: [{ required: true, message: requiredFieldMessage('sapMaterialDocumentItem'), trigger: 'blur' }],
    remark: [{ required: true, message: requiredFieldMessage('remark'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询栈板SN库存移动记录列表 */
const getList = async () => {
  loading.value = true;
  if (queryParams.value.moveDate) {
    queryParams.value.moveDate = dayjs(queryParams.value.moveDate).format('YYYY-MM-DD HH:mm:ss');
  }
  const res = await listPalletInventorySnMovement(queryParams.value);
  palletInventorySnMovementList.value = res.rows;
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
  palletInventorySnMovementFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: PalletInventorySnMovementVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加栈板SN库存移动记录';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: PalletInventorySnMovementVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getPalletInventorySnMovement(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改栈板SN库存移动记录';
};

/** 提交按钮 */
const submitForm = () => {
  palletInventorySnMovementFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updatePalletInventorySnMovement(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addPalletInventorySnMovement(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: PalletInventorySnMovementVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('palletSnMovement', _ids)).finally(() => (loading.value = false));
  await delPalletInventorySnMovement(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'wms/palletInventorySnMovement/export',
    {
      ...queryParams.value
    },
    `palletInventorySnMovement_${getExportTimestamp()}.xlsx`
  );
};

onMounted(() => {
  getList();
});
</script>
