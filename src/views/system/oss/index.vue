<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item :label="$t('system.oss.fileName')" prop="fileName">
              <el-input v-model="queryParams.fileName" :placeholder="$t('common.message.enter', { field: $t('system.oss.fileName') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('system.auto.originalName_3837a0')" prop="originalName">
              <el-input v-model="queryParams.originalName" :placeholder="$t('system.auto.pleaseEnterTheOriginal_1e2c63')" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('system.auto.fileExtension_631a66')" prop="fileSuffix">
              <el-input v-model="queryParams.fileSuffix" :placeholder="$t('system.auto.pleaseEnterTheFile_c1c654')" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.label.createdAt')" style="width: 308px">
              <el-date-picker v-model="dateRangeCreateTime" value-format="YYYY-MM-DD HH:mm:ss" type="daterange" range-separator="-" :start-placeholder="$t('common.label.startDate')" :end-placeholder="$t('common.label.endDate')" :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]"></el-date-picker>
            </el-form-item>
            <el-form-item :label="$t('system.auto.serviceProvider_c08681')" prop="service">
              <el-input v-model="queryParams.service" :placeholder="$t('system.auto.pleaseEnterTheService_90aa3a')" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="search" @click="handleQuery">{{ $t('common.action.search') }}</el-button>
              <el-button icon="Refresh" @click="resetQuery">{{ $t('common.action.reset') }}</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </div>
    </transition>

    <el-card shadow="hover">
      <template #header>
        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5">
            <el-button v-hasPermi="['system:oss:upload']" type="primary" plain icon="Upload" @click="handleFile">{{ $t('system.oss.uploadFile') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['system:oss:upload']" type="primary" plain icon="Upload" @click="handleImage">{{ $t('system.oss.uploadImage') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['system:oss:remove']" type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()"> {{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['system:oss:edit']" :type="previewListResource ? 'danger' : 'warning'" plain @click="handlePreviewListResource(!previewListResource)">{{ $t('system.auto.previewSwitch_bbaa23') }} {{ previewListResource ? $t('system.auto.disable_be70be') : $t('common.label.enable') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['system:ossConfig:list']" type="info" plain icon="Operation" @click="handleOssConfig">{{ $t('system.oss.configuration') }}</el-button>
          </el-col>
          <right-toolbar v-model:show-search="showSearch" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-if="showTable" v-loading="loading" :data="ossList" border :header-cell-class-name="handleHeaderClass" @selection-change="handleSelectionChange" @header-click="handleHeaderCLick">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column v-if="false" :label="$t('system.auto.objectStoragePrimaryKey_d07008')" align="center" prop="ossId" />
        <el-table-column :label="$t('system.oss.fileName')" align="center" prop="fileName" />
        <el-table-column :label="$t('system.auto.originalName_3837a0')" align="center" prop="originalName" />
        <el-table-column :label="$t('system.auto.fileExtension_631a66')" align="center" prop="fileSuffix" />
        <el-table-column :label="$t('system.auto.fileDisplay_1ce5d1')" align="center" prop="url" min-width="200">
          <template #default="scope">
            <div v-if="previewListResource" class="oss-file-display">
              <QmsFileTypeIcon :file-name="displayFileName(scope.row)" />
              <el-link type="primary" :underline="false" class="oss-file-link" @click="handlePreview(scope.row)">
                {{ displayFileName(scope.row) }}
              </el-link>
            </div>
            <span v-else class="oss-url-text">{{ scope.row.url }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.label.createdAt')" align="center" prop="createTime" width="180" sortable="custom">
          <template #default="scope">
            <span>{{ proxy.parseTime(scope.row.createTime, '{y}-{m}-{d}') }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('system.auto.uploadedBy_135298')" align="center" prop="createByName" />
        <el-table-column :label="$t('system.auto.serviceProvider_c08681')" align="center" prop="service" sortable="custom" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.label.preview')" placement="top">
              <el-button v-hasPermi="['system:oss:download']" link type="primary" icon="View" @click="handlePreview(scope.row)"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.fields.download')" placement="top">
              <el-button v-hasPermi="['system:oss:download']" link type="primary" icon="Download" @click="handleDownload(scope.row)"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button v-hasPermi="['system:oss:remove']" link type="primary" icon="Delete" @click="handleDelete(scope.row)"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>
    <!-- 添加或修改OSS对象存储对话框 -->
    <el-dialog v-model="dialog.visible" :title="dialog.title" width="500px" append-to-body>
      <el-form ref="ossFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item :label="$t('system.oss.fileName')">
          <fileUpload v-if="type === 0" v-model="form.file" />
          <imageUpload v-if="type === 1" v-model="form.file" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button :loading="buttonLoading" type="primary" @click="submitForm">{{ $t('common.action.confirm') }}</el-button>
          <el-button @click="cancel">{{ $t('common.action.cancel') }}</el-button>
        </div>
      </template>
    </el-dialog>

    <OssFilePreview ref="ossPreviewRef" />
  </div>
</template>

<script setup name="Oss" lang="ts">
import { confirmDeleteMessage, requiredFieldMessage, translateMessage } from '@/utils/i18n';
import { delOss, listOss } from '@/api/system/oss';
import OssFilePreview from '@/components/OssFilePreview/index.vue';
import QmsFileTypeIcon from '@/components/QmsFileTypeIcon/index.vue';
import { OssForm, OssQuery, OssVO } from '@/api/system/oss/types';

const router = useRouter();
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const ossList = ref<OssVO[]>([]);
const showTable = ref(true);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const type = ref(0);
const previewListResource = ref(true);
const dateRangeCreateTime = ref<[DateModelType, DateModelType]>(['', '']);
const ossPreviewRef = ref<InstanceType<typeof OssFilePreview>>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

// 默认排序
const defaultSort = ref({ prop: 'createTime', order: 'ascending' });

const ossFormRef = ref<ElFormInstance>();
const queryFormRef = ref<ElFormInstance>();

const initFormData = {
  file: undefined
};
const data = reactive<PageData<OssForm, OssQuery>>({
  form: { ...initFormData },
  // 查询参数
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    fileName: '',
    originalName: '',
    fileSuffix: '',
    createTime: '',
    service: '',
    orderByColumn: defaultSort.value.prop,
    isAsc: defaultSort.value.order
  },
  rules: {
    file: [{ required: true, message: requiredFieldMessage('file'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询OSS对象存储列表 */
const getList = async () => {
  loading.value = true;
  const res = await proxy?.getConfigKey('sys.oss.previewListResource');
  previewListResource.value = res?.data === undefined ? true : res.data === 'true';
  const response = await listOss(proxy?.addDateRange(queryParams.value, dateRangeCreateTime.value, 'CreateTime'));
  ossList.value = response.rows;
  total.value = response.total;
  loading.value = false;
  showTable.value = true;
};
const displayFileName = (row: OssVO) => row.originalName || row.fileName || String(row.ossId);

const handlePreview = (row: OssVO) => {
  ossPreviewRef.value?.open({
    ossId: row.ossId,
    fileName: row.fileName,
    originalName: row.originalName,
    url: row.url
  });
};

/** 取消按钮 */
function cancel() {
  dialog.visible = false;
  reset();
}

/** 表单重置 */
function reset() {
  form.value = { ...initFormData };
  ossFormRef.value?.resetFields();
}

/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

/** 重置按钮操作 */
function resetQuery() {
  showTable.value = false;
  dateRangeCreateTime.value = ['', ''];
  queryFormRef.value?.resetFields();
  queryParams.value.orderByColumn = defaultSort.value.prop;
  queryParams.value.isAsc = defaultSort.value.order;
  handleQuery();
}

/** 选择条数  */
function handleSelectionChange(selection: OssVO[]) {
  ids.value = selection.map((item) => item.ossId);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
}

/** 设置列的排序为我们自定义的排序 */
const handleHeaderClass = ({ column }: any): any => {
  column.order = column.multiOrder;
};
/** 点击表头进行排序 */
const handleHeaderCLick = (column: any) => {
  if (column.sortable !== 'custom') {
    return;
  }
  switch (column.multiOrder) {
    case 'descending':
      column.multiOrder = 'ascending';
      break;
    case 'ascending':
      column.multiOrder = '';
      break;
    default:
      column.multiOrder = 'descending';
      break;
  }
  handleOrderChange(column.property, column.multiOrder);
};
const handleOrderChange = (prop: string, order: string) => {
  const orderByArr = queryParams.value.orderByColumn ? queryParams.value.orderByColumn.split(',') : [];
  const isAscArr = queryParams.value.isAsc ? queryParams.value.isAsc.split(',') : [];
  const propIndex = orderByArr.indexOf(prop);
  if (propIndex !== -1) {
    if (order) {
      //排序里已存在 只修改排序
      isAscArr[propIndex] = order;
    } else {
      //如果order为null 则删除排序字段和属性
      isAscArr.splice(propIndex, 1); //删除排序
      orderByArr.splice(propIndex, 1); //删除属性
    }
  } else {
    //排序里不存在则新增排序
    orderByArr.push(prop);
    isAscArr.push(order);
  }
  //合并排序
  queryParams.value.orderByColumn = orderByArr.join(',');
  queryParams.value.isAsc = isAscArr.join(',');
  getList();
};
/** 任务日志列表查询 */
const handleOssConfig = () => {
  router.push('/system/oss-config/index');
};
/** 文件按钮操作 */
const handleFile = () => {
  reset();
  type.value = 0;
  dialog.visible = true;
  dialog.title = '上传文件';
};
/** 图片按钮操作 */
const handleImage = () => {
  reset();
  type.value = 1;
  dialog.visible = true;
  dialog.title = '上传图片';
};
/** 提交按钮 */
const submitForm = () => {
  dialog.visible = false;
  getList();
};
/** 下载按钮操作 */
const handleDownload = (row: OssVO) => {
  proxy?.$download.oss(row.ossId);
};
/** 预览开关按钮  */
const handlePreviewListResource = async (preview: boolean) => {
  const text = translateMessage(preview ? 'common.action.enable' : 'common.action.disable');
  try {
    await proxy?.$modal.confirm(translateMessage('common.message.confirmPreviewConfig', { action: text }));
    await proxy?.updateConfigByKey('sys.oss.previewListResource', preview);
    await getList();
    proxy?.$modal.msgSuccess(translateMessage('common.message.actionSuccessful', { action: text }));
  } catch {
    return;
  }
};
/** 删除按钮操作 */
const handleDelete = async (row?: OssVO) => {
  const ossIds = row?.ossId || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('ossObject', ossIds));
  loading.value = true;
  await delOss(ossIds).finally(() => (loading.value = false));
  await getList();
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
};

onMounted(() => {
  getList();
});
</script>

<style scoped lang="scss">
.oss-file-display {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  max-width: 100%;
}

.oss-file-link {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.oss-url-text {
  word-break: break-all;
  color: #606266;
  font-size: 12px;
}
</style>
