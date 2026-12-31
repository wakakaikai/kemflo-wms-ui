<template>
  <div class="p-2 dict-page">
    <el-row :gutter="16" class="dict-grid">
      <!-- 字典类型 -->
      <el-col :xs="24" :lg="12">
        <el-card shadow="hover" class="dict-card">
          <template #header>
            <div class="dict-card__header">
              <div class="dict-card__title">{{ $t('system.dict.dataDictionaries') }}</div>
              <right-toolbar v-model:show-search="showTypeSearch" @query-table="getTypeList" />
            </div>
          </template>

          <div v-show="showTypeSearch" class="dict-form-scroll">
            <el-form ref="typeQueryFormRef" :model="typeQueryParams" :inline="true">
              <el-form-item :label="$t('common.fields.dictionaryName')" prop="dictName">
                <el-input v-model="typeQueryParams.dictName" :placeholder="$t('common.message.enter', { field: $t('common.fields.dictionaryName') })" clearable @keyup.enter="handleTypeQuery" />
              </el-form-item>
              <el-form-item :label="$t('common.fields.dictionaryType')" prop="dictType">
                <el-input v-model="typeQueryParams.dictType" :placeholder="$t('common.message.enter', { field: $t('common.fields.dictionaryType') })" clearable @keyup.enter="handleTypeQuery" />
              </el-form-item>
              <el-form-item :label="$t('common.label.createdAt')" style="width: 308px">
                <el-date-picker v-model="dateRange" value-format="YYYY-MM-DD HH:mm:ss" type="daterange" range-separator="-" :start-placeholder="$t('common.label.startDate')" :end-placeholder="$t('common.label.endDate')" :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]"></el-date-picker>
              </el-form-item>
              <el-form-item>
                <el-button type="primary" icon="Search" @click="handleTypeQuery">{{ $t('common.action.search') }}</el-button>
                <el-button icon="Refresh" @click="handleTypeResetQuery">{{ $t('common.action.reset') }}</el-button>
              </el-form-item>
            </el-form>
          </div>

          <div class="dict-actions">
            <el-button v-hasPermi="['system:dict:add']" type="primary" plain icon="Plus" @click="handleTypeAdd">{{ $t('common.action.add') }}</el-button>
            <el-button v-hasPermi="['system:dict:edit']" type="success" plain icon="Edit" :disabled="typeSingle" @click="handleTypeUpdate()">{{ $t('common.action.edit') }}</el-button>
            <el-button v-hasPermi="['system:dict:remove']" type="danger" plain icon="Delete" :disabled="typeMultiple" @click="handleTypeDelete()">{{ $t('common.action.delete') }}</el-button>
            <el-button v-hasPermi="['system:dict:export']" type="warning" plain icon="Download" @click="handleTypeExport">{{ $t('common.action.export') }}</el-button>
            <el-button v-hasPermi="['system:dict:remove']" type="danger" plain icon="Refresh" @click="handleRefreshCache">{{ $t('system.common.refreshCache') }}</el-button>
          </div>

          <div class="dict-table-wrap">
            <el-table ref="typeTableRef" v-loading="typeLoading" border :data="typeList" highlight-current-row @row-click="handleTypeRowClick" @selection-change="handleTypeSelectionChange">
              <el-table-column type="selection" width="55" align="center" />
              <el-table-column v-if="false" :label="$t('system.dict.dictionaryId')" align="center" prop="dictId" />
              <el-table-column :label="$t('common.fields.dictionaryName')" align="center" prop="dictName" />
              <el-table-column :label="$t('common.fields.dictionaryType')" align="center" prop="dictType">
                <template #default="scope">
                  <span class="link-type" @click.stop="handleTypeRowClick(scope.row)">{{ scope.row.dictType }}</span>
                </template>
              </el-table-column>
              <el-table-column :label="$t('common.label.remark')" align="center" prop="remark" />

              <el-table-column :label="$t('common.label.operations')" fixed="right" align="center" width="120" class-name="small-padding fixed-width">
                <template #default="scope">
                  <el-tooltip :content="$t('common.action.edit')" placement="top">
                    <el-button v-hasPermi="['system:dict:edit']" link type="primary" icon="Edit" @click="handleTypeUpdate(scope.row)"></el-button>
                  </el-tooltip>
                  <el-tooltip :content="$t('common.action.delete')" placement="top">
                    <el-button v-hasPermi="['system:dict:remove']" link type="primary" icon="Delete" @click="handleTypeDelete(scope.row)"></el-button>
                  </el-tooltip>
                </template>
              </el-table-column>
            </el-table>
          </div>

          <pagination v-show="typeTotal > 0" v-model:page="typeQueryParams.pageNum" v-model:limit="typeQueryParams.pageSize" :total="typeTotal" @pagination="getTypeList" />
        </el-card>
      </el-col>

      <!-- 字典数据 -->
      <el-col :xs="24" :lg="12">
        <el-card shadow="hover" class="dict-card">
          <template #header>
            <div class="dict-card__header">
              <div class="dict-card__title">
                {{ $t('system.dict.dictionaryEntries') }}
                <span class="dict-card__subtitle">{{ currentDictLabel }}</span>
              </div>
              <right-toolbar v-model:show-search="showDataSearch" @query-table="getDataList" />
            </div>
          </template>

          <div v-show="showDataSearch" class="dict-form-scroll">
            <el-form ref="dataQueryFormRef" :model="dataQueryParams" :inline="true">
              <el-form-item :label="$t('common.fields.dictionaryLabel')" prop="dictLabel">
                <el-input v-model="dataQueryParams.dictLabel" :placeholder="$t('common.message.enter', { field: $t('common.fields.dictionaryLabel') })" clearable :disabled="!hasCurrentDict" @keyup.enter="handleDataQuery" />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" icon="Search" :disabled="!hasCurrentDict" @click="handleDataQuery">{{ $t('common.action.search') }}</el-button>
                <el-button icon="Refresh" :disabled="!hasCurrentDict" @click="handleDataResetQuery">{{ $t('common.action.reset') }}</el-button>
              </el-form-item>
            </el-form>
          </div>

          <div class="dict-actions">
            <el-button v-hasPermi="['system:dict:add']" type="primary" plain icon="Plus" :disabled="!hasCurrentDict" @click="handleDataAdd">{{ $t('common.action.add') }}</el-button>
            <el-button v-hasPermi="['system:dict:edit']" type="success" plain icon="Edit" :disabled="dataSingle || !hasCurrentDict" @click="handleDataUpdate()">{{ $t('common.action.edit') }}</el-button>
            <el-button v-hasPermi="['system:dict:remove']" type="danger" plain icon="Delete" :disabled="dataMultiple || !hasCurrentDict" @click="handleDataDelete()">{{ $t('common.action.delete') }}</el-button>
            <el-button v-hasPermi="['system:dict:export']" type="warning" plain icon="Download" :disabled="!hasCurrentDict" @click="handleDataExport">{{ $t('common.action.export') }}</el-button>
          </div>

          <div class="dict-table-wrap">
            <el-table v-loading="dataLoading" border :data="dataList" @selection-change="handleDataSelectionChange">
              <el-table-column type="selection" width="55" align="center" />
              <el-table-column v-if="false" :label="$t('system.dict.dictionaryCode')" align="center" prop="dictCode" />
              <el-table-column :label="$t('common.fields.dictionaryLabel')" align="center" prop="dictLabel">
                <template #default="scope">
                  <span v-if="(scope.row.listClass === '' || scope.row.listClass === 'default') && (scope.row.cssClass === '' || scope.row.cssClass == null)">{{ translateDictLabel(scope.row.dictLabel) }}</span>
                  <el-tag v-else :type="scope.row.listClass === 'primary' || scope.row.listClass === 'default' ? 'primary' : scope.row.listClass" :class="scope.row.cssClass">{{ translateDictLabel(scope.row.dictLabel) }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column :label="$t('common.fields.dictionaryValue')" align="center" prop="dictValue" />
               <el-table-column :label="$t('system.dict.parentValue')" align="center" prop="parentDictValue" />
              <el-table-column :label="$t('system.dict.dictionaryOrder')" align="center" prop="dictSort"  />
              <el-table-column :label="$t('common.label.remark')" align="center" prop="remark"  />
              <el-table-column :label="$t('common.label.operations')" fixed="right" align="center" width="120" class-name="small-padding fixed-width">
                <template #default="scope">
                  <el-tooltip :content="$t('common.action.edit')" placement="top">
                    <el-button v-hasPermi="['system:dict:edit']" link type="primary" icon="Edit" @click="handleDataUpdate(scope.row)"></el-button>
                  </el-tooltip>
                  <el-tooltip :content="$t('common.action.delete')" placement="top">
                    <el-button v-hasPermi="['system:dict:remove']" link type="primary" icon="Delete" @click="handleDataDelete(scope.row)"></el-button>
                  </el-tooltip>
                </template>
              </el-table-column>
            </el-table>
          </div>

          <pagination v-show="dataTotal > 0" v-model:page="dataQueryParams.pageNum" v-model:limit="dataQueryParams.pageSize" :total="dataTotal" @pagination="getDataList" />
        </el-card>
      </el-col>
    </el-row>

    <!-- 字典类型对话框 -->
    <el-dialog v-model="typeDialog.visible" :title="typeDialog.title" width="500px" append-to-body>
      <el-form ref="typeFormRef" :model="typeForm" :rules="typeRules" label-width="100px">
        <el-form-item :label="$t('common.fields.dictionaryName')" prop="dictName">
          <el-input v-model="typeForm.dictName" :placeholder="$t('common.message.enter', { field: $t('common.fields.dictionaryName') })" />
        </el-form-item>
        <el-form-item prop="dictType">
          <template #label>
            <span>
              <el-tooltip :content="$t('system.dict.storageKeyEgSysUserSex')" placement="top">
                <el-icon><question-filled /></el-icon>
              </el-tooltip>
              {{ $t('common.fields.dictionaryType') }}
            </span>
          </template>
          <el-input v-model="typeForm.dictType" :placeholder="$t('common.message.enter', { field: $t('common.fields.dictionaryType') })" maxlength="100" />
        </el-form-item>
        <el-form-item :label="$t('common.label.remark')" prop="remark">
          <el-input v-model="typeForm.remark" type="textarea" :placeholder="$t('common.label.enterText')"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitTypeForm">{{ $t('common.action.confirm') }}</el-button>
          <el-button @click="cancelType">{{ $t('common.action.cancel') }}</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 字典数据对话框 -->
    <el-dialog v-model="dataDialog.visible" :title="dataDialog.title" width="500px" append-to-body>
      <el-form ref="dataFormRef" :model="dataForm" :rules="dataRules" label-width="80px">
        <el-form-item :label="$t('common.fields.dictionaryType')">
          <el-input v-model="dataForm.dictType" :disabled="true" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.dataLabel')" prop="dictLabel">
          <el-input v-model="dataForm.dictLabel" :placeholder="$t('common.message.enter', { field: $t('common.fields.dataLabel') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.dataValue')" prop="dictValue">
          <el-input v-model="dataForm.dictValue" :placeholder="$t('common.message.enter', { field: $t('common.fields.dataValue') })" />
        </el-form-item>
        <el-form-item :label="$t('system.dict.parentValue')" prop="parentDictValue">
          <el-input v-model="dataForm.parentDictValue" :placeholder="$t('common.message.enter', { field: $t('system.dict.parentValue') })" />
        </el-form-item>
        <el-form-item :label="$t('system.dict.styleProperties')" prop="cssClass">
          <el-input v-model="dataForm.cssClass" :placeholder="$t('common.message.enter', { field: $t('system.dict.styleProperties') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.displayOrderField')" prop="dictSort">
          <el-input-number v-model="dataForm.dictSort" controls-position="right" :min="0" />
        </el-form-item>
        <el-form-item :label="$t('system.dict.displayStyle')" prop="listClass">
          <el-select v-model="dataForm.listClass">
            <el-option v-for="item in listClassOptions" :key="item.value" :label="item.label + '(' + item.value + ')'" :value="item.value"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('common.label.remark')" prop="remark">
          <el-input v-model="dataForm.remark" type="textarea" :placeholder="$t('common.label.enterText')"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitDataForm">{{ $t('common.action.confirm') }}</el-button>
          <el-button @click="cancelData">{{ $t('common.action.cancel') }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Dict" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDictLabel, originalDisplayName } from '@/utils/i18n';
import { useDictStore } from '@/store/modules/dict';
import { listType, getType, delType, addType, updateType, refreshCache } from '@/api/system/dict/type';
import { listData, getData, delData, addData, updateData } from '@/api/system/dict/data';
import { DictTypeForm, DictTypeQuery, DictTypeVO } from '@/api/system/dict/type/types';
import { DictDataForm, DictDataQuery, DictDataVO } from '@/api/system/dict/data/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const typeList = ref<DictTypeVO[]>([]);
const typeLoading = ref(true);
const showTypeSearch = ref(true);
const typeIds = ref<Array<number | string>>([]);
const typeSingle = ref(true);
const typeMultiple = ref(true);
const typeTotal = ref(0);
const dateRange = ref<[DateModelType, DateModelType]>(['', '']);

const typeFormRef = ref<ElFormInstance>();
const typeQueryFormRef = ref<ElFormInstance>();
const typeTableRef = ref<ElTableInstance>();

const typeDialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const typeInitFormData: DictTypeForm = {
  dictId: undefined,
  dictName: '',
  dictType: '',
  remark: ''
};

const typeState = reactive<PageData<DictTypeForm, DictTypeQuery>>({
  form: { ...typeInitFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    dictName: '',
    dictType: ''
  },
  rules: {
    dictName: [{ required: true, message: requiredFieldMessage('dictionaryName'), trigger: 'blur' }],
    dictType: [{ required: true, message: requiredFieldMessage('dictionaryType'), trigger: 'blur' }]
  }
});

const { queryParams: typeQueryParams, form: typeForm, rules: typeRules } = toRefs(typeState);

const currentDict = ref<DictTypeVO | null>(null);
const hasCurrentDict = computed(() => !!currentDict.value);
const currentDictLabel = computed(() => {
  if (!currentDict.value) return '请先选择字典';
  return `${currentDict.value.dictName} / ${currentDict.value.dictType}`;
});

const dataList = ref<DictDataVO[]>([]);
const dataLoading = ref(false);
const showDataSearch = ref(true);
const dataIds = ref<Array<string | number>>([]);
const dataSingle = ref(true);
const dataMultiple = ref(true);
const dataTotal = ref(0);

const dataFormRef = ref<ElFormInstance>();
const dataQueryFormRef = ref<ElFormInstance>();

const dataDialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const listClassOptions = ref<Array<{ value: string; label: string }>>([
  { value: 'default', label: translateMessage('common.label.default') },
  { value: 'primary', label: translateMessage('common.label.primary') },
  { value: 'success', label: translateMessage('common.label.success') },
  { value: 'info', label: translateMessage('system.auto.information_2da40f') },
  { value: 'warning', label: translateMessage('lowcode.designer.warning') },
  { value: 'danger', label: translateMessage('lowcode.designer.danger') }
]);

const dataInitFormData: DictDataForm = {
  dictCode: undefined,
  dictLabel: '',
  dictValue: '',
  parentDictValue: '',
  cssClass: '',
  listClass: 'primary',
  dictSort: 0,
  remark: ''
};

const dataState = reactive<PageData<DictDataForm, DictDataQuery>>({
  form: { ...dataInitFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    dictName: '',
    dictType: '',
    dictLabel: ''
  },
  rules: {
    dictLabel: [{ required: true, message: requiredFieldMessage('dataLabel'), trigger: 'blur' }],
    dictValue: [{ required: true, message: requiredFieldMessage('dataValue'), trigger: 'blur' }],
    dictSort: [{ required: true, message: requiredFieldMessage('dataOrder'), trigger: 'blur' }]
  }
});

const { queryParams: dataQueryParams, form: dataForm, rules: dataRules } = toRefs(dataState);

const getTypeList = () => {
  typeLoading.value = true;
  listType(proxy?.addDateRange(typeQueryParams.value, dateRange.value)).then((res) => {
    typeList.value = res.rows;
    typeTotal.value = res.total;
    typeLoading.value = false;
    ensureCurrentType();
  });
};

const ensureCurrentType = () => {
  if (!typeList.value.length) {
    currentDict.value = null;
    dataQueryParams.value.dictType = '';
    dataList.value = [];
    dataTotal.value = 0;
    return;
  }

  const current = currentDict.value && typeList.value.find((item) => item.dictId === currentDict.value?.dictId);
  const nextRow = current || typeList.value[0];
  setCurrentType(nextRow);
};

const setCurrentType = (row: DictTypeVO) => {
  currentDict.value = row;
  dataQueryParams.value.dictType = row.dictType;
  dataQueryParams.value.pageNum = 1;
  dataQueryParams.value.dictLabel = '';
  getDataList();
  nextTick(() => typeTableRef.value?.setCurrentRow(row));
};

const handleTypeRowClick = (row: DictTypeVO) => {
  setCurrentType(row);
};

const cancelType = () => {
  resetTypeForm();
  typeDialog.visible = false;
};

const resetTypeForm = () => {
  typeForm.value = { ...typeInitFormData };
  typeFormRef.value?.resetFields();
};

const handleTypeQuery = () => {
  typeQueryParams.value.pageNum = 1;
  getTypeList();
};

const handleTypeResetQuery = () => {
  dateRange.value = ['', ''];
  typeQueryFormRef.value?.resetFields();
  handleTypeQuery();
};

const handleTypeAdd = () => {
  resetTypeForm();
  typeDialog.visible = true;
  typeDialog.title = '添加字典类型';
};

const handleTypeSelectionChange = (selection: DictTypeVO[]) => {
  typeIds.value = selection.map((item) => item.dictId);
  typeSingle.value = selection.length != 1;
  typeMultiple.value = !selection.length;
};

const handleTypeUpdate = async (row?: DictTypeVO) => {
  resetTypeForm();
  const dictId = row?.dictId || typeIds.value[0];
  const res = await getType(dictId);
  Object.assign(typeForm.value, res.data);
  typeDialog.visible = true;
  typeDialog.title = '修改字典类型';
};

const submitTypeForm = () => {
  typeFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      typeForm.value.dictId ? await updateType(typeForm.value) : await addType(typeForm.value);
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      typeDialog.visible = false;
      getTypeList();
    }
  });
};

