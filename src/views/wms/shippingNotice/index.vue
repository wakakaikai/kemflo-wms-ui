<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb8-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item :label="$t('common.fields.customerCode')" prop="customerCode">
              <el-input v-model="queryParams.customerCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.customerCode') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.customerName')" prop="customerName">
              <el-input v-model="queryParams.customerName" :placeholder="$t('common.message.enter', { field: $t('common.fields.customerName') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.label.customerOrderNo')" prop="customerNo">
              <el-input v-model="queryParams.customerNo" :placeholder="$t('common.message.enter', { field: $t('common.label.customerOrderNo') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('wms.common.customerReference')" prop="customerRef">
              <el-input v-model="queryParams.customerRef" :placeholder="$t('common.message.enter', { field: $t('wms.common.customerReference') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.shippingDate')" prop="deliveryTime" style="width: 308px">
              <el-date-picker v-model="queryParams.deliveryTime" clearable type="date" value-format="YYYY-MM-DD HH:mm:ss" :placeholder="$t('common.message.choose', { field: $t('common.fields.shippingDate') })" :shortcuts="shortcuts" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.material')" prop="item">
              <el-input v-model="queryParams.item" :placeholder="$t('common.message.enter', { field: $t('common.fields.material') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.previousItemNumber')" prop="oldItem">
              <el-input v-model="queryParams.oldItem" :placeholder="$t('common.message.enter', { field: $t('common.fields.previousItemNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.materialDescription')" prop="itemDesc">
              <el-input v-model="queryParams.itemDesc" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialDescription') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.label.status')" prop="statusList" style="width: 308px">
              <el-select v-model="queryParams.statusList" :placeholder="$t('common.message.choose', { field: $t('common.fields.status') })" clearable multiple collapse-tags collapse-tags-tooltip :max-collapse-tags="5">
                <el-option v-for="dict in wms_shipping_notice_status" :key="dict.value" :label="dict.label" :value="dict.value" />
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
            <el-button v-hasPermi="['wms:shippingNotice:add']" type="primary" plain icon="Plus" @click="handleAdd">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['wms:shippingNotice:edit']" type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['wms:shippingNotice:remove']" type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['wms:shippingNotice:import']" type="info" plain icon="Upload" @click="handleImport">{{ $t('common.action.import') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['wms:shippingNotice:export']" type="warning" plain icon="Download" @click="handleExport">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <router-link to="/wms/shipping-notice/print">
              <el-button v-hasPermi="['wms:shippingNotice:print']" color="#626aef" plain icon="Printer">{{ $t('common.fields.print') }}</el-button>
            </router-link>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" :columns="columns" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table :key="tableKey" v-loading="loading" :data="shippingNoticeList" row-key="id" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column v-if="columns[0].visible" :label="$t('common.fields.customerCode')" align="left" prop="customerCode" width="120" />
        <el-table-column v-if="columns[1].visible" :label="$t('common.fields.customerName')" align="left" prop="customerName" width="240" />
        <el-table-column v-if="columns[2].visible" :label="$t('common.label.customerOrderNo')" align="left" prop="customerNo" width="120" />
        <el-table-column v-if="columns[3].visible" :label="$t('wms.common.customerReference')" align="left" prop="customerRef" width="120" />
        <el-table-column v-if="columns[4].visible" :label="$t('common.fields.material')" align="left" prop="item" width="150" />
        <el-table-column v-if="columns[5].visible" :label="$t('common.fields.previousItemNumber')" align="left" prop="oldItem" width="150" />
        <el-table-column v-if="columns[6].visible" :label="$t('common.fields.materialDescription')" align="left" prop="itemDesc" width="250" />
        <el-table-column v-if="columns[7].visible" :label="$t('common.fields.shippingDate')" align="left" prop="deliveryTime" width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.deliveryTime, '{y}-{m}-{d}') }}</span>
          </template>
        </el-table-column>
        <el-table-column v-if="columns[8].visible" :label="$t('common.label.destination')" align="left" prop="deliveryDestination" />
        <el-table-column v-if="columns[9].visible" :label="$t('common.label.shipmentQuantity')" align="left" prop="qty" />
        <el-table-column v-if="columns[10].visible" :label="$t('wms.auto.numberOfScans_57b7bc')" align="left" prop="scanQty">
          <template #default="scope">
            <router-link :to="'/wms/shipping-notice-detail/index/2/' + scope.row.id" class="link-type">
              <span>{{ scope.row.scanQty }}</span>
            </router-link>
          </template>
        </el-table-column>
        <el-table-column v-if="columns[11].visible" :label="$t('wms.auto.quantityRemarks_720100')" align="left" prop="qtyRemark" />
        <el-table-column v-if="columns[12].visible" :label="$t('common.label.status')" align="left" prop="status">
          <template #default="scope">
            <dict-tag :options="wms_shipping_notice_status" :value="scope.row.status" />
          </template>
        </el-table-column>
        <el-table-column v-if="columns[13].visible" :label="$t('common.label.remark')" align="left" prop="remark" width="200" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width" fixed="right">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button v-hasPermi="['wms:shippingNotice:edit']" link type="primary" icon="Edit" @click="handleUpdate(scope.row)"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button v-hasPermi="['wms:shippingNotice:remove']" link type="danger" icon="Delete" @click="handleDelete(scope.row)"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>
      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>
    <!-- 添加或修改出货通知对话框 -->
    <el-dialog v-model="dialog.visible" :title="translateDialogTitle(dialog.title)" width="35%" append-to-body>
      <el-form ref="shippingNoticeFormRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item :label="$t('common.fields.customerCode')" prop="customerCode">
          <el-input v-model="form.customerCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.customerCode') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.customerName')" prop="customerName">
          <el-input v-model="form.customerName" :placeholder="$t('common.message.enter', { field: $t('common.fields.customerName') })" />
        </el-form-item>
        <el-form-item :label="$t('common.label.customerOrderNo')" prop="customerNo">
          <el-input v-model="form.customerNo" :placeholder="$t('common.message.enter', { field: $t('common.label.customerOrderNo') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.common.customerReference')" prop="customerRef">
          <el-input v-model="form.customerRef" :placeholder="$t('common.message.enter', { field: $t('wms.common.customerReference') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.auto.shipmentDestination_6bdccb')" prop="deliveryDestination">
          <el-input v-model="form.deliveryDestination" :placeholder="$t('wms.auto.pleaseEnterTheShipping_82ce24')" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.shippingDate')" prop="deliveryTime">
          <el-date-picker
            v-model="form.deliveryTime"
            clearable
            type="date"
            value-format="YYYY-MM-DD HH:mm:ss"
            :placeholder="$t('common.message.choose', { field: $t('common.fields.shippingDate') })"
            :shortcuts="shortcuts"
            style="width: 100% !important"
          ></el-date-picker>
        </el-form-item>
        <el-form-item :label="$t('common.fields.material')" prop="item">
          <el-input v-model="form.item" :placeholder="$t('common.message.enter', { field: $t('common.fields.material') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.previousItemNumber')" prop="oldItem">
          <el-input v-model="form.oldItem" :placeholder="$t('common.message.enter', { field: $t('common.fields.previousItemNumber') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.materialDescription')" prop="itemDesc">
          <el-input v-model="form.itemDesc" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialDescription') })" />
        </el-form-item>
        <el-form-item :label="$t('common.label.shipmentQuantity')" prop="qty">
          <el-input-number v-model="form.qty" :min="0" controls-position="right" :placeholder="$t('common.message.enter', { field: $t('common.fields.quantity') })" />
        </el-form-item>
        <el-form-item :label="$t('wms.auto.quantityRemarks_720100')" prop="qtyRemark">
          <el-input v-model="form.qtyRemark" type="textarea" :autosize="{ minRows: 2, maxRows: 4 }" maxlength="255" show-word-limit :placeholder="$t('wms.auto.pleaseEnterQuantityRemarks_5286bf')" />
        </el-form-item>
        <el-form-item :label="$t('common.label.status')" prop="status">
          <el-select v-model="form.status" :placeholder="$t('common.message.choose', { field: $t('common.fields.status') })">
            <el-option
              v-for="dict in wms_shipping_notice_status"
              :key="dict.value"
              :label="dict.label"
              :value="parseInt(dict.value)"
              :disabled="(form.id && (dict.value == 2 || dict.value == 3)) || !form.id ? false : true"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('common.label.remark')" prop="remark">
          <el-input v-model="form.remark" type="textarea" :autosize="{ minRows: 2, maxRows: 4 }" maxlength="1000" show-word-limit :placeholder="$t('common.message.enter', { field: $t('common.fields.remark') })" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancel">{{ $t('common.action.cancel') }}</el-button>
          <el-button :loading="buttonLoading" type="primary" @click="submitForm()">{{ $t('common.action.confirm') }}</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 导入对话框 -->
    <el-dialog v-model="upload.open" :title="upload.title" width="400px" append-to-body>
      <el-upload
        ref="uploadRef"
        :limit="1"
        accept=".xlsx, .xls"
        :headers="upload.headers"
        :action="upload.url + '?updateSupport=' + upload.updateSupport"
        :disabled="upload.isUploading"
        :on-progress="handleFileUploadProgress"
        :on-success="handleFileSuccess"
        :auto-upload="false"
        drag
      >
        <el-icon class="el-icon--upload">
          <i-ep-upload-filled />
        </el-icon>
        <div class="el-upload__text">{{ $t('common.label.dropAFileHereOr') }}<em>{{ $t('common.label.clickToUpload') }}</em></div>
        <template #tip>
          <div class="text-center el-upload__tip">
            <span>{{ $t('common.label.onlyXlsAndXlsxFilesAreSupported') }}</span>
            <el-link type="primary" :underline="false" style="font-size: 12px; vertical-align: baseline" @click="importTemplate">{{ $t('common.label.downloadTemplate') }}</el-link>
          </div>
        </template>
      </el-upload>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="upload.open = false">{{ $t('common.action.cancel') }}</el-button>
          <el-button type="primary" @click="submitFileForm">{{ $t('common.action.confirm') }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="ShippingNotice" lang="ts">
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { listShippingNotice, getShippingNotice, delShippingNotice, addShippingNotice, updateShippingNotice } from '@/api/wms/shippingNotice';
import { getShippingCustomerNotice } from '@/api/wms/shippingCustomerNotice';
import { ShippingNoticeVO, ShippingNoticeQuery, ShippingNoticeForm } from '@/api/wms/shippingNotice/types';
import { globalHeaders } from '@/utils/request';
import { parseTime } from '@/utils/ruoyi';
import { ref } from 'vue';

const route = useRoute();
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { wms_shipping_notice_status } = toRefs<any>(proxy?.useDict('wms_shipping_notice_status'));
const shippingNoticeList = ref<ShippingNoticeVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const shortcuts = [
  {
    text: translateMessage('wms.auto.theDayBeforeYesterday_f25223'),
    value: () => {
      const date = new Date();
      date.setTime(date.getTime() - 3600 * 1000 * 48);
      return date;
    }
  },
  {
    text: translateMessage('wms.auto.yesterday_59c4fc'),
    value: () => {
      const date = new Date();
      date.setTime(date.getTime() - 3600 * 1000 * 24);
      return date;
    }
  },
  {
    text: translateMessage('wms.auto.today_17e83c'),
    value: new Date()
  },
  {
    text: translateMessage('wms.auto.tomorrow_b76ce2'),
    value: () => {
      const date = new Date();
      date.setTime(date.getTime() + 3600 * 1000 * 24);
      return date;
    }
  },
  {
    text: translateMessage('wms.auto.theDayAfterTomorrow_639e8f'),
    value: () => {
      const date = new Date();
      date.setTime(date.getTime() + 3600 * 1000 * 48);
      return date;
    }
  }
];
const queryFormRef = ref<ElFormInstance>();
const shippingNoticeFormRef = ref<ElFormInstance>();
const uploadRef = ref<ElUploadInstance>();
const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});
const tableKey = ref(1);
// 创建响应式数组对象
const columns = ref<FieldOption[]>([
  { key: 1, label: translateMessage('common.fields.customerCode'), visible: true },
  { key: 2, label: translateMessage('common.fields.customerName'), visible: true },
  { key: 3, label: translateMessage('common.label.customerOrderNo'), visible: true },
  { key: 4, label: translateMessage('wms.common.customerReference'), visible: true },
  { key: 5, label: translateMessage('common.entity.material'), visible: true },
  { key: 6, label: translateMessage('common.fields.previousItemNumber'), visible: true },
  { key: 7, label: translateMessage('common.fields.materialDescription'), visible: true },
  { key: 8, label: translateMessage('common.fields.shippingDate'), visible: true },
  { key: 9, label: translateMessage('common.label.destination'), visible: true },
  { key: 10, label: translateMessage('common.label.shipmentQuantity'), visible: true },
  { key: 11, label: translateMessage('wms.auto.numberOfScans_57b7bc'), visible: true },
  { key: 12, label: translateMessage('wms.auto.quantityRemarks_720100'), visible: true },
  { key: 13, label: translateMessage('common.fields.status'), visible: true },
  { key: 14, label: translateMessage('common.fields.remark'), visible: true }
]);
watch(
  columns,
  () => {
    tableKey.value = tableKey.value + 1;
  },
  { immediate: true }
);
const initFormData: ShippingNoticeForm = {
  id: undefined,
  shippingCustomerNoticeId: undefined,
  customerCode: undefined,
  customerName: undefined,
  customerNo: undefined,
  customerRef: undefined,
  shipmentNo: undefined,
  deliveryDestination: undefined,
  deliveryTime: undefined,
  item: undefined,
  oldItem: undefined,
  itemDesc: undefined,
  qty: undefined,
  qtyRemark: undefined,
  statusList: [],
  remark: undefined
};
const data = reactive<PageData<ShippingNoticeForm, ShippingNoticeQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    shippingCustomerNoticeId: undefined,
    customerCode: undefined,
    customerName: undefined,
    customerNo: undefined,
    customerRef: undefined,
    shipmentNo: undefined,
    deliveryDestination: undefined,
    deliveryTime: undefined,
    item: undefined,
    oldItem: undefined,
    itemDesc: undefined,
    qty: undefined,
    qtyRemark: undefined,
    statusList: undefined,
    params: {}
  },
  rules: {
    // id: [{ required: true, message: requiredFieldMessage('primaryKey'), trigger: 'blur' }],
    // customerCode: [{ required: true, message: requiredFieldMessage('customerCode'), trigger: 'blur' }],
    customerName: [{ required: true, message: requiredFieldMessage('customerName'), trigger: 'blur' }],
    deliveryTime: [{ required: true, message: requiredFieldMessage('shippingDate'), trigger: 'blur' }],
    item: [{ required: true, message: requiredFieldMessage('material'), trigger: 'blur' }],
    itemDesc: [{ required: true, message: requiredFieldMessage('materialDescription'), trigger: 'blur' }]
  }
});

