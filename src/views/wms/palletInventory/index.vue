<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item :label="$t('fields.palletNumber')" prop="palletCode">
              <el-input v-model="queryParams.palletCode" :placeholder="$t('common.enter', { field: $t('fields.palletNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('fields.workOrderNumber')" prop="workOrderNo">
              <el-input v-model="queryParams.workOrderNo" :placeholder="$t('common.enter', { field: $t('fields.workOrderNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="物料标识卡" prop="materialSn">
              <el-input v-model="queryParams.materialSn" placeholder="请输入物料标识卡" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('fields.batchNumber')" prop="batchCode">
              <el-input v-model="queryParams.batchCode" :placeholder="$t('common.enter', { field: $t('fields.batchNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('fields.materialCode')" prop="itemCode">
              <el-input v-model="queryParams.itemCode" :placeholder="$t('common.enter', { field: $t('fields.materialCode') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('fields.warehouseCode')" prop="warehouseCode">
              <el-input v-model="queryParams.warehouseCode" :placeholder="$t('common.enter', { field: $t('fields.warehouseCode') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('fields.materialDocumentNumber')" prop="materialOrderNo">
              <el-input v-model="queryParams.materialOrderNo" :placeholder="$t('common.enter', { field: $t('fields.materialDocumentNumber') })" clearable @keyup.enter="handleQuery" />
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
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['wms:palletInventory:add']">{{ $t('common.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['wms:palletInventory:edit']">{{ $t('common.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['wms:palletInventory:remove']">{{ $t('common.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['wms:palletInventory:export']">{{ $t('common.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" :columns="columns"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="palletInventoryList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column v-if="columns[0].visible" :label="$t('fields.palletNumber')" align="center" prop="palletCode" fixed="left" />
        <el-table-column v-if="columns[1].visible" :label="$t('fields.workOrderNumber')" align="center" prop="workOrderNo" fixed="left" />
        <el-table-column v-if="columns[2].visible" :label="$t('fields.materialCode')" align="left" prop="itemCode" />
        <el-table-column v-if="columns[3].visible" :label="$t('fields.materialName')" align="center" prop="itemName" max-width="200" show-overflow-tooltip />
        <el-table-column v-if="columns[4].visible" :label="$t('pageLabels.nextProcessLabel')" align="center" prop="nextStepOrderNo">
          <template #default="scope">
            <span>{{ scope.row.nextStepOrderNo || '-' }} {{ scope.row.nextStepWorkCenter || '' }}</span>
          </template>
        </el-table-column>
        <el-table-column v-if="columns[5].visible" label="下制程单位" align="center" prop="nextStepOrderNo">
          <template #default="scope">
            <span>{{ scope.row.nextStepOrderNo ? scope.row.nextStepDeptName : '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column v-if="columns[6].visible" :label="$t('fields.unrestrictedQuantity')" align="center" prop="availableQuantity" min-width="90" />
        <el-table-column v-if="columns[7].visible" :label="$t('fields.inspectionQuantity')" align="center" prop="inspectionQuantity" />
        <el-table-column v-if="columns[8].visible" :label="$t('fields.blockedQuantity')" align="center" prop="blockedQuantity" />
        <el-table-column v-if="columns[9].visible" :label="$t('fields.unit')" align="center" prop="unit" />
        <el-table-column v-if="columns[10].visible" :label="$t('fields.warehouseCode')" align="center" prop="warehouseCode" />
        <el-table-column v-if="columns[11].visible" :label="$t('fields.storageAreaCode')" align="center" prop="areaCode" />
        <el-table-column v-if="columns[12].visible" :label="$t('fields.locationCode')" align="center" prop="locationCode" />
        <el-table-column v-if="columns[13].visible" label="物料标识卡" align="center" prop="materialSn" min-width="120" />
        <el-table-column v-if="columns[14].visible" :label="$t('fields.batchNumber')" align="center" prop="batchCode" />
        <el-table-column v-if="columns[15].visible" :label="$t('fields.documentYear')" align="center" prop="materialDocYear" />
        <el-table-column v-if="columns[16].visible" :label="$t('fields.materialDocumentNumber')" align="center" prop="materialOrderNo" />
        <el-table-column v-if="columns[17].visible" label="文件项次" align="center" prop="materialItem" />
        <el-table-column v-if="columns[18].visible" :label="$t('common.remark')" align="center" prop="remark" />
        <el-table-column :label="$t('common.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['wms:palletInventory:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['wms:palletInventory:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改栈板库存明细对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="palletInventoryFormRef" :model="form" :rules="rules" label-width="auto">
        <el-form-item :label="$t('fields.palletNumber')" prop="palletCode">
          <el-input v-model="form.palletCode" :placeholder="$t('common.enter', { field: $t('fields.palletNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.workOrderNumber')" prop="workOrderNo">
          <el-input v-model="form.workOrderNo" :placeholder="$t('common.enter', { field: $t('fields.workOrderNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.materialCardBarcode')" prop="materialSn">
          <el-input v-model="form.materialSn" :placeholder="$t('common.enter', { field: $t('fields.materialCardBarcode') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.batchNumber')" prop="batchCode">
          <el-input v-model="form.batchCode" :placeholder="$t('common.enter', { field: $t('fields.batchNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.unrestrictedQuantity')" prop="availableQuantity">
          <el-input v-model="form.availableQuantity" :placeholder="$t('common.enter', { field: $t('fields.unrestrictedQuantity') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.inspectionQuantity')" prop="inspectionQuantity">
          <el-input v-model="form.inspectionQuantity" :placeholder="$t('common.enter', { field: $t('fields.inspectionQuantity') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.blockedQuantity')" prop="blockedQuantity">
          <el-input v-model="form.blockedQuantity" :placeholder="$t('common.enter', { field: $t('fields.blockedQuantity') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.scrapQuantityField')" prop="scrappedQuantity">
          <el-input v-model="form.scrappedQuantity" :placeholder="$t('common.enter', { field: $t('fields.scrapQuantityField') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.unit')" prop="unit">
          <el-input v-model="form.unit" :placeholder="$t('common.enter', { field: $t('fields.unit') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.itemNumber')" prop="itemCode">
          <el-input v-model="form.itemCode" :placeholder="$t('common.enter', { field: $t('fields.itemNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.materialName')" prop="itemName">
          <el-input v-model="form.itemName" :placeholder="$t('common.enter', { field: $t('fields.materialName') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.stockType')" prop="inventoryType">
          <el-select v-model="form.inventoryType" :placeholder="$t('common.choose', { field: $t('fields.stockType') })">
            <el-option v-for="dict in wms_inventory_type" :key="dict.value" :label="dict.label" :value="dict.value"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('fields.documentYear')" prop="materialDocYear">
          <el-input v-model="form.materialDocYear" :placeholder="$t('common.enter', { field: $t('fields.documentYear') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.materialDocumentNumber')" prop="materialOrderNo">
          <el-input v-model="form.materialOrderNo" :placeholder="$t('common.enter', { field: $t('fields.materialDocumentNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.materialDocumentItem')" prop="materialItem">
          <el-input v-model="form.materialItem" :placeholder="$t('common.enter', { field: $t('fields.materialDocumentItem') })" />
        </el-form-item>
        <el-form-item :label="$t('fields.productionDate')" prop="productDate">
          <el-date-picker clearable v-model="form.productDate" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('common.choose', { field: $t('fields.productionDate') })"> </el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('fields.expirationDate')" prop="expireDate">
          <el-date-picker clearable v-model="form.expireDate" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('common.choose', { field: $t('fields.expirationDate') })"> </el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('common.remark')" prop="remark">
          <el-input v-model="form.remark" :placeholder="$t('common.enter', { field: $t('fields.remark') })" />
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

<script setup name="PalletInventory" lang="ts">
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { listPalletInventory, getPalletInventory, delPalletInventory, addPalletInventory, updatePalletInventory } from '@/api/wms/palletInventory';
import { PalletInventoryVO, PalletInventoryQuery, PalletInventoryForm } from '@/api/wms/palletInventory/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { wms_inventory_status, wms_stock_in_status, wms_inventory_type } = toRefs<any>(proxy?.useDict('wms_inventory_status', 'wms_stock_in_status', 'wms_inventory_type'));

const palletInventoryList = ref<PalletInventoryVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const palletInventoryFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: PalletInventoryForm = {
  id: undefined,
  palletCode: undefined,
  workOrderNo: undefined,
  materialSn: undefined,
  batchCode: undefined,
  availableQuantity: undefined,
  inspectionQuantity: undefined,
  blockedQuantity: undefined,
  scrappedQuantity: undefined,
  unit: undefined,
  itemCode: undefined,
  itemName: undefined,
  inventoryType: undefined,
  inventoryStatus: undefined,
  stockInStatus: undefined,
  materialDocYear: undefined,
  materialOrderNo: undefined,
  materialItem: undefined,
  productDate: undefined,
  expireDate: undefined,
  remark: undefined
};
const data = reactive<PageData<PalletInventoryForm, PalletInventoryQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    palletCode: undefined,
    workOrderNo: undefined,
    materialSn: undefined,
    batchCode: undefined,
    availableQuantity: undefined,
    inspectionQuantity: undefined,
    blockedQuantity: undefined,
    scrappedQuantity: undefined,
    unit: undefined,
    itemCode: undefined,
    itemName: undefined,
    inventoryType: undefined,
    inventoryStatus: undefined,
    stockInStatus: undefined,
    materialDocYear: undefined,
    materialOrderNo: undefined,
    materialItem: undefined,
    productDate: undefined,
    expireDate: undefined,
    params: {}
  },
  rules: {
    id: [{ required: true, message: requiredFieldMessage('uniqueId'), trigger: 'blur' }],
    palletCode: [{ required: true, message: requiredFieldMessage('palletNumber'), trigger: 'blur' }],
    workOrderNo: [{ required: true, message: requiredFieldMessage('workOrderNumber'), trigger: 'blur' }],
    materialSn: [{ required: true, message: requiredFieldMessage('materialCardBarcode'), trigger: 'blur' }],
    batchCode: [{ required: true, message: requiredFieldMessage('batchNumber'), trigger: 'blur' }],
    availableQuantity: [{ required: true, message: requiredFieldMessage('unrestrictedQuantity'), trigger: 'blur' }],
    inspectionQuantity: [{ required: true, message: requiredFieldMessage('inspectionQuantity'), trigger: 'blur' }],
    blockedQuantity: [{ required: true, message: requiredFieldMessage('blockedQuantity'), trigger: 'blur' }],
    scrappedQuantity: [{ required: true, message: requiredFieldMessage('scrapQuantityField'), trigger: 'blur' }],
    unit: [{ required: true, message: requiredFieldMessage('unit'), trigger: 'blur' }],
    itemCode: [{ required: true, message: requiredFieldMessage('itemNumber'), trigger: 'blur' }],
    itemName: [{ required: true, message: requiredFieldMessage('materialOrDeviceName'), trigger: 'blur' }],
    inventoryType: [{ required: true, message: requiredFieldMessage('stockTypeNNormalK'), trigger: 'change' }],
    inventoryStatus: [{ required: true, message: requiredFieldMessage('stockStatus'), trigger: 'change' }],
    stockInStatus: [{ required: true, message: requiredFieldMessage('receiptStatus'), trigger: 'change' }],
    materialDocYear: [{ required: true, message: requiredFieldMessage('documentYear'), trigger: 'blur' }],
    materialOrderNo: [{ required: true, message: requiredFieldMessage('materialDocumentNumber'), trigger: 'blur' }],
    materialItem: [{ required: true, message: requiredFieldMessage('materialDocumentItem'), trigger: 'blur' }],
    productDate: [{ required: true, message: requiredFieldMessage('productionDate'), trigger: 'blur' }],
    expireDate: [{ required: true, message: requiredFieldMessage('expirationDate'), trigger: 'blur' }],
    remark: [{ required: true, message: requiredFieldMessage('remark'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

const columns = ref<FieldOption[]>([
  { key: 1, label: '栈板编号', visible: true },
  { key: 2, label: '工单号', visible: true },
  { key: 3, label: '物料编码', visible: true },
  { key: 4, label: '物料名称', visible: true },
  { key: 5, label: '下制程', visible: true },
  { key: 6, label: '下制程单位', visible: true },
  { key: 7, label: '非限制数量', visible: true },
  { key: 8, label: '质检数量', visible: false },
  { key: 9, label: '冻结数量', visible: false },
  { key: 10, label: '单位', visible: true },
  { key: 11, label: '仓库编码', visible: false },
  { key: 12, label: '库区编码', visible: false },
  { key: 13, label: '库位编码', visible: true },
  { key: 14, label: '物料标识卡', visible: false },
  { key: 15, label: '批次号', visible: false },
  { key: 16, label: '凭证年度', visible: false },
  { key: 17, label: '物料凭证号', visible: false },
  { key: 18, label: '文件项次', visible: false },
  { key: 19, label: '备注', visible: false }
]);

/** 查询栈板库存明细列表 */
const getList = async () => {
  loading.value = true;
  const res = await listPalletInventory(queryParams.value);
  palletInventoryList.value = res.rows;
  res.rows.forEach((item) => {
    item.workOrderNo = item.sourceDocCode;
  });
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
  palletInventoryFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: PalletInventoryVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加栈板库存明细';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: PalletInventoryVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getPalletInventory(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改栈板库存明细';
};

/** 提交按钮 */
const submitForm = () => {
  palletInventoryFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updatePalletInventory(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addPalletInventory(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: PalletInventoryVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('palletStockDetail', _ids)).finally(() => (loading.value = false));
  await delPalletInventory(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.deleted'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'wms/palletInventory/export',
    {
      ...queryParams.value
    },
    `palletInventory_${new Date().getTime()}.xlsx`
  );
};

onMounted(() => {
  getList();
});
</script>