const handleTypeDelete = async (row?: DictTypeVO) => {
  const dictIds = row?.dictId || typeIds.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('dictionary', dictIds));
  await delType(dictIds);
  getTypeList();
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
};

const handleTypeExport = () => {
  proxy?.download(
    'system/dict/type/export',
    {
      ...typeQueryParams.value
    },
    `dict_${getExportTimestamp()}.xlsx`
  );
};

const handleRefreshCache = async () => {
  await refreshCache();
  proxy?.$modal.msgSuccess(translateMessage('system.dict.refreshed'));
  useDictStore().cleanDict();
};

const getDataList = async () => {
  if (!currentDict.value) {
    dataList.value = [];
    dataTotal.value = 0;
    dataLoading.value = false;
    return;
  }
  dataLoading.value = true;
  const res = await listData({
    ...dataQueryParams.value,
    dictLabel: originalDisplayName(dataQueryParams.value.dictLabel, 'dictionary') ?? ''
  });
  dataList.value = res.rows;
  dataTotal.value = res.total;
  dataLoading.value = false;
};

const cancelData = () => {
  dataDialog.visible = false;
  resetDataForm();
};

const resetDataForm = () => {
  dataForm.value = { ...dataInitFormData };
  dataFormRef.value?.resetFields();
};

const handleDataQuery = () => {
  if (!currentDict.value) return;
  dataQueryParams.value.pageNum = 1;
  getDataList();
};

