<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item :label="$t('common.fields.reservationNumber')" prop="reservationCode">
              <el-input v-model="queryParams.reservationCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.reservationNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.palletNumber')" prop="palletCode">
              <el-input v-model="queryParams.palletCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.palletNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.materialCode')" prop="itemCode">
              <el-input v-model="queryParams.itemCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialCode') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.locationCode')" prop="locationCode">
              <el-input v-model="queryParams.locationCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.locationCode') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.targetLocationCode')" prop="targetLocationCode">
              <el-input v-model="queryParams.targetLocationCode" :placeholder="$t('wms.common.enterTargetLocation')" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.reservationTime')" prop="reservationDateTimeRange">
              <el-date-picker
                v-model="queryParams.reservationDateTimeRange"
                type="datetimerange"
                :shortcuts="shortcuts"
                value-format="YYYY-MM-DD HH:mm:ss"
                range-separator="-"
                :start-placeholder="$t('common.message.choose', { field: $t('common.label.startDate') })"
                :end-placeholder="$t('common.message.choose', { field: $t('common.label.endDate') })"
                :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]"
              />
            </el-form-item>
            <el-form-item :label="$t('wms.auto.shipmentTime_b94f30')" prop="shippedDateTimeRange">
              <el-date-picker
                v-model="queryParams.shippedDateTimeRange"
                type="datetimerange"
                :shortcuts="shortcuts"
                value-format="YYYY-MM-DD HH:mm:ss"
                range-separator="-"
                :start-placeholder="$t('common.message.choose', { field: $t('common.label.startDate') })"
                :end-placeholder="$t('common.message.choose', { field: $t('common.label.endDate') })"
                :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleQuery">{{ $t('common.action.search') }}</el-button>
              <el-button icon="Refresh" @click="resetQuery">{{ $t('common.action.reset') }}</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </div>
    </transition>

    <!-- 预约状态标签页 -->
    <el-tabs v-model="currentStatus" @tab-change="handleStatusChange">
      <el-tab-pane name="">
        <template #label>
          <el-badge :value="allCount" class="item" color="#67c23a" :offset="[10, 0]" :max="9999999999">
            <span>{{ $t('common.fields.all') }}</span>
          </el-badge>
        </template>
      </el-tab-pane>

      <el-tab-pane name="1">
        <template #label>
          <el-badge :value="reservedCount" class="item" color="#409EFF" :offset="[10, 0]" :max="9999999999">
            <span>{{ $t('wms.auto.appointmentMade_7eb895') }}</span>
          </el-badge>
        </template>
      </el-tab-pane>

      <el-tab-pane name="2">
        <template #label>
          <el-badge :value="shippedCount" class="item" color="#e6a23c" :offset="[10, 0]" :max="9999999999">
            <span>{{ $t('wms.auto.shipped_434095') }}</span>
          </el-badge>
        </template>
      </el-tab-pane>

      <el-tab-pane name="-1">
        <template #label>
          <el-badge :value="cancelledCount" class="item" color="#f56c6c" :offset="[10, 0]" :max="9999999999">
            <span>{{ $t('common.message.cancelled') }}</span>
          </el-badge>
        </template>
      </el-tab-pane>
    </el-tabs>

    <el-card shadow="never">
      <template #header>
        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5">
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['wms:palletInventoryReservationHistory:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['wms:palletInventoryReservationHistory:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['wms:palletInventoryReservationHistory:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['wms:palletInventoryReservationHistory:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button
              v-if="currentStatus == '1' || currentStatus == ''"
              type="success"
              plain
              icon="Check"
              @click="handleConfirmReceipt"
              :disabled="multiple"
              v-hasPermi="['wms:palletInventoryReservationHistory:confirmReceipt']"
              >{{ $t('wms.auto.confirmReceipt_7342d4') }}</el-button
            >
          </el-col>

          <right-toolbar v-model:showSearch="showSearch" :columns="columns" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="palletInventoryReservationHistoryList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column v-if="columns[0].visible" :label="$t('common.fields.reservationNumber')" align="center" prop="reservationCode" />
        <el-table-column v-if="columns[1].visible" :label="$t('common.fields.reservationTime')" align="center" prop="reservationDate" />

        <el-table-column v-if="columns[2].visible" :label="$t('common.fields.reservationStatus')" align="center" prop="reservationStatus">
          <template #default="scope">
            <dict-tag :options="wms_reservation_status" :value="scope.row.reservationStatus" />
          </template>
        </el-table-column>
        <el-table-column v-if="columns[3].visible" :label="$t('common.fields.reservedQuantity')" align="center" prop="reservationQuantity" />
        <el-table-column v-if="columns[4].visible" :label="$t('wms.auto.shipmentTime_b94f30')" align="center" prop="shippedDate" />
        <el-table-column v-if="columns[5].visible" :label="$t('common.fields.shippedQuantity')" align="center" prop="shippedDate" />
        <el-table-column v-if="columns[6].visible" :label="$t('common.fields.palletNumber')" align="center" prop="palletCode" />
        <el-table-column v-if="columns[7].visible" :label="$t('common.fields.packingNumber')" align="center" prop="packingCode" />
        <el-table-column v-if="columns[8].visible" :label="$t('wms.auto.materialIdentificationCardSn_ca99bc')" align="center" prop="materialSn" />
        <el-table-column v-if="columns[9].visible" :label="$t('common.fields.materialCode')" align="center" prop="itemCode" />
        <el-table-column v-if="columns[10].visible" :label="$t('common.fields.materialName')" align="center" prop="itemName" show-overflow-tooltip />
        <el-table-column v-if="columns[11].visible" :label="$t('common.fields.batchNumber')" align="center" prop="batchCode" />
        <el-table-column v-if="columns[12].visible" :label="$t('common.fields.specialStockIndicator')" align="center" prop="specialInventoryFlag">
          <template #default="scope">
            <dict-tag :options="wms_inventory_special_flag" :value="scope.row.specialInventoryFlag" />
          </template>
        </el-table-column>
        <el-table-column v-if="columns[13].visible" :label="$t('common.fields.unit')" align="center" prop="unit" />
        <el-table-column v-if="columns[14].visible" :label="$t('common.fields.reservedBy')" align="center" prop="reservedName" />
        <el-table-column v-if="columns[15].visible" :label="$t('common.fields.documentTypeField')" align="center" prop="sourceDocType" />
        <el-table-column v-if="columns[16].visible" :label="$t('common.fields.documentNumber')" align="center" prop="sourceDocCode" />
        <el-table-column v-if="columns[17].visible" :label="$t('common.fields.warehouseCode')" align="center" prop="warehouseCode" />
        <el-table-column v-if="columns[18].visible" :label="$t('common.fields.storageAreaCode')" align="center" prop="areaCode" />
        <el-table-column v-if="columns[19].visible" :label="$t('common.fields.locationCode')" align="center" prop="locationCode" />
        <el-table-column v-if="columns[20].visible" :label="$t('common.fields.targetWarehouseCode')" align="center" prop="targetWarehouseCode" />
        <el-table-column v-if="columns[21].visible" :label="$t('common.fields.targetAreaCode')" align="center" prop="targetAreaCode" />
        <el-table-column v-if="columns[22].visible" :label="$t('common.fields.targetLocationCode')" align="center" prop="targetLocationCode" />
        <el-table-column v-if="columns[23].visible" :label="$t('common.fields.businessPartner')" align="center" prop="businessCode" />
        <el-table-column v-if="columns[24].visible" :label="$t('common.fields.businessPartnerName')" align="center" prop="businessName" />
        <el-table-column v-if="columns[25].visible" :label="$t('common.label.remark')" align="center" prop="remark" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width" fixed="right">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['wms:palletInventoryReservationHistory:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['wms:palletInventoryReservationHistory:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改栈板库存预约记录对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="700px" append-to-body>
      <el-form ref="palletInventoryReservationHistoryFormRef" :model="form" :rules="rules" label-width="auto">
        <el-form-item :label="$t('common.fields.reservationNumber')" prop="reservationCode">
          <el-input v-model="form.reservationCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.reservationNumber') })" />
        </el-form-item>
        <!--        <el-form-item label="预约时间" prop="reservationDate">
          <el-date-picker clearable v-model="form.reservationDate" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" placeholder="请选择预约时间"> </el-date-picker>
        </el-form-item>
        <el-form-item label="已发货时间" prop="shippedDate">
          <el-date-picker clearable v-model="form.shippedDate" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" placeholder="请选择已发货时间"> </el-date-picker>
        </el-form-item>-->
        <el-form-item :label="$t('common.fields.reservationStatus')" prop="reservationStatus">
          <el-select v-model="form.reservationStatus" :placeholder="$t('common.message.choose', { field: $t('common.fields.reservationStatus') })">
            <el-option v-for="dict in wms_reservation_status" :key="dict.value" :label="dict.label" :value="parseInt(dict.value)"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('common.fields.reservedQuantity')" prop="reservationQuantity">
          <el-input v-model="form.reservationQuantity" :placeholder="$t('common.message.enter', { field: $t('common.fields.reservedQuantity') })" />
        </el-form-item>
        <!--        <el-form-item label="实际数量" prop="actualQuantity">
          <el-input v-model="form.actualQuantity" placeholder="请输入实际数量" />
        </el-form-item>
        <el-form-item label="栈板库存记录ID" prop="palletInventoryId">
          <el-input v-model="form.palletInventoryId" placeholder="请输入栈板库存记录ID" />
        </el-form-item>
        <el-form-item label="栈板编号" prop="palletCode">
          <el-input v-model="form.palletCode" placeholder="请输入栈板编号" />
        </el-form-item>
        <el-form-item label="打包编号" prop="packingCode">
          <el-input v-model="form.packingCode" placeholder="请输入打包编号" />
        </el-form-item>
        <el-form-item label="物料标识卡SN" prop="materialSn">
          <el-input v-model="form.materialSn" placeholder="请输入物料标识卡SN" />
        </el-form-item>
        <el-form-item label="物料编码" prop="itemCode">
          <el-input v-model="form.itemCode" placeholder="请输入物料编码" />
        </el-form-item>
        <el-form-item label="物料名称" prop="itemName">
          <el-input v-model="form.itemName" placeholder="请输入物料名称" />
        </el-form-item>
        <el-form-item label="批次号" prop="batchCode">
          <el-input v-model="form.batchCode" placeholder="请输入批次号" />
        </el-form-item>
        <el-form-item label="特殊库存标识" prop="specialInventoryFlag">
          <el-select v-model="form.specialInventoryFlag" placeholder="请选择特殊库存标识">
            <el-option v-for="dict in wms_inventory_special_flag" :key="dict.value" :label="dict.label" :value="dict.value"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="单位" prop="unit">
          <el-input v-model="form.unit" placeholder="请输入单位" />
        </el-form-item>
        <el-form-item label="预约人" prop="reservedBy">
          <el-input v-model="form.reservedBy" placeholder="请输入预约人" />
        </el-form-item>
        <el-form-item label="单据编号" prop="sourceDocCode">
          <el-input v-model="form.sourceDocCode" placeholder="请输入单据编号" />
        </el-form-item>
        <el-form-item label="仓库编码" prop="warehouseCode">
          <el-input v-model="form.warehouseCode" placeholder="请输入仓库编码" />
        </el-form-item>
        <el-form-item label="库区编码" prop="areaCode">
          <el-input v-model="form.areaCode" placeholder="请输入库区编码" />
        </el-form-item>
        <el-form-item label="库位编码" prop="locationCode">
          <el-input v-model="form.locationCode" placeholder="请输入库位编码" />
        </el-form-item>-->
        <!--        <el-form-item label="目标仓库编码" prop="targetWarehouseCode">
          <el-input v-model="form.targetWarehouseCode" placeholder="请输入目标仓库编码" />
        </el-form-item>
        <el-form-item label="目标库区编码" prop="targetAreaCode">
          <el-input v-model="form.targetAreaCode" placeholder="请输入目标库区编码" />
        </el-form-item>-->
        <el-form-item :label="$t('common.fields.targetLocationCode')" prop="targetLocationCode">
          <el-input
            v-model.trim="form.targetLocationCode"
            :placeholder="$t('wms.common.enterTargetLocation')"
            clearable
            @keydown.tab.prevent="locationCodeKeyDownTab(form.targetLocationCode)"
            @keydown.enter.prevent="locationCodeKeyDownTab(form.targetLocationCode)"
          >
            <template #append>
              <el-button icon="Search" @click="showStorageLocationDialog()"></el-button>
            </template>
          </el-input>
        </el-form-item>
        <!--        <el-form-item label="业务伙伴" prop="businessCode">
          <el-input v-model="form.businessCode" placeholder="请输入业务伙伴" />
        </el-form-item>
        <el-form-item label="业务伙伴名称" prop="businessName">
          <el-input v-model="form.businessName" placeholder="请输入业务伙伴名称" />
        </el-form-item>-->
        <el-form-item :label="$t('common.label.remark')" prop="remark">
          <el-input type="textarea" v-model="form.remark" :placeholder="$t('common.message.enter', { field: $t('common.fields.remark') })" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button :loading="buttonLoading" type="primary" @click="submitForm">{{ $t('common.action.confirm') }}</el-button>
          <el-button @click="cancel">{{ $t('common.action.cancel') }}</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 库位选择对话框 -->
    <StorageLocationDialog ref="storageLocationDialogRef" @storage-location-select-call-back="storageLocationSelectCallBack" />
  </div>
</template>

<script setup name="PalletInventoryReservationHistory" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import {
  listPalletInventoryReservationHistory,
  getPalletInventoryReservationHistory,
  delPalletInventoryReservationHistory,
  addPalletInventoryReservationHistory,
  updatePalletInventoryReservationHistory,
  confirmReceiptPalletInventoryReservationHistory
} from '@/api/wms/palletInventoryReservationHistory';
import { PalletInventoryReservationHistoryVO, PalletInventoryReservationHistoryQuery, PalletInventoryReservationHistoryForm } from '@/api/wms/palletInventoryReservationHistory/types';
import { listStorageLocation } from '@/api/wms/storageLocation';
import StorageLocationDialog from '@/views/wms/packing/components/storageLocationDialog.vue';
import { ref } from 'vue';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { wms_reservation_status, wms_inventory_special_flag } = toRefs<any>(proxy?.useDict('wms_reservation_status', 'wms_inventory_special_flag'));

const palletInventoryReservationHistoryList = ref<PalletInventoryReservationHistoryVO[]>([]);
const selectedPalletInventoryReservationHistoryList = ref<PalletInventoryReservationHistoryVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const palletInventoryReservationHistoryFormRef = ref<ElFormInstance>();

const storageLocationDialogRef = ref<InstanceType<typeof StorageLocationDialog>>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: PalletInventoryReservationHistoryForm = {
  id: undefined,
  reservationCode: undefined,
  reservationDate: undefined,
  reservationStatus: undefined,
  shippedDate: undefined,
  shippedStatus: undefined,
  shippedResultStatus: undefined,
  shippedResultMsg: undefined,
  reservationQuantity: undefined,
  actualQuantity: undefined,
  palletInventoryId: undefined,
  palletCode: undefined,
  packingCode: undefined,
  materialSn: undefined,
  itemCode: undefined,
  itemName: undefined,
  batchCode: undefined,
  specialInventoryFlag: undefined,
  unit: undefined,
  reservedBy: undefined,
  sourceDocType: undefined,
  sourceDocCode: undefined,
  warehouseCode: undefined,
  areaCode: undefined,
  locationCode: undefined,
  targetWarehouseCode: undefined,
  targetAreaCode: undefined,
  targetLocationCode: undefined,
  businessCode: undefined,
  businessName: undefined,
  remark: undefined
};
const data = reactive<PageData<PalletInventoryReservationHistoryForm, PalletInventoryReservationHistoryQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    reservationCode: undefined,
    reservationDate: undefined,
    reservationStatus: '1',
    shippedDate: undefined,
    shippedStatus: undefined,
    shippedResultStatus: undefined,
    shippedResultMsg: undefined,
    reservationQuantity: undefined,
    actualQuantity: undefined,
    palletInventoryId: undefined,
    palletCode: undefined,
    packingCode: undefined,
    materialSn: undefined,
    itemCode: undefined,
    itemName: undefined,
    batchCode: undefined,
    specialInventoryFlag: undefined,
    unit: undefined,
    reservedBy: undefined,
    sourceDocType: undefined,
    sourceDocCode: undefined,
    warehouseCode: undefined,
    areaCode: undefined,
    locationCode: undefined,
    targetWarehouseCode: undefined,
    targetAreaCode: undefined,
    targetLocationCode: undefined,
    businessCode: undefined,
    businessName: undefined,
    params: {}
  },
  rules: {
    id: [{ required: true, message: requiredFieldMessage('uniqueId'), trigger: 'blur' }],
    // reservationCode: [{ required: true, message: requiredFieldMessage('reservationNumber'), trigger: 'blur' }],
    // reservationDate: [{ required: true, message: requiredFieldMessage('reservationTime'), trigger: 'blur' }],
    reservationStatus: [{ required: true, message: requiredFieldMessage('reservationStatus'), trigger: 'change' }],
    // shippedDate: [{ required: true, message: requiredFieldMessage('shipmentTime'), trigger: 'blur' }],
    reservationQuantity: [{ required: true, message: requiredFieldMessage('reservedQuantity'), trigger: 'blur' }],
    // actualQuantity: [{ required: true, message: requiredFieldMessage('shippedQuantity'), trigger: 'blur' }],
    palletCode: [{ required: true, message: requiredFieldMessage('palletNumber'), trigger: 'blur' }],
    packingCode: [{ required: true, message: requiredFieldMessage('packingNumber'), trigger: 'blur' }],
    materialSn: [{ required: true, message: requiredFieldMessage('materialCardSn'), trigger: 'blur' }],
    itemCode: [{ required: true, message: requiredFieldMessage('materialCode'), trigger: 'blur' }],
    itemName: [{ required: true, message: requiredFieldMessage('materialName'), trigger: 'blur' }],
    batchCode: [{ required: true, message: requiredFieldMessage('batchNumber'), trigger: 'blur' }],
    specialInventoryFlag: [{ required: true, message: requiredFieldMessage('specialStockIndicator'), trigger: 'blur' }],
    unit: [{ required: true, message: requiredFieldMessage('unit'), trigger: 'blur' }],
    reservedBy: [{ required: true, message: requiredFieldMessage('reservedBy'), trigger: 'blur' }],
    sourceDocType: [{ required: true, message: requiredFieldMessage('documentTypeField'), trigger: 'change' }],
    sourceDocCode: [{ required: true, message: requiredFieldMessage('documentNumber'), trigger: 'blur' }],
    warehouseCode: [{ required: true, message: requiredFieldMessage('warehouseCode'), trigger: 'blur' }],
    areaCode: [{ required: true, message: requiredFieldMessage('storageAreaCode'), trigger: 'blur' }],
    locationCode: [{ required: true, message: requiredFieldMessage('locationCode'), trigger: 'blur' }],
    targetWarehouseCode: [{ required: true, message: requiredFieldMessage('targetWarehouseCode'), trigger: 'blur' }],
    targetAreaCode: [{ required: true, message: requiredFieldMessage('targetAreaCode'), trigger: 'blur' }],
    targetLocationCode: [{ required: true, message: requiredFieldMessage('targetLocationCode'), trigger: 'blur' }],
    businessCode: [{ required: true, message: requiredFieldMessage('businessPartner'), trigger: 'blur' }],
    businessName: [{ required: true, message: requiredFieldMessage('businessPartnerName'), trigger: 'blur' }],
    remark: [{ required: true, message: requiredFieldMessage('remark'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

// 列显隐信息
const columns = ref<FieldOption[]>([
  { key: 0, label: translateMessage('common.fields.reservationNumber'), visible: true, children: [] },
  { key: 1, label: translateMessage('common.fields.reservationTime'), visible: true, children: [] },
  { key: 2, label: translateMessage('common.fields.reservationStatus'), visible: true, children: [] },
  { key: 4, label: translateMessage('common.fields.reservedQuantity'), visible: true, children: [] },
  { key: 3, label: translateMessage('wms.auto.shipmentTime_b94f30'), visible: true, children: [] },
  { key: 5, label: translateMessage('common.fields.shippedQuantity'), visible: true, children: [] },
  { key: 6, label: translateMessage('common.fields.palletNumber'), visible: true, children: [] },
  { key: 7, label: translateMessage('common.fields.packingNumber'), visible: false, children: [] },
  { key: 8, label: translateMessage('wms.auto.materialIdentificationCardSn_ca99bc'), visible: false, children: [] },
  { key: 9, label: translateMessage('common.fields.materialCode'), visible: true, children: [] },
  { key: 10, label: translateMessage('common.fields.materialName'), visible: true, children: [] },
  { key: 11, label: translateMessage('common.fields.batchNumber'), visible: true, children: [] },
  { key: 12, label: translateMessage('common.fields.specialStockIndicator'), visible: false, children: [] },
  { key: 13, label: translateMessage('common.fields.unit'), visible: true, children: [] },
  { key: 14, label: translateMessage('common.fields.reservedBy'), visible: true, children: [] },
  { key: 15, label: translateMessage('common.fields.documentTypeField'), visible: false, children: [] },
  { key: 16, label: translateMessage('common.fields.documentNumber'), visible: false, children: [] },
  { key: 17, label: translateMessage('common.fields.warehouseCode'), visible: false, children: [] },
  { key: 18, label: translateMessage('common.fields.storageAreaCode'), visible: false, children: [] },
  { key: 19, label: translateMessage('common.fields.locationCode'), visible: true, children: [] },
  { key: 20, label: translateMessage('common.fields.targetWarehouseCode'), visible: false, children: [] },
  { key: 21, label: translateMessage('common.fields.targetAreaCode'), visible: false, children: [] },
  { key: 22, label: translateMessage('common.fields.targetLocationCode'), visible: true, children: [] },
  { key: 23, label: translateMessage('common.fields.businessPartner'), visible: false, children: [] },
  { key: 24, label: translateMessage('common.fields.businessPartnerName'), visible: false, children: [] },
  { key: 25, label: translateMessage('common.fields.remark'), visible: false, children: [] }
]);

const shortcuts = [
  {
    text: translateMessage('wms.auto.today_17e83c'),
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate());
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
      return [start, end];
    }
  },
  {
    text: translateMessage('wms.auto.yesterday_59c4fc'),
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate() - 1);
      start.setHours(0, 0, 0, 0);
      end.setDate(end.getDate() - 1);
      end.setHours(23, 59, 59, 999);
      return [start, end];
    }
  },
  {
    text: translateMessage('wms.auto.lastTwoDays_25e5ce'),
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate() - 1);
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
      return [start, end];
    }
  },
  {
    text: translateMessage('wms.auto.lastThreeDays_a21e40'),
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate() - 2);
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
      return [start, end];
    }
  },
  {
    text: translateMessage('wms.auto.nearlyAWeek_23d551'),
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate() - 6);
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
      return [start, end];
    }
  },
  {
    text: translateMessage('wms.auto.nearlyAMonth_468bc9'),
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setMonth(start.getMonth() - 1);
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
      return [start, end];
    }
  },
  {
    text: translateMessage('wms.auto.lastThreeMonths_19244f'),
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setMonth(start.getMonth() - 3);
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
      return [start, end];
    }
  }
];

