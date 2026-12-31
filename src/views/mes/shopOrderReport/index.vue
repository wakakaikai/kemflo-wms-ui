<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item :label="$t('common.fields.workOrderNumber')" prop="shopOrder">
              <el-input v-model="queryParams.shopOrder" :placeholder="$t('common.message.enter', { field: $t('common.fields.workOrderNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.workCenter')" prop="workCenter">
              <el-input v-model="queryParams.workCenter" :placeholder="$t('common.message.enter', { field: $t('common.fields.workCenter') })" clearable @keyup.enter="handleQuery" />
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
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['mes:shopOrderReport:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['mes:shopOrderReport:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['mes:shopOrderReport:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['mes:shopOrderReport:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="shopOrderReportList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column :label="$t('common.fields.uniqueRecordId')" align="center" prop="id" v-if="true" />
        <el-table-column :label="$t('common.fields.workOrderNumber')" align="center" prop="shopOrder" />
        <el-table-column :label="$t('common.fields.workCenter')" align="center" prop="workCenter" />
        <el-table-column :label="$t('common.fields.shift')" align="center" prop="productionShift" />
        <el-table-column :label="$t('common.fields.workerCount')" align="center" prop="personNumber" />
        <el-table-column :label="$t('common.fields.machineCount')" align="center" prop="machineNumber" />
        <el-table-column :label="$t('common.fields.modulus')" align="center" prop="moduleNumber" />
        <el-table-column :label="$t('common.fields.productionStartTime')" align="center" prop="startDateTime" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.startDateTime, '{y}-{m}-{d}') }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.completionTime')" align="center" prop="endDateTime" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.endDateTime, '{y}-{m}-{d}') }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.goodQuantity')" align="center" prop="qtyReport" />
        <el-table-column :label="$t('common.fields.scrapQuantity')" align="center" prop="qtyScrapped" />
        <el-table-column :label="$t('common.label.status')" align="center" prop="status" />
        <el-table-column :label="$t('common.fields.productionReportType')" align="center" prop="businessType" />
        <el-table-column :label="$t('common.fields.sapWorkOrder')" align="center" prop="erpShopOrder" />
        <el-table-column :label="$t('common.fields.sapOperation')" align="center" prop="erpOperation" />
        <el-table-column :label="$t('common.fields.elapsedTime')" align="center" prop="totalDuration" />
        <el-table-column :label="$t('common.fields.breakDuration')" align="center" prop="restDuration" />
        <el-table-column :label="$t('common.fields.operationDuration')" align="center" prop="operationDuration" />
        <el-table-column :label="$t('common.fields.stopTime')" align="center" prop="stopDuration" />
        <el-table-column :label="$t('common.fields.loadTime')" align="center" prop="loadDuration" />
        <el-table-column :label="$t('common.fields.exceptionTime')" align="center" prop="abnormalDuration" />
        <el-table-column :label="$t('common.fields.validityPeriod')" align="center" prop="effectiveDuration" />
        <el-table-column :label="$t('common.fields.actualPersonHours')" align="center" prop="personTime" />
        <el-table-column :label="$t('common.fields.actualAttendanceDuration')" align="center" prop="employeeTotalDuration" />
        <el-table-column :label="$t('common.fields.actualOperatorTime')" align="center" prop="employeeOperationDuration" />
        <el-table-column :label="$t('common.fields.reportResult')" align="center" prop="reportResult" />
        <el-table-column :label="$t('common.fields.reportResultDescription')" align="center" prop="reportMessage" />
        <el-table-column :label="$t('common.fields.reportCount')" align="center" prop="reportCount" />
        <el-table-column :label="$t('common.label.remark')" align="center" prop="remark" />
        <el-table-column :label="$t('common.fields.createdBy')" align="center" prop="creator" />
        <el-table-column :label="$t('common.label.createdAt')" align="center" prop="createTime" width="180" />
        <el-table-column :label="$t('common.fields.updatedBy')" align="center" prop="updater" />
        <el-table-column :label="$t('common.label.updatedAt')" align="center" prop="modifyTime" width="180" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['mes:shopOrderReport:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['mes:shopOrderReport:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改工单开工完工-APP对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="shopOrderReportFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item :label="$t('common.fields.workOrderNumber')" prop="shopOrder">
          <el-input v-model="form.shopOrder" :placeholder="$t('common.message.enter', { field: $t('common.fields.workOrderNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.workCenter')" prop="workCenter">
          <el-input v-model="form.workCenter" :placeholder="$t('common.message.enter', { field: $t('common.fields.workCenter') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.shift')" prop="productionShift">
          <el-input v-model="form.productionShift" :placeholder="$t('common.message.enter', { field: $t('common.fields.shift') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.workerCount')" prop="personNumber">
          <el-input v-model="form.personNumber" :placeholder="$t('common.message.enter', { field: $t('common.fields.workerCount') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.machineCount')" prop="machineNumber">
          <el-input v-model="form.machineNumber" :placeholder="$t('common.message.enter', { field: $t('common.fields.machineCount') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.modulus')" prop="moduleNumber">
          <el-input v-model="form.moduleNumber" :placeholder="$t('common.message.enter', { field: $t('common.fields.modulus') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.productionStartTime')" prop="startDateTime">
          <el-date-picker clearable v-model="form.startDateTime" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('common.message.choose', { field: $t('common.fields.productionStartTime') })"> </el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('common.fields.completionTime')" prop="endDateTime">
          <el-date-picker clearable v-model="form.endDateTime" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('common.message.choose', { field: $t('common.fields.completionTime') })"> </el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('common.fields.goodQuantity')" prop="qtyReport">
          <el-input v-model="form.qtyReport" :placeholder="$t('common.message.enter', { field: $t('common.fields.goodQuantity') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.scrapQuantity')" prop="qtyScrapped">
          <el-input v-model="form.qtyScrapped" :placeholder="$t('common.message.enter', { field: $t('common.fields.scrapQuantity') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.sapWorkOrder')" prop="erpShopOrder">
          <el-input v-model="form.erpShopOrder" :placeholder="$t('common.message.enter', { field: $t('common.fields.sapWorkOrder') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.sapOperation')" prop="erpOperation">
          <el-input v-model="form.erpOperation" :placeholder="$t('common.message.enter', { field: $t('common.fields.sapOperation') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.elapsedTime')" prop="totalDuration">
          <el-input v-model="form.totalDuration" :placeholder="$t('common.message.enter', { field: $t('common.fields.elapsedTime') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.breakDuration')" prop="restDuration">
          <el-input v-model="form.restDuration" :placeholder="$t('common.message.enter', { field: $t('common.fields.breakDuration') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.operationDuration')" prop="operationDuration">
          <el-input v-model="form.operationDuration" :placeholder="$t('common.message.enter', { field: $t('common.fields.operationDuration') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.stopTime')" prop="stopDuration">
          <el-input v-model="form.stopDuration" :placeholder="$t('common.message.enter', { field: $t('common.fields.stopTime') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.loadTime')" prop="loadDuration">
          <el-input v-model="form.loadDuration" :placeholder="$t('common.message.enter', { field: $t('common.fields.loadTime') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.exceptionTime')" prop="abnormalDuration">
          <el-input v-model="form.abnormalDuration" :placeholder="$t('common.message.enter', { field: $t('common.fields.exceptionTime') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.validityPeriod')" prop="effectiveDuration">
          <el-input v-model="form.effectiveDuration" :placeholder="$t('common.message.enter', { field: $t('common.fields.validityPeriod') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.actualPersonHours')" prop="personTime">
          <el-input v-model="form.personTime" :placeholder="$t('common.message.enter', { field: $t('common.fields.actualPersonHours') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.reportResult')" prop="reportResult">
          <el-input v-model="form.reportResult" :placeholder="$t('common.message.enter', { field: $t('common.fields.reportResult') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.reportResultDescription')" prop="reportMessage">
          <el-input v-model="form.reportMessage" :placeholder="$t('common.message.enter', { field: $t('common.fields.reportResultDescription') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.reportCount')" prop="reportCount">
          <el-input v-model="form.reportCount" :placeholder="$t('common.message.enter', { field: $t('common.fields.reportCount') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.organizationId')" prop="belongOrgId">
          <el-input v-model="form.belongOrgId" :placeholder="$t('common.message.enter', { field: $t('common.fields.organizationId') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.tenantOrganizationId')" prop="tenantOrgId">
          <el-input v-model="form.tenantOrgId" :placeholder="$t('common.message.enter', { field: $t('common.fields.tenantOrganizationId') })" />
        </el-form-item>
        <el-form-item :label="$t('common.label.remark')" prop="remark">
          <el-input v-model="form.remark" :placeholder="$t('common.message.enter', { field: $t('common.fields.remark') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.creatorId')" prop="createUserId">
          <el-input v-model="form.createUserId" :placeholder="$t('common.message.enter', { field: $t('common.fields.creatorId') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.recordCreator')" prop="creator">
          <el-input v-model="form.creator" :placeholder="$t('common.message.enter', { field: $t('common.fields.recordCreator') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.lastEditorId')" prop="modifyUserId">
          <el-input v-model="form.modifyUserId" :placeholder="$t('common.message.enter', { field: $t('common.fields.lastEditorId') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.lastEditor')" prop="updater">
          <el-input v-model="form.updater" :placeholder="$t('common.message.enter', { field: $t('common.fields.lastEditor') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.lastUpdateTime')" prop="modifyTime">
          <el-date-picker clearable v-model="form.modifyTime" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('common.message.choose', { field: $t('common.fields.lastUpdateTime') })"> </el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('common.fields.deletionFlagField')" prop="deleteFlag">
          <el-input v-model="form.deleteFlag" :placeholder="$t('common.message.enter', { field: $t('common.fields.deletionFlagField') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.lockVersion')" prop="auditDataVersion">
          <el-input v-model="form.auditDataVersion" :placeholder="$t('common.message.enter', { field: $t('common.fields.lockVersion') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.ownerOrganizationId')" prop="secBuId">
          <el-input v-model="form.secBuId" :placeholder="$t('common.message.enter', { field: $t('common.fields.ownerOrganizationId') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.ownerEmployeeId')" prop="secUserId">
          <el-input v-model="form.secUserId" :placeholder="$t('common.message.enter', { field: $t('common.fields.ownerEmployeeId') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.ownerCompanyId')" prop="secOuId">
          <el-input v-model="form.secOuId" :placeholder="$t('common.message.enter', { field: $t('common.fields.ownerCompanyId') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.actualAttendanceDuration')" prop="employeeTotalDuration">
          <el-input v-model="form.employeeTotalDuration" :placeholder="$t('common.message.enter', { field: $t('common.fields.actualAttendanceDuration') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.actualOperatorTime')" prop="employeeOperationDuration">
          <el-input v-model="form.employeeOperationDuration" :placeholder="$t('common.message.enter', { field: $t('common.fields.actualOperatorTime') })" />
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

<script setup name="ShopOrderReport" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { listShopOrderReport, getShopOrderReport, delShopOrderReport, addShopOrderReport, updateShopOrderReport } from '@/api/mes/shopOrderReport';
import { ShopOrderReportVO, ShopOrderReportQuery, ShopOrderReportForm } from '@/api/mes/shopOrderReport/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const shopOrderReportList = ref<ShopOrderReportVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const shopOrderReportFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: ShopOrderReportForm = {
  id: undefined,
  shopOrder: undefined,
  workCenter: undefined,
  productionShift: undefined,
  personNumber: undefined,
  machineNumber: undefined,
  moduleNumber: undefined,
  startDateTime: undefined,
  endDateTime: undefined,
  qtyReport: undefined,
  qtyScrapped: undefined,
  status: undefined,
  businessType: undefined,
  erpShopOrder: undefined,
  erpOperation: undefined,
  totalDuration: undefined,
  restDuration: undefined,
  operationDuration: undefined,
  stopDuration: undefined,
  loadDuration: undefined,
  abnormalDuration: undefined,
  effectiveDuration: undefined,
  personTime: undefined,
  reportResult: undefined,
  reportMessage: undefined,
  reportCount: undefined,
  belongOrgId: undefined,
  tenantOrgId: undefined,
  remark: undefined,
  createUserId: undefined,
  creator: undefined,
  modifyUserId: undefined,
  updater: undefined,
  modifyTime: undefined,
  deleteFlag: undefined,
  auditDataVersion: undefined,
  secBuId: undefined,
  secUserId: undefined,
  secOuId: undefined,
  employeeTotalDuration: undefined,
  employeeOperationDuration: undefined
};
const data = reactive<PageData<ShopOrderReportForm, ShopOrderReportQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    shopOrder: undefined,
    workCenter: undefined,
    productionShift: undefined,
    personNumber: undefined,
    machineNumber: undefined,
    moduleNumber: undefined,
    startDateTime: undefined,
    endDateTime: undefined,
    qtyReport: undefined,
    qtyScrapped: undefined,
    status: undefined,
    businessType: undefined,
    erpShopOrder: undefined,
    erpOperation: undefined,
    totalDuration: undefined,
    restDuration: undefined,
    operationDuration: undefined,
    stopDuration: undefined,
    loadDuration: undefined,
    abnormalDuration: undefined,
    effectiveDuration: undefined,
    personTime: undefined,
    reportResult: undefined,
    reportMessage: undefined,
    reportCount: undefined,
    belongOrgId: undefined,
    tenantOrgId: undefined,
    createUserId: undefined,
    creator: undefined,
    modifyUserId: undefined,
    updater: undefined,
    modifyTime: undefined,
    deleteFlag: undefined,
    auditDataVersion: undefined,
    secBuId: undefined,
    secUserId: undefined,
    secOuId: undefined,
    employeeTotalDuration: undefined,
    employeeOperationDuration: undefined,
    params: {}
  },
  rules: {
    id: [{ required: true, message: requiredFieldMessage('uniqueRecordId'), trigger: 'blur' }],
    shopOrder: [{ required: true, message: requiredFieldMessage('workOrderNumber'), trigger: 'blur' }],
    workCenter: [{ required: true, message: requiredFieldMessage('workCenter'), trigger: 'blur' }],
    productionShift: [{ required: true, message: requiredFieldMessage('shift'), trigger: 'blur' }],
    personNumber: [{ required: true, message: requiredFieldMessage('workerCount'), trigger: 'blur' }],
    machineNumber: [{ required: true, message: requiredFieldMessage('machineCount'), trigger: 'blur' }],
    moduleNumber: [{ required: true, message: requiredFieldMessage('modulus'), trigger: 'blur' }],
    startDateTime: [{ required: true, message: requiredFieldMessage('productionStartTime'), trigger: 'blur' }],
    endDateTime: [{ required: true, message: requiredFieldMessage('completionTime'), trigger: 'blur' }],
    qtyReport: [{ required: true, message: requiredFieldMessage('goodQuantity'), trigger: 'blur' }],
    qtyScrapped: [{ required: true, message: requiredFieldMessage('scrapQuantity'), trigger: 'blur' }],
    status: [{ required: true, message: requiredFieldMessage('status'), trigger: 'change' }],
    businessType: [{ required: true, message: requiredFieldMessage('productionReportType'), trigger: 'change' }],
    erpShopOrder: [{ required: true, message: requiredFieldMessage('sapWorkOrder'), trigger: 'blur' }],
    erpOperation: [{ required: true, message: requiredFieldMessage('sapOperation'), trigger: 'blur' }],
    totalDuration: [{ required: true, message: requiredFieldMessage('elapsedTime'), trigger: 'blur' }],
    restDuration: [{ required: true, message: requiredFieldMessage('breakDuration'), trigger: 'blur' }],
    operationDuration: [{ required: true, message: requiredFieldMessage('operationDuration'), trigger: 'blur' }],
    stopDuration: [{ required: true, message: requiredFieldMessage('stopTime'), trigger: 'blur' }],
    loadDuration: [{ required: true, message: requiredFieldMessage('loadTime'), trigger: 'blur' }],
    abnormalDuration: [{ required: true, message: requiredFieldMessage('exceptionTime'), trigger: 'blur' }],
    effectiveDuration: [{ required: true, message: requiredFieldMessage('validityPeriod'), trigger: 'blur' }],
    personTime: [{ required: true, message: requiredFieldMessage('actualPersonHours'), trigger: 'blur' }],
    reportResult: [{ required: true, message: requiredFieldMessage('reportResult'), trigger: 'blur' }],
    reportMessage: [{ required: true, message: requiredFieldMessage('reportResultDescription'), trigger: 'blur' }],
    reportCount: [{ required: true, message: requiredFieldMessage('reportCount'), trigger: 'blur' }],
    belongOrgId: [{ required: true, message: requiredFieldMessage('organizationId'), trigger: 'blur' }],
    tenantOrgId: [{ required: true, message: requiredFieldMessage('tenantOrganizationId'), trigger: 'blur' }],
    remark: [{ required: true, message: requiredFieldMessage('remark'), trigger: 'blur' }],
    createUserId: [{ required: true, message: requiredFieldMessage('creatorId'), trigger: 'blur' }],
    creator: [{ required: true, message: requiredFieldMessage('recordCreator'), trigger: 'blur' }],
    modifyUserId: [{ required: true, message: requiredFieldMessage('lastEditorId'), trigger: 'blur' }],
    updater: [{ required: true, message: requiredFieldMessage('lastEditor'), trigger: 'blur' }],
    modifyTime: [{ required: true, message: requiredFieldMessage('lastUpdateTime'), trigger: 'blur' }],
    deleteFlag: [{ required: true, message: requiredFieldMessage('deletionFlagField'), trigger: 'blur' }],
    auditDataVersion: [{ required: true, message: requiredFieldMessage('lockVersion'), trigger: 'blur' }],
    secBuId: [{ required: true, message: requiredFieldMessage('ownerOrganizationId'), trigger: 'blur' }],
    secUserId: [{ required: true, message: requiredFieldMessage('ownerEmployeeId'), trigger: 'blur' }],
    secOuId: [{ required: true, message: requiredFieldMessage('ownerCompanyId'), trigger: 'blur' }],
    employeeTotalDuration: [{ required: true, message: requiredFieldMessage('actualAttendanceDuration'), trigger: 'blur' }],
    employeeOperationDuration: [{ required: true, message: requiredFieldMessage('actualOperatorTime'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询工单开工完工-APP列表 */
const getList = async () => {
  loading.value = true;
  const res = await listShopOrderReport(queryParams.value);
  shopOrderReportList.value = res.rows;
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
  shopOrderReportFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: ShopOrderReportVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加工单开工完工-APP';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: ShopOrderReportVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getShopOrderReport(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改工单开工完工-APP';
};

/** 提交按钮 */
const submitForm = () => {
  shopOrderReportFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateShopOrderReport(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addShopOrderReport(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: ShopOrderReportVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('appStartAndFinishRecord', _ids)).finally(() => (loading.value = false));
  await delShopOrderReport(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'mes/shopOrderReport/export',
    {
      ...queryParams.value
    },
    `shopOrderReport_${getExportTimestamp()}.xlsx`
  );
};

onMounted(() => {
  getList();
});
</script>
