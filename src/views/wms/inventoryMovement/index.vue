<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover" class="inventory-search-header-card">
          <el-form ref="queryFormRef" :model="queryParams" label-width="auto" class="inventory-search-form">
            <el-row :gutter="16">
              <el-col :xs="24" :sm="12" :md="8" :lg="6" :xl="4">
                <el-form-item :label="$t('common.fields.movementType')" prop="moveType">
                  <HistoryInput v-model="queryParams.moveType" :config="moveTypeConfig" :placeholder="$t('common.message.enter', { field: $t('common.fields.movementType') })" @keyup.enter="handleQuery" />
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="12" :md="8" :lg="6" :xl="4">
                <el-form-item :label="$t('common.fields.documentYear')" prop="sapMaterialDocYear">
                  <HistoryInput v-model="queryParams.sapMaterialDocYear" :config="sapMaterialDocYearConfig" :placeholder="$t('common.message.enter', { field: $t('common.fields.sapDocumentYear') })" @keyup.enter="handleQuery" />
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="12" :md="8" :lg="6" :xl="4">
                <el-form-item :label="$t('common.fields.materialDocumentNumber')" prop="sapMaterialOrderNo">
                  <HistoryInput v-model="queryParams.sapMaterialOrderNo" :config="sapMaterialOrderNoConfig" :placeholder="$t('common.message.enter', { field: $t('common.fields.sapMaterialDocumentNumber') })" @keyup.enter="handleQuery" />
                </el-form-item>
              </el-col>