const currentStatus = ref<string>('');
const allCount = ref<number>(0);
const reservedCount = ref<number>(0);
const shippedCount = ref<number>(0);
const cancelledCount = ref<number>(0);

/** 查询栈板库存预约记录列表 */
const getList = async () => {
  loading.value = true;
  const res = await listPalletInventoryReservationHistory(queryParams.value);
  palletInventoryReservationHistoryList.value = res.rows;
  total.value = res.total;
  loading.value = false;
  // 更新各状态数量
  updateStatusCounts();
};

/** 更新各状态数量 */
const updateStatusCounts = () => {
  switch (currentStatus.value) {
    case '1':
      reservedCount.value = total.value;
      break;
    case '2':
      shippedCount.value = total.value;
      break;
    case '-1':
      cancelledCount.value = total.value;
      break;
    default:
      allCount.value = total.value;
      break;
  }
};

/** 取消按钮 */
const cancel = () => {
  reset();
  dialog.visible = false;
};

/** 表单重置 */
const reset = () => {
  form.value = { ...initFormData };
  palletInventoryReservationHistoryFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: PalletInventoryReservationHistoryVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
  selectedPalletInventoryReservationHistoryList.value = selection;
};

/** 新增按钮操作 */
const handleAdd = () => {
  // reset();
  // dialog.visible = true;
  // dialog.title = '添加栈板库存预约记录';
  proxy.$router.push({
    path: `/inventory/palletInventoryReservation`
  });
};