const handleDataResetQuery = () => {
  dataQueryFormRef.value?.resetFields();
  dataQueryParams.value.dictLabel = '';
  handleDataQuery();
};

const handleDataAdd = () => {
  if (!currentDict.value) {
    proxy?.$modal.msgWarning(translateMessage('system.dict.selectADictionaryFirst'));
    return;
  }
  resetDataForm();
  dataForm.value.dictType = currentDict.value.dictType;
  dataDialog.visible = true;
  dataDialog.title = '添加字典数据';
};

const handleDataSelectionChange = (selection: DictDataVO[]) => {
  dataIds.value = selection.map((item) => item.dictCode);
  dataSingle.value = selection.length != 1;
  dataMultiple.value = !selection.length;
};

const handleDataUpdate = async (row?: DictDataVO) => {
  if (!currentDict.value) {
    proxy?.$modal.msgWarning(translateMessage('system.dict.selectADictionaryFirst'));
    return;
  }
  resetDataForm();
  const dictCode = row?.dictCode || dataIds.value[0];
  const res = await getData(dictCode);
  Object.assign(dataForm.value, res.data);
  dataDialog.visible = true;
  dataDialog.title = '修改字典数据';
};

const submitDataForm = () => {
  dataFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      dataForm.value.dictCode ? await updateData(dataForm.value) : await addData(dataForm.value);
      useDictStore().removeDict(dataQueryParams.value.dictType);
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dataDialog.visible = false;
      await getDataList();
    }
  });
};