<!--              <el-col :xs="24" :sm="12" :md="6" :lg="4" :xl="4">
                <el-form-item label="库存方向" prop="inventoryDirection">
                  <el-select v-model="queryParams.inventoryDirection" placeholder="请选择库存方向" filterable clearable style="width: 100%">
                    <el-option v-for="dict in wms_inventory_direction" :key="dict.value" :label="dict.label" :value="dict.value" />
                  </el-select>
                </el-form-item>
              </el-col>-->
              <el-col :xs="24" :sm="12" :md="8" :lg="6" :xl="4">
                <el-form-item :label="$t('common.fields.materialCode')" prop="itemCode">
                  <HistoryInput v-model="queryParams.itemCode" :config="itemCodeConfig" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialCode') })" @keyup.enter="handleQuery" />
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="12" :md="8" :lg="6" :xl="4">
                <el-form-item :label="$t('common.fields.warehouseCode')" prop="warehouseCode">
                  <HistoryInput v-model="queryParams.warehouseCode" :config="warehouseCodeConfig" :placeholder="$t('common.message.enter', { field: $t('common.fields.warehouseCode') })" @keyup.enter="handleQuery" />
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="12" :md="8" :lg="6" :xl="4">
                <el-form-item :label="$t('common.fields.locationCode')" prop="locationCode">
                  <HistoryInput v-model="queryParams.locationCode" :config="locationCodeConfig" :placeholder="$t('common.message.enter', { field: $t('common.fields.locationCode') })" @keyup.enter="handleQuery" />
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="12" :md="12" :lg="12" :xl="8">
                <el-form-item :label="$t('common.fields.movementTime')" prop="dateTimeRange">
                  <el-date-picker v-model="queryParams.dateTimeRange" type="datetimerange" :shortcuts="shortcuts" value-format="YYYY-MM-DD HH:mm:ss" :range-separator="$t('common.label.to')" :start-placeholder="$t('common.label.startDate')" :end-placeholder="$t('common.label.endDate')" :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]" style="width: 100%" />
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="12" :md="8" :lg="6" :xl="4">
                <el-form-item :label="$t('common.fields.documentNumber')" prop="sourceDocCode">
                  <HistoryInput v-model="queryParams.sourceDocCode" :config="sourceDocCodeConfig" :placeholder="$t('common.message.enter', { field: $t('common.fields.documentNumber') })" @keyup.enter="handleQuery" />
                </el-form-item>
              </el-col>

              <el-col :xs="24" :sm="12" :md="8" :lg="6" :xl="4">
                <el-form-item :label="$t('common.fields.palletNumber')" prop="palletCode">
                  <HistoryInput v-model="queryParams.palletCode" :config="palletCodeConfig" :placeholder="$t('common.message.enter', { field: $t('common.fields.palletNumber') })" @keyup.enter="handleQuery" />
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="12" :md="8" :lg="6" :xl="4">
                <el-form-item :label="$t('common.fields.specialStockIndicator')" prop="specialInventoryFlag">
                  <el-select v-model="queryParams.specialInventoryFlag" :placeholder="$t('common.message.choose', { field: $t('common.fields.specialStockIndicator') })" filterable clearable style="width: 100%">
                    <el-option v-for="dict in wms_inventory_special_flag" :key="dict.value" :label="dict.label" :value="dict.value" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="12" :md="8" :lg="4" :xl="4">
                <el-form-item class="search-actions">
                  <el-button type="primary" icon="Search" @click="handleQuery">{{ $t('common.action.search') }}</el-button>
                  <el-button icon="Refresh" @click="resetQuery">{{ $t('common.action.reset') }}</el-button>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </el-card>
      </div>
    </transition>

    <el-card shadow="never">
      <template #header>
        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5">
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['wms:inventoryMovement:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['wms:inventoryMovement:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['wms:inventoryMovement:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['wms:inventoryMovement:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" :columns="columns" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table
        ref="inventoryMovementTableRef"
        v-loading="loading"
        :data="movementTreeData"
        row-key="rowKey"
        border
        default-expand-all
        :tree-props="{ children: 'children' }"
        :row-class-name="resolveMovementTreeRowClass"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" align="center" />
        <!--        <el-table-column label="移动记录ID" align="center" prop="id" v-if="true" />-->
        <el-table-column v-if="columns[0].visible" :label="$t('common.fields.movementType')" align="center" prop="moveType" />
        <el-table-column v-if="columns[19].visible" :label="$t('common.fields.documentYear')" align="center" prop="sapMaterialDocYear" />
        <el-table-column v-if="columns[20].visible" :label="$t('common.fields.materialDocumentNumber')" align="center" prop="sapMaterialOrderNo" min-width="110" />
        <el-table-column v-if="columns[21].visible" :label="$t('common.fields.documentItem')" align="center" prop="sapMaterialItem" />
        <el-table-column v-if="columns[1].visible" :label="$t('common.fields.movementTime')" align="center" prop="moveDate" width="160" />
        <el-table-column v-if="columns[2].visible" :label="$t('wms.auto.trackingId_0c6051')" align="center" prop="traceId" />
        <el-table-column v-if="columns[3].visible" :label="$t('common.fields.materialCode')" align="center" prop="itemCode" />
        <el-table-column v-if="columns[4].visible" :label="$t('common.fields.materialName')" align="center" prop="itemName" :show-overflow-tooltip="true" />
        <el-table-column v-if="columns[5].visible" :label="$t('common.fields.batchNumber')" align="center" prop="batchCode" />
        <el-table-column v-if="columns[6].visible" :label="$t('common.fields.stockDirection')" align="center" prop="inventoryDirection">
          <template #default="scope">
            <dict-tag :options="wms_inventory_direction" :value="scope.row.inventoryDirection" />
          </template>
        </el-table-column>
        <el-table-column v-if="columns[7].visible" :label="$t('wms.common.stockQuantity')" align="center" prop="quantity" min-width="110">
          <template #default="{ row }">{{ formatQtyWithUnit(row.quantity, row.unit) }}</template>
        </el-table-column>
        <el-table-column v-if="columns[8].visible" :label="$t('common.fields.documentTypeField')" align="center" prop="sourceDocType" />
        <el-table-column v-if="columns[9].visible" :label="$t('common.fields.documentNumber')" align="center" prop="sourceDocCode" />
        <el-table-column v-if="columns[10].visible" :label="$t('wms.auto.documentItemNumber_e1e112')" align="center" prop="sourceDocItem" />
        <el-table-column v-if="columns[11].visible" :label="$t('common.fields.orderQuantity')" align="center" prop="orderQuantity" min-width="110">
          <template #default="{ row }">{{ formatQtyWithUnit(row.orderQuantity, row.orderUnit) }}</template>
        </el-table-column>
        <el-table-column v-if="columns[12].visible" :label="$t('common.fields.conversionRatio')" align="center" prop="conversionRatio">
          <template #default="{ row }">{{ formatQty(row.conversionRatio) }}</template>
        </el-table-column>
        <el-table-column v-if="columns[13].visible" :label="$t('common.fields.warehouseCode')" align="center" prop="warehouseCode" />
        <el-table-column v-if="columns[14].visible" :label="$t('common.fields.storageAreaCode')" align="center" prop="areaCode" />
        <el-table-column v-if="columns[15].visible" :label="$t('common.fields.locationCode')" align="center" prop="locationCode" min-width="110" />
        <el-table-column v-if="columns[16].visible" :label="$t('common.fields.specialStock')" align="center" prop="specialInventoryFlag">
          <template #default="scope">
            <dict-tag :options="wms_inventory_special_flag" :value="scope.row.specialInventoryFlag" />
          </template>
        </el-table-column>
        <el-table-column v-if="columns[17].visible" :label="$t('common.fields.businessPartner')" align="center" prop="businessCode" />
        <el-table-column v-if="columns[18].visible" :label="$t('common.fields.partnerName')" align="center" prop="businessName" />

        <el-table-column v-if="columns[22].visible" :label="$t('wms.auto.inspectionLotNumber_da2037')" align="center" prop="sapInspectionNo" />
        <el-table-column v-if="columns[23].visible" :label="$t('common.label.createdAt')" align="center" prop="createTime" width="180" />
        <el-table-column v-if="columns[24].visible" :label="$t('common.fields.createdBy')" align="center" prop="createByName" />
        <el-table-column v-if="columns[25].visible" :label="$t('common.label.updatedAt')" align="center" prop="updateTime" width="180" />
        <el-table-column v-if="columns[26].visible" :label="$t('common.fields.updatedBy')" align="center" prop="updateByName" />
        <el-table-column v-if="columns[27].visible" :label="$t('wms.auto.movementReasonCode_21a458')" align="center" prop="moveReasonCode" min-width="110" show-overflow-tooltip />
        <el-table-column v-if="columns[28].visible" :label="$t('wms.common.movementReasonDescription')" align="center" prop="moveReasonDesc" min-width="140" show-overflow-tooltip />
        <el-table-column v-if="columns[29].visible" :label="$t('common.label.remark')" align="center" prop="remark" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['wms:inventoryMovement:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['wms:inventoryMovement:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改库存移动记录对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="inventoryMovementFormRef" :model="form" :rules="rules" label-width="auto">
        <el-form-item :label="$t('common.fields.materialCode')" prop="itemCode">
          <el-input v-model="form.itemCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialCode') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.materialName')" prop="itemName">
          <el-input v-model="form.itemName" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialName') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.batchNumber')" prop="batchCode">
          <el-input v-model="form.batchCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.batchNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.stockDirection')" prop="inventoryDirection">
          <el-select v-model="form.inventoryDirection" :placeholder="$t('common.message.choose', { field: $t('common.fields.stockDirection') })" filterable clearable style="width: 100%">
            <el-option v-for="dict in wms_inventory_direction" :key="dict.value" :label="dict.label" :value="dict.value" />
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('common.fields.relatedMovementId')" prop="relatedMoveId">
          <el-input v-model="form.relatedMoveId" :placeholder="$t('common.message.enter', { field: $t('common.fields.relatedMovementId') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.quantity')" prop="quantity">
          <el-input v-model="form.quantity" :placeholder="$t('common.message.enter', { field: $t('common.fields.quantity') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.stockUnit')" prop="unit">
          <el-input v-model="form.unit" :placeholder="$t('common.message.enter', { field: $t('common.fields.stockUnit') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.documentNumber')" prop="sourceDocCode">
          <el-input v-model="form.sourceDocCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.documentNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.auto.documentItemNumber_e1e112')" prop="sourceDocItem">
          <el-input v-model="form.sourceDocItem" :placeholder="$t('wms.auto.pleaseEnterTheDocument_d2d7d5')" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.orderQuantity')" prop="orderQuantity">
          <el-input v-model="form.orderQuantity" :placeholder="$t('common.message.enter', { field: $t('common.fields.orderQuantity') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.orderUnit')" prop="orderUnit">
          <el-input v-model="form.orderUnit" :placeholder="$t('common.message.enter', { field: $t('common.fields.orderUnit') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.conversionRatio')" prop="conversionRatio">
          <el-input v-model="form.conversionRatio" :placeholder="$t('common.message.enter', { field: $t('common.fields.conversionRatio') })" />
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
        <el-form-item :label="$t('common.fields.documentYear')" prop="sapMaterialDocYear">
          <el-input v-model="form.sapMaterialDocYear" :placeholder="$t('common.message.enter', { field: $t('common.fields.sapDocumentYear') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.materialDocumentNumber')" prop="sapMaterialOrderNo">
          <el-input v-model="form.sapMaterialOrderNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.sapMaterialDocumentNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.documentItem')" prop="sapMaterialItem">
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

<script setup name="InventoryMovement" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { computed, ref } from 'vue';
import { listInventoryMovement, getInventoryMovement, delInventoryMovement, addInventoryMovement, updateInventoryMovement } from '@/api/wms/inventoryMovement';
import { InventoryMovementVO, InventoryMovementQuery, InventoryMovementForm } from '@/api/wms/inventoryMovement/types';
import { formatQty, formatQtyWithUnit } from '@/utils/ruoyi';
import HistoryInput from '@/components/HistoryInput/index.vue';
import { HistoryConfig } from '@/types/history';
import { buildMovementDisplayGroups, buildReverseTreeTableData, ReverseTreeRow } from '@/views/wms/inventoryReverse/utils/reverseMovement';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { wms_inventory_special_flag, wms_inventory_type, wms_inventory_direction } = toRefs<any>(proxy?.useDict('wms_inventory_special_flag', 'wms_inventory_type', 'wms_inventory_direction'));
const inventoryMovementList = ref<InventoryMovementVO[]>([]);
const inventoryMovementTableRef = ref();

const movementTreeData = computed(() => buildReverseTreeTableData(buildMovementDisplayGroups(inventoryMovementList.value)));

const resolveMovementTreeRowClass = ({ row }: { row: ReverseTreeRow }) => (row.children?.length ? 'movement-tree-parent-row' : '');

const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const showAdvancedSearch = ref(false);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const inventoryMovementFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: InventoryMovementForm = {
  id: undefined,
  moveType: undefined,
  itemCode: undefined,
  itemName: undefined,
  batchCode: undefined,
  inventoryDirection: undefined,
  relatedMoveId: undefined,
  quantity: undefined,
  unit: undefined,
  sourceDocType: undefined,
  sourceDocCode: undefined,
  sourceDocItem: undefined,
  orderQuantity: undefined,
  orderUnit: undefined,
  conversionRatio: undefined,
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
const data = reactive<PageData<InventoryMovementForm, InventoryMovementQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    moveType: undefined,
    itemCode: undefined,
    itemName: undefined,
    batchCode: undefined,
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
    dateTimeRange: undefined,
    params: {}
  },
  rules: {}
});