/** 修改按钮操作 */
const handleUpdate = async (row?: PalletInventoryReservationHistoryVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getPalletInventoryReservationHistory(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改栈板库存预约记录';
};

/** 提交按钮 */
const submitForm = () => {
  palletInventoryReservationHistoryFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updatePalletInventoryReservationHistory(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addPalletInventoryReservationHistory(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: PalletInventoryReservationHistoryVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('palletStockReservation', _ids)).finally(() => (loading.value = false));
  await delPalletInventoryReservationHistory(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'wms/palletInventoryReservationHistory/export',
    {
      ...queryParams.value
    },
    `palletInventoryReservationHistory_${getExportTimestamp()}.xlsx`
  );
};

/** 确认收货按钮操作 */
const handleConfirmReceipt = async (row?: PalletInventoryReservationHistoryVO) => {
  const _ids = row?.id || ids.value;
  // 获取选中的预约号

  const reservationCodes = selectedPalletInventoryReservationHistoryList.value.map((item) => item.reservationCode).join(',');
  const confirmText = reservationCodes ? `是否确认选中的预约记录已收货？预约编号：${reservationCodes}` : `是否确认选中的 ${ids.value.length} 条记录已收货？`;

  await proxy?.$modal.confirm(confirmText).finally(() => (loading.value = false));

  // TODO: 调用确认收货的 API
  const res = await confirmReceiptPalletInventoryReservationHistory({
    palletInventoryReservationIdList: _ids
  });

  proxy?.$modal.msgSuccess(res.msg || translateMessage('common.message.receiptConfirmed'));
  await getList();
};

/** 显示库位选择对话框 */
const showStorageLocationDialog = () => {
  storageLocationDialogRef.value?.openDialog();
  storageLocationDialogRef.value?.handleQuery();
};

const locationCodeKeyDownTab = async (locationCode: any) => {
  if (locationCode) {
    const res = await listStorageLocation({
      pageNum: 1,
      pageSize: 10,
      locationCode: locationCode
    });
    if ((res.rows || []).length == 0) {
      proxy?.$modal.msgError(translateMessage('common.message.locationAlreadyExists', { code: locationCode }));
    }
  }
};
/** 库位选择回调 */
const storageLocationSelectCallBack = (record: any) => {
  form.value.targetLocationCode = record.locationCode;
};

/** 预约状态标签页切换 */
const handleStatusChange = (value: string) => {
  queryParams.value.reservationStatus = value || undefined;
  handleQuery();
};

onMounted(() => {
  getList();
});
</script>