const handleDataDelete = async (row?: DictDataVO) => {
  if (!currentDict.value) {
    proxy?.$modal.msgWarning(translateMessage('system.dict.selectADictionaryFirst'));
    return;
  }
  const dictCodes = row?.dictCode || dataIds.value;
  await proxy?.$modal.confirm(translateMessage('common.message.confirmDeleteDict', { ids: dictCodes }));
  await delData(dictCodes);
  await getDataList();
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  useDictStore().removeDict(dataQueryParams.value.dictType);
};

const handleDataExport = () => {
  if (!currentDict.value) {
    proxy?.$modal.msgWarning(translateMessage('system.dict.selectADictionaryFirst'));
    return;
  }
  proxy?.download(
    'system/dict/data/export',
    {
      ...dataQueryParams.value
    },
    `dict_data_${getExportTimestamp()}.xlsx`
  );
};

onMounted(() => {
  getTypeList();
});
</script>

<style lang="scss" scoped>
.dict-grid {
  row-gap: 16px;
}

.dict-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.dict-card__title {
  display: inline-flex;
  align-items: baseline;
  gap: 8px;
  font-weight: 600;
}

.dict-card__subtitle {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.dict-form-scroll {
  max-height: 200px;
  overflow: auto;
  margin-bottom: 12px;
  padding-right: 6px;
  padding-bottom: 4px;
}

.dict-form-scroll :deep(.el-form) {
  display: flex;
  flex-wrap: wrap;
  column-gap: 12px;
  row-gap: 10px;
}

.dict-form-scroll :deep(.el-form-item) {
  margin: 0;
}

.dict-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 8px 0 12px;
}

.dict-actions :deep(.el-button) {
  height: 32px;
  padding: 0 14px;
}

.dict-actions :deep(.el-button + .el-button) {
  margin-left: 0;
}

.dict-table-wrap {
  overflow-x: auto;
}
</style>