const { queryParams, form, rules } = toRefs(data);

// 快捷时间选择
const shortcuts = [
  { text: translateMessage('wms.auto.today_17e83c'), value: () => [new Date(new Date().toDateString()), new Date(new Date().toDateString() + ' 23:59:59')] },
  {
    text: translateMessage('wms.auto.yesterday_59c4fc'),
    value: () => {
      const now = new Date();
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
      const end = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      return [start, end];
    }
  },
  {
    text: translateMessage('wms.auto.lastDays_d629ef'),
    value: () => {
      const now = new Date();
      const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 2);
      return [start, end];
    }
  },
  {
    text: translateMessage('wms.auto.lastDays_fc1184'),
    value: () => {
      const now = new Date();
      const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6);
      return [start, end];
    }
  },
  {
    text: translateMessage('wms.auto.lastDays_cb892b'),
    value: () => {
      const now = new Date();
      const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29);
      return [start, end];
    }
  }
];

// 搜索历史记录配置
const moveTypeConfig: HistoryConfig = {
  key: 'moveType',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'inventoryMovement',
  autoSave: true,
  component: {
    showDropdown: true,
    showTime: false,
    showDelete: true,
    dropdownMaxHeight: '300px'
  }
};

const itemCodeConfig: HistoryConfig = {
  key: 'itemCode',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'inventoryMovement',
  autoSave: true,
  component: {
    showDropdown: true,
    showTime: false,
    showDelete: true,
    dropdownMaxHeight: '300px'
  }
};