/*** 出货通知导入参数 */
const upload = reactive<ImportOption>({
  // 是否显示弹出层（用户导入）
  open: false,
  // 弹出层标题（用户导入）
  title: '',
  // 是否禁用上传
  isUploading: false,
  // 是否更新已经存在的用户数据
  updateSupport: 0,
  // 设置上传的请求头部
  headers: globalHeaders(),
  // 上传的地址
  url: import.meta.env.VITE_APP_BASE_API + '/wms/shippingNotice/importData'
});
const { queryParams, form, rules } = toRefs(data);

/** 查询出货通知列表 */
const getList = async () => {
  loading.value = true;
  if (queryParams.value.shippingCustomerNoticeId) {
    queryParams.value.deliveryTime = null;
  }
  const res = await listShippingNotice(queryParams.value);
  shippingNoticeList.value = res.rows;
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
  shippingNoticeFormRef.value?.resetFields();
};

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getRouterParams();
  getList();
};

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value?.resetFields();
  handleQuery();
};

/** 多选框选中数据 */
const handleSelectionChange = (selection: ShippingNoticeVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = async () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加出货通知';
  if (queryParams.value.shippingCustomerNoticeId) {
    const res = await getShippingCustomerNotice(queryParams.value.shippingCustomerNoticeId);
    form.value.customerCode = res.data.customerCode;
    form.value.customerName = res.data.customerName;
    form.value.deliveryTime = res.data.deliveryTime;
  }
};