const warehouseCodeConfig: HistoryConfig = {
  key: 'warehouseCode',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'inventoryMovement',
  autoSave: true,
  component: {
    showDropdown: true,
    showTime: false,
    showDelete: true,
    dropdownMaxHeight: '300px'
  }
};

const sapMaterialOrderNoConfig: HistoryConfig = {
  key: 'sapMaterialOrderNo',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'inventoryMovement',
  autoSave: true,
  component: {
    showDropdown: true,
    showTime: false,
    showDelete: true,
    dropdownMaxHeight: '300px'
  }
};

const batchCodeConfig: HistoryConfig = {
  key: 'batchCode',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'inventoryMovement',
  autoSave: true,
  component: {
    showDropdown: true,
    showTime: false,
    showDelete: true,
    dropdownMaxHeight: '300px'
  }
};

const sourceDocCodeConfig: HistoryConfig = {
  key: 'sourceDocCode',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'inventoryMovement',
  autoSave: true,
  component: {
    showDropdown: true,
    showTime: false,
    showDelete: true,
    dropdownMaxHeight: '300px'
  }
};

const locationCodeConfig: HistoryConfig = {
  key: 'locationCode',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'inventoryMovement',
  autoSave: true,
  component: {
    showDropdown: true,
    showTime: false,
    showDelete: true,
    dropdownMaxHeight: '300px'
  }
};

const palletCodeConfig: HistoryConfig = {
  key: 'palletCode',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'inventoryMovement',
  autoSave: true,
  component: {
    showDropdown: true,
    showTime: false,
    showDelete: true,
    dropdownMaxHeight: '300px'
  }
};

const sapMaterialDocYearConfig: HistoryConfig = {
  key: 'sapMaterialDocYear',
  storage: 'indexedDB',
  maxSize: 10,
  page: 'inventoryMovement',
  autoSave: true,
  component: {
    showDropdown: true,
    showTime: false,
    showDelete: true,
    dropdownMaxHeight: '300px'
  }
};

const columns = ref<FieldOption[]>([
  { key: 0, label: translateMessage('common.fields.movementType'), visible: true, children: [] },
  { key: 1, label: translateMessage('common.fields.movementTime'), visible: true, children: [] },
  { key: 2, label: translateMessage('wms.auto.trackingId_0c6051'), visible: false, children: [] },
  { key: 3, label: translateMessage('common.fields.materialCode'), visible: true, children: [] },
  { key: 4, label: translateMessage('common.fields.materialName'), visible: true, children: [] },
  { key: 5, label: translateMessage('common.fields.batchNumber'), visible: true, children: [] },
  { key: 6, label: translateMessage('common.fields.stockDirection'), visible: true, children: [] },
  { key: 7, label: translateMessage('wms.common.stockQuantity'), visible: true, children: [] },
  { key: 8, label: translateMessage('common.fields.documentTypeField'), visible: false, children: [] },
  { key: 9, label: translateMessage('common.fields.documentNumber'), visible: true, children: [] },
  { key: 10, label: translateMessage('wms.auto.documentItemNumber_e1e112'), visible: true, children: [] },
  { key: 11, label: translateMessage('common.fields.orderQuantity'), visible: true, children: [] },
  { key: 12, label: translateMessage('common.fields.conversionRatio'), visible: false, children: [] },
  { key: 13, label: translateMessage('common.fields.warehouseCode'), visible: false, children: [] },
  { key: 14, label: translateMessage('common.fields.storageAreaCode'), visible: false, children: [] },
  { key: 15, label: translateMessage('common.fields.locationCode'), visible: true, children: [] },
  { key: 16, label: translateMessage('common.fields.specialStock'), visible: true, children: [] },
  { key: 17, label: translateMessage('common.fields.businessPartner'), visible: false, children: [] },
  { key: 18, label: translateMessage('common.fields.partnerName'), visible: false, children: [] },
  { key: 19, label: translateMessage('common.fields.documentYear'), visible: false, children: [] },
  { key: 20, label: translateMessage('common.fields.materialDocumentNumber'), visible: true, children: [] },
  { key: 21, label: translateMessage('common.fields.documentItem'), visible: true, children: [] },
  { key: 22, label: translateMessage('wms.auto.inspectionLotNumber_da2037'), visible: false, children: [] },
  { key: 23, label: translateMessage('common.label.createdAt'), visible: false, children: [] },
  { key: 24, label: translateMessage('common.fields.createdBy'), visible: false, children: [] },
  { key: 25, label: translateMessage('common.label.updatedAt'), visible: false, children: [] },
  { key: 26, label: translateMessage('common.fields.updatedBy'), visible: false, children: [] },
  { key: 27, label: translateMessage('wms.auto.movementReasonCode_21a458'), visible: false, children: [] },
  { key: 28, label: translateMessage('wms.common.movementReasonDescription'), visible: false, children: [] },
  { key: 29, label: translateMessage('common.fields.remark'), visible: false, children: [] }
]);