/** 修改按钮操作 */
const handleUpdate = async (row?: ShippingNoticeVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getShippingNotice(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改出货通知';
};

/** 提交按钮 */
const submitForm = () => {
  shippingNoticeFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateShippingNotice(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addShippingNotice(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: ShippingNoticeVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('shippingPlan', _ids)).finally(() => (loading.value = false));
  await delShippingNotice(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};
/** 导入按钮操作 */
const handleImport = () => {
  upload.title = '出货通知导入';
  upload.open = true;
};
/** 下载模板操作 */
const importTemplate = () => {
  proxy?.download('wms/shippingNotice/importTemplate', {}, `shippingNotice_template_${new Date().getTime()}.xlsx`);
};
/**文件上传中处理 */
const handleFileUploadProgress = () => {
  upload.isUploading = true;
};
/** 文件上传成功处理 */
const handleFileSuccess = (response: any, file: UploadFile) => {
  upload.open = false;
  upload.isUploading = false;
  uploadRef.value?.handleRemove(file);
  ElMessageBox.alert("<div style='overflow: auto;overflow-x: hidden;max-height: 70vh;padding: 10px 20px 0;'>" + response.msg + '</div>', translateMessage('common.label.importResult'), {
    dangerouslyUseHTMLString: true
  });
  getList();
};

/** 提交上传文件 */
function submitFileForm() {
  uploadRef.value?.submit();
}
/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'wms/shippingNotice/export',
    {
      ...queryParams.value
    },
    `shippingNotice_${new Date().getTime()}.xlsx`
  );
};

/** 获取路由数据 */
const getRouterParams = () => {
  if (route.params && (route.params.shippingNoticeId as string)) {
    if (route.params.type === '1') {
      queryParams.value.shippingCustomerNoticeId = route.params.shippingNoticeId;
      form.value.id = route.params.shippingNoticeId;
    }
    if (route.params.type === '2') {
      queryParams.value.shippingCustomerNoticeId = route.params.shippingNoticeId;
      form.value.id = route.params.shippingNoticeId;
    }
  }
};
onMounted(() => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  queryParams.value.deliveryTime = parseTime(date, '{y}-{m}-{d} {h}:{i}:{s}');
  getRouterParams();
  getList();
});
</script>
<style scoped lang="scss">
/** 移动端展示 **/
@media screen and (max-width: 500px) {
  .el-picker-panel__sidebar {
    width: 100%;
  }
  .el-picker-panel {
    width: 400px !important;
  }
  .el-picker-panel__content {
    width: 100%;
  }
  .el-picker-panel__body {
    margin-left: 0 !important;
    display: flex;
    flex-direction: column;
    min-width: auto !important;
  }
  .el-picker-panel__sidebar {
    position: relative;
  }
  .el-picker-panel__body-wrapper {
    display: flex;
    flex-direction: column;
    align-items: center;
  }
}
</style>