/** 查询库存移动记录列表 */
const getList = async () => {
  loading.value = true;
  const res = await listInventoryMovement(queryParams.value);
  inventoryMovementList.value = res.rows;
  total.value = res.total;
  loading.value = false;
};

/** 移动时间范围变更 */
const handleDateTimeRangeChange = (val: [string, string] | null) => {
  if (val) {
    queryParams.value.params.moveStartTime = val[0];
    queryParams.value.params.moveEndTime = val[1];
  } else {
    queryParams.value.params.moveStartTime = undefined;
    queryParams.value.params.moveEndTime = undefined;
  }
  handleQuery();
};

/** 取消按钮 */
const cancel = () => {
  reset();
  dialog.visible = false;
};

/** 表单重置 */
const reset = () => {
  form.value = { ...initFormData };
  inventoryMovementFormRef.value?.resetFields();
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

/** 切换高级搜索显示状态 */
const toggleAdvancedSearch = () => {
  showAdvancedSearch.value = !showAdvancedSearch.value;
};

/** 多选框选中数据（树表含 101 主行与 543 子行，均按移动记录 id 处理） */
const handleSelectionChange = (selection: ReverseTreeRow[]) => {
  ids.value = selection.map((item) => item.id).filter((id) => id != null) as Array<string | number>;
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加库存移动记录';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: InventoryMovementVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getInventoryMovement(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改库存移动记录';
};

/** 提交按钮 */
const submitForm = () => {
  inventoryMovementFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateInventoryMovement(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addInventoryMovement(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: InventoryMovementVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('stockMovement', _ids)).finally(() => (loading.value = false));
  await delInventoryMovement(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'wms/inventoryMovement/export',
    {
      ...queryParams.value
    },
    `inventoryMovement_${getExportTimestamp()}.xlsx`
  );
};

onMounted(() => {
  getList();
});
</script>

<style lang="scss" scoped>
/* 历史下拉不被搜索卡片裁剪 */
.inventory-search-header-card,
.inventory-search-header-card :deep(.el-card__body) {
  overflow: visible;
}

.inventory-search-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.inventory-search-form :deep(.el-form-item__content) {
  flex: 1;
}

.inventory-search-form :deep(.el-date-editor) {
  width: 100%;
}

.inventory-search-form .search-actions :deep(.el-form-item__content) {
  flex-wrap: wrap;
  gap: 0;
}

:deep(.movement-tree-parent-row) {
  font-weight: 500;
}
</style>
