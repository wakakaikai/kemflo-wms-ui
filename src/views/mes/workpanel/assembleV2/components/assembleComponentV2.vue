<template>
  <el-card>
    <el-form ref="queryFormRef" :model="form" :rules="rules" label-width="auto" :inline="true">
      <el-row :gutter="24">
        <el-col :lg="8" :md="8" :sm="12">
          <el-form-item :label="$t('common.fields.productBarcode')" prop="sfc" style="display: flex; width: 100%">
            <el-input ref="sfcInputRef" v-model="form.sfc" :placeholder="$t('common.message.enter', { field: $t('common.fields.productBarcode') })" clearable @keydown.tab.prevent="keyDownTab" @keydown.enter.prevent="keyDownTab" style="flex: 1" />
          </el-form-item>
        </el-col>
        <el-col :lg="4" :md="4" :sm="4">
          <el-form-item :label="$t('mes.auto.workOrderNo_c40c3a')" prop="shopOrder">
            <el-button class="dashed-blue-btn min-w-[120px]" size="small">
              {{ assembleInfo.shopOrder || '' }}
            </el-button>
          </el-form-item>
        </el-col>
        <el-col :lg="4" :md="4" :sm="4">
          <el-form-item :label="$t('common.label.productCodeLabel')" prop="item">
            <el-button class="dashed-blue-btn min-w-[120px]" size="small">
              {{ assembleInfo.item || '' }}
            </el-button>
          </el-form-item>
        </el-col>
        <el-col :lg="8" :md="8" :sm="8">
          <el-form-item :label="$t('common.label.productDescription')" prop="itemDesc">
            <el-button class="dashed-blue-btn min-w-[150px]" size="small">
              {{ assembleInfo.itemDesc || '' }}
            </el-button>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row v-if="sfcAlertMessage" :gutter="24" class="sfc-alert-row">
        <el-col :span="24">
          <el-alert show-icon :title="sfcAlertMessage" type="error" :closable="true" class="sfc-alert-full" @close="sfcAlertMessage = ''" />
        </el-col>
      </el-row>
    </el-form>
    <el-steps :active="form.stepActive" finish-status="success">
      <el-step v-for="item in form.steps" :key="item.stepId" :title="item.operation" :description="item.operationDesc" />
    </el-steps>

    <el-table v-loading="loading" :data="form.bomComponentVoList" row-key="id" border highlight-current-row :row-class-name="({ row }) => (row.validateMsg ? 'error-row' : '')">
      <template #empty>
        <el-empty :description="$t('common.label.noData')" />
      </template>
      <el-table-column prop="sequence" :label="$t('mes.common.sequence')" width="60" align="center" />
      <el-table-column prop="bomItem" :label="$t('wms.printDesigner.tabs.widgets')" width="140" align="center" />
      <el-table-column prop="bomItemDesc" :label="$t('common.fields.description')" min-width="200" align="center" />
      <el-table-column prop="assembleOperation" :label="$t('common.fields.operation')" width="100" align="center" />
      <!--      <el-table-column prop="itemNeedValid" label="料号校验" width="110" align="center">
              <template #default="{ row }">
                {{ row.itemNeedValid }}
              </template>
            </el-table-column>-->
      <!--      <el-table-column prop="itemSfcLength" label="条码位数" width="80" align="center" />-->
      <el-table-column prop="sfcItemRule" :label="$t('mes.auto.materialRegularExpression_c96f5b')" width="150" align="center" />
      <el-table-column prop="bomItemSfc" :label="$t('mes.auto.componentBarcode_15aa30')" min-width="300" align="center">
        <template #default="{ row, $index }">
          <div class="table-cell-wrapper">
            <el-form-item :prop="`bomItemSfc${$index}`" :class="['dynamic-error-item', { 'has-error': !!row.validateMsg }]">
              <el-input :ref="(el) => setInputRef(el, $index)" v-model="row[`bomItemSfc${$index}`]" :placeholder="`${$t('mes.auto.pleaseScan_c62b01')}${row.checkName || $t('mes.auto.componentBarcode_15aa30')}`" :disabled="!!row.bomItemSfc" autocomplete="off" @keydown.tab.prevent="keyDownTableTab(row, $index)" @keydown.enter.prevent="keyDownTableTab(row, $index)" />
              <div v-if="row.validateMsg" class="custom-error-msg">
                {{ row.validateMsg }}
              </div>
            </el-form-item>
          </div>
        </template>
      </el-table-column>
      <el-table-column :label="$t('common.fields.componentType')" align="center" prop="componentSnType">
        <template #default="scope">
          <dict-tag :options="mes_bom_component_type" :value="scope.row.componentSnType" />
        </template>
      </el-table-column>
      <!-- 操作列 -->
      <el-table-column v-if="showOperationColumn" :label="$t('common.label.operations')" width="120" align="center">
        <template #default="{ row }">
          <el-button v-if="row.componentSnType !== 2 && row.bomItemSfc" type="danger" size="small" @click="onReplace(row)"> {{ $t('mes.common.replace') }}</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="modalVisibleDisassemble" :title="$t('mes.auto.disassembly_1833c5')" width="80%" :close-on-click-modal="false" @close="handleModalCancel">
      <el-skeleton :spinning="disassemblyLoading">
        <div style="text-align: center"> {{ $t('mes.auto.componentBarcode_7dfaf3') }}{{ rowRecord.bomItemSfc || rowRecord.inventoryId }}{{ $t('mes.auto.material_277476') }}{{ rowRecord.bomItem || rowRecord.componentAndRevision }}
          <div>{{ rowRecord.bomItemDesc || rowRecord.componentDesc }}</div>
        </div>
      </el-skeleton>
      <template #footer>
        <el-button @click="handleModalCancel">{{ $t('common.action.cancel') }}</el-button>
        <el-button type="primary" @click="handlModalOK">{{ $t('common.action.confirm') }}</el-button>
      </template>
    </el-dialog>

    <ReplaceComponentV2Dialog ref="replaceComponentV2DialogRef" @replace-component-call-back="replaceComponentCallBack" />
  </el-card>
</template>

<script setup lang="ts">
import { translateMessage } from '@/utils/i18n';
import { requiredFieldMessage } from '@/utils/i18n';
import { computed, nextTick, onMounted, reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';
import * as services from '@/api/mes/workpanel';
import { AssembleForm, AssembleQuery } from '@/api/mes/workpanel/assemble/types';
import { HttpStatus } from '@/enums/RespEnum';
import ReplaceComponentV2Dialog from '@/views/mes/workpanel/assembleV2/components/replaceComponentV2Dialog.vue';
import { audioPlayer } from '@/utils/audioPlayer';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { mes_bom_component_type } = toRefs<any>(proxy?.useDict('mes_bom_component_type'));

const replaceComponentV2DialogRef = ref<InstanceType<typeof ReplaceComponentV2Dialog>>();
const props = defineProps<{
  podConfig: Record<string, any>;
}>();

const emit = defineEmits(['close']);

const initFormData: AssembleForm = {
  sfc: '',
  steps: [],
  stepActive: 0,
  stepName: '',
  bomComponentVo: {},
  bomComponentVoList: [],
  canAssembleComponents: false,
  assembleId: 0,
  newBomItemSfc: '',
  itemNeedValid: false,
  itemNeedCheck: false
};
const data = reactive<PageData<AssembleForm, AssembleQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    sfc: '',
    steps: [],
    stepActive: 0,
    stepName: '',
    bomComponentVo: {},
    bomComponentVoList: [],
    canAssembleComponents: false,
    assembleId: 0,
    newBomItemSfc: '',
    itemNeedValid: false,
    itemNeedCheck: false
  },
  rules: {
    sfc: [{ required: true, message: requiredFieldMessage('productBarcode') }]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 仅当至少一条组件记录可执行替换时显示操作列 */
const showOperationColumn = computed(() => (form.value.bomComponentVoList || []).some((row: any) => row.componentSnType !== 2 && !!row.bomItemSfc));

const loading = ref(false);
const sfcInputRef = ref<HTMLInputElement | null>(null);
const inputRefs = ref<HTMLInputElement[]>([]);
const rowRecord = ref<any>({});
const modalVisibleReplace = ref(false);
const modalVisibleDisassemble = ref(false);
const disassemblyLoading = ref(false);

const replaceInventoryIdRef = ref();
const assembleInfo = ref<{ [key: string]: any }>({});
const sfcAlertMessage = ref('');

const isApiSuccess = (res: any) => res?.code === HttpStatus.SUCCESS || res?.success === true;

const warnVoice = () => audioPlayer.playWarning();
const successVoice = () => audioPlayer.playSuccess();

/** 将接口业务错误显示在页面提示栏，避免使用全局 ElMessage。 */
const setApiAlert = (error: any, fallback: string) => {
  const raw = error?.response?.data?.msg || error?.response?.data?.message || error?.data?.msg || error?.data?.message || error?.msg || error?.message;
  sfcAlertMessage.value = raw && String(raw).trim() ? String(raw) : fallback;
  warnVoice();
};

const querySfcProcessList = async (): Promise<boolean> => {
  const res: any = await services
    .querySfcProcessList(
      {
        sfc: form.value.sfc
      },
      { headers: { isShowError: false } }
    )
    .catch((error: any) => {
      form.value.steps = [];
      setApiAlert(error, '查询产品工艺路线失败');
      return null;
    });
  if (!res || !isApiSuccess(res)) {
    if (res) {
      form.value.steps = [];
      setApiAlert(res, '查询产品工艺路线失败');
    }
    return false;
  }
  form.value.steps = res.data;
  let index = res.data.findIndex((item: any) => {
    return parseInt(item.qtyInQueue) === 1;
  });

  if (index === -1) {
    index = res.data.length;
  }

  form.value.stepActive = index;
  return true;
};

const querySfcBomComponentList = async (): Promise<boolean> => {
  const res: any = await services
    .querySfcShopOrderBomComponentList(
      {
        sfc: form.value?.sfc,
        operation: props.podConfig?.operation,
        resource: props?.podConfig.resource,
        activityId: ''
      },
      { headers: { isShowError: false } }
    )
    .catch((error: any) => {
      form.value.bomComponentVoList = [];
      setApiAlert(error, '查询工单BOM组件失败');
      return null;
    });
  if (!res || !isApiSuccess(res)) {
    if (res) {
      form.value.bomComponentVoList = [];
      setApiAlert(res, '查询工单BOM组件失败');
    }
    return false;
  }
  if (res.code == HttpStatus.SUCCESS) {
    if (res.data.length == 0) {
      sfcAlertMessage.value = `条码${form.value.sfc || ''}，待装配列表为空，请检查工序是否正确或联系IE检查关键件BOM。`;
      form.value.bomComponentVoList = [];
      warnVoice();
      return false;
    }
    form.value.bomComponentVoList = res.data?.map((item: any, index: any) => ({
      ...item,
      [`bomItemSfc${index}`]: item.fixedSfc || item.bomItemSfc,
      validateStatus: '',
      validateMsg: ''
    }));

    await nextTick(() => {
      if (sfcInputRef.value) {
        sfcInputRef.value.focus();
        sfcInputRef.value.select();
      }
      for (let i = 0; i < res.data.length; i++) {
        if (!res.data[i].bomItemSfc && res.data[i].requiredFlag !== 0 && inputRefs.value[i]) {
          inputRefs.value[i].focus();
          inputRefs.value[i].select();
          form.value.canAssembleComponents = true;
          break;
        }
      }
    });
  }
  return true;
};

const setSfcQueryError = (sfc: string, err?: { msg?: string; message?: string }) => {
  const raw = err?.msg || err?.message;
  sfcAlertMessage.value = raw && String(raw).trim() ? String(raw) : `条码${sfc}在MES中不存在`;
  warnVoice();
  nextTick(() => {
    sfcInputRef.value?.focus();
    sfcInputRef.value?.select();
  });
};

const querySfcQueueInfo = async (): Promise<boolean> => {
  assembleInfo.value = {};
  form.value.bomComponentVoList = [];
  form.value.steps = [];
  const sfc = form.value.sfc?.trim() || '';
  if (!sfc) {
    sfcAlertMessage.value = '请输入产品条码';
    warnVoice();
    return false;
  }
  const res: any = await services.querySfcQueueInfo({ sfc }, { headers: { isShowError: false } }).catch((err: any) => {
    setSfcQueryError(sfc, err);
    return null;
  });
  if (!res || !isApiSuccess(res)) {
    if (!sfcAlertMessage.value) {
      setSfcQueryError(sfc, res);
    }
    return false;
  }
  const queueInfo = res.data || {};
  if (!queueInfo.sfc) {
    setSfcQueryError(sfc, res);
    return false;
  }
  sfcAlertMessage.value = '';
  assembleInfo.value = queueInfo;
  form.value.sfc = assembleInfo.value.sfc;
  return true;
};

const querySfcInfo = async (options?: { playListSuccessSound?: boolean }) => {
  try {
    loading.value = true;
    const queueOk = await querySfcQueueInfo();
    if (!queueOk) {
      return;
    }
    const [processOk, bomOk] = await Promise.all([querySfcProcessList(), querySfcBomComponentList()]);
    if (processOk && bomOk && options?.playListSuccessSound && (form.value.bomComponentVoList?.length ?? 0) > 0) {
      successVoice();
    }
  } finally {
    loading.value = false;
  }
};

const saveSfcBomComponents = async () => {
  loading.value = true;
  const bomComponentList = form.value.bomComponentVoList?.map((item: any, index: any) => ({
    ...item,
    bomItemSfc: (form.value.bomComponentVoList || [])[index][`bomItemSfc${index}`]
  }));

  const res: any = await services
    .saveSfcBomComponent({
      sfc: form.value?.sfc,
      operation: props.podConfig?.operation,
      activityId: '',
      resource: props?.podConfig.resource,
      assembleComponentVoList: bomComponentList
    })
    .finally(() => (loading.value = false));
  if (res.data?.passResult) {
    successVoice();
    await nextTick(() => {
      querySfcInfo();
      if (sfcInputRef.value) {
        sfcInputRef.value.focus();
        sfcInputRef.value.select();
      }
    });
  } else if (!res.data?.passResult) {
    warnVoice();
    const tableData = form.value?.bomComponentVoList || [];
    for (const i in tableData) {
      if (tableData[i].id === res.data.id) {
        tableData[i].validateMsg = res.data.validateMsg;
        tableData[i].validateStatus = res.data.validateStatus;
        if (inputRefs.value[i]) {
          inputRefs.value[i].focus();
          inputRefs.value[i].select();
        }
      }
    }
  }
};

const onReplace = (record: any) => {
  rowRecord.value = record;
  rowRecord.value.sfc = form.value.sfc;
  replaceComponentV2DialogRef.value.openDialog({
    podConfig: props.podConfig,
    rowRecord: rowRecord.value
  });
};

const replaceComponentCallBack = (record: any) => {
  querySfcInfo();
};

const onDisassemble = (record: any) => {
  // publicRecord.components = record.components;
  // publicRecord.componentAndRevision = `${record.components}/${record.componentRevision}`;
  // publicRecord.componentDesc = record.componentDesc;
  // publicRecord.componentRevision = record.componentRevision;
  // publicRecord.inventoryId = record.bomItemSfc;
  // publicRecord.inventoryRef = record.inventoryRef;
  // publicRecord.sfcAssyRef = record.sfcAssyRef;
  // publicRecord.operation = record.operation;
  modalVisibleDisassemble.value = true;
};

const handlModalOK = async () => {
  disassemblyLoading.value = true;
  const params = {
    operation: props.podConfig?.podConfigVO?.defaultOperation,
    resource: props.podConfig?.podConfigVO?.defaultResource,
    sfc: form.value.sfc,
    sfcAssyRef: rowRecord.value.sfcAssyRef
  };
  const res: any = await services.disassemblyComponent(params);
  disassemblyLoading.value = false;
  if (!res.success) {
    ElMessage.warning(res.msg || res.message || translateMessage('mes.auto.disassemblyFailed_79919e'));
    warnVoice();
    return;
  }
  modalVisibleDisassemble.value = false;
  await querySfcBomComponentList();
};

const handleModalCancel = () => {
  modalVisibleDisassemble.value = false;
};

const handleReplaceModalCancel = () => {
  replaceInventoryIdRef?.value.reSetValue();
  modalVisibleReplace.value = false;
};

const keyDownTab = async () => {
  form.value.sfc = form.value.sfc.trim();
  sfcAlertMessage.value = '';
  await querySfcInfo({ playListSuccessSound: true });
};

const validateSfc = (value: any): { validateStatus: string; validateMsg: string } => {
  if (value) {
    value = value.replace(/\s/g, '');
    if (value.length > 0) {
      return {
        validateStatus: 'success',
        validateMsg: ''
      };
    }
  }
  return {
    validateStatus: 'error',
    validateMsg: '组件条码不能为空'
  };
};

const setInputRef = (el: any, index: any) => {
  inputRefs.value[index] = el;
};

const handleChange = async (record: any, index: number) => {
  const sfc = record[`bomItemSfc${index}`];
  let { validateMsg, validateStatus } = validateSfc(sfc);
  if (checkRepeat(sfc)) {
    validateMsg = `条码:${sfc}扫码内容重复`;
    validateStatus = 'error';
    return callbackValidate(validateMsg, validateStatus, record);
  }
  /*if (Number(record.itemSfcLength) > 0 && sfc.length !== record.itemSfcLength) {
    validateMsg = `条码:${sfc}长度:${sfc.length}与设置的长度:${record.itemSfcLength}不匹配`;
    validateStatus = 'error';
    return callbackValidate(validateMsg, validateStatus, record);
  }*/
  if (record.sfcItemRule) {
    const regex = new RegExp(record.sfcItemRule);
    if (!regex.test(sfc)) {
      validateMsg = `条码:${sfc} 与设置的物料规则:${record.sfcItemRule}不匹配`;
      validateStatus = 'error';
      return callbackValidate(validateMsg, validateStatus, record);
    }
  } else if (record.sfcItemGroupRule) {
    const regex = new RegExp(record.sfcItemGroupRule);
    if (!regex.test(sfc)) {
      validateMsg = `条码:${sfc} 与设置的物料组规则:${record.sfcItemGroupRule}不匹配`;
      validateStatus = 'error';
      return callbackValidate(validateMsg, validateStatus, record);
    }
  }
  return validateStatus;
};

const callbackValidate = (validateMsg: any, validateStatus: any, record: any) => {
  (form.value?.bomComponentVoList || []).forEach((val: any) => {
    if (val.id === record.id) {
      val.validateMsg = validateMsg;
      val.validateStatus = validateStatus;
    }
  });
  return validateStatus;
};

const checkRepeat = (content: any) => {
  const regex = /^(.+)\1+$/;
  return regex.test(content);
};

const keyDownTableTab = async (record: any, index: any) => {
  const validateResult = await handleChange(record, index);
  if (validateResult == 'error') {
    warnVoice();
    return;
  }

  loading.value = true;
  const bomComponentList = [
    {
      ...record,
      bomItemSfc: (form.value.bomComponentVoList || [])[index][`bomItemSfc${index}`]
    }
  ];
  const res: any = await services
    .validateSfcBomComponent({
      sfc: form.value?.sfc,
      operation: props.podConfig?.operation,
      activityId: '',
      resource: props.podConfig?.resource,
      assembleComponentVoList: bomComponentList
    })
    .finally(() => (loading.value = false));
  if (res.data.validateStatus == 'success') {
    record.validateStatus = '';
    record.validateMsg = '';
    await nextTick(() => {
      if (sfcInputRef.value) {
        sfcInputRef.value.focus();
        sfcInputRef.value.select();
      }
    });
  } else {
    warnVoice();
    const tableData = form.value?.bomComponentVoList || [];
    for (const i in tableData) {
      if (tableData[i].id === res.data.id) {
        tableData[i].validateMsg = res.data.validateMsg;
        tableData[i].validateStatus = res.data.validateStatus;
        if (inputRefs.value[i]) {
          inputRefs.value[i].focus();
          inputRefs.value[i].select();
        }
        return;
      }
    }
  }

  let existNotSfcComponent = false;
  let existErrorSfcComponent = false;
  await nextTick(() => {
    if (index < inputRefs.value.length - 1) {
      for (let i = index + 1; i < inputRefs.value.length; i++) {
        const nextRow = (form.value.bomComponentVoList || [])[i];
        const nextSfc = nextRow?.[`bomItemSfc${i}`] || nextRow?.bomItemSfc;
        if (!nextSfc && nextRow?.requiredFlag !== 0 && inputRefs.value[i]) {
          existNotSfcComponent = true;
          successVoice();
          inputRefs.value[i].focus();
          inputRefs.value[i].select();
          break;
        }
      }
    }
    for (const item of form.value?.bomComponentVoList || []) {
      if (item.validateMsg) {
        existErrorSfcComponent = true;
        break;
      }
    }
    if (form.value.sfc && !existNotSfcComponent && form.value.canAssembleComponents && !existErrorSfcComponent) {
      saveSfcBomComponents();
    }
  });
};

onMounted(async () => {});
defineExpose({});
</script>

<style scoped>
.sfc-alert-row {
  margin-top: 0px;
}

.sfc-alert-full {
  width: 100%;
}

.dashed-blue-btn {
  border: 1px dashed #3b82f6 !important;
  color: #3b82f6 !important;
  background-color: rgba(59, 130, 246, 0.05) !important;
}

.dashed-blue-btn:hover {
  border-color: #2563eb !important;
  color: #2563eb !important;
  background-color: rgba(59, 130, 246, 0.1) !important;
}

.dynamic-error-item {
  position: relative;
  transition: margin-bottom 0.2s;
}

.dynamic-error-item.has-error {
  margin-bottom: 8px;
}

.custom-error-msg {
  font-size: 13px;
  white-space: pre-wrap;
  word-break: break-all;
  word-wrap: break-word;
  overflow-wrap: anywhere;
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  padding: 6px 8px;
  line-height: 1.5;
  display: block;
  background: #fef0f0;
  border-left: 2px solid #f56c6c;
  border-radius: 4px;
  margin-top: 4px;
  color: #f56c6c;
  hyphens: none;
  text-align: left;
}

.table-cell-wrapper {
  width: 100%;
  position: relative;
  min-height: 40px;
}

.error-row {
  background-color: rgba(245, 108, 108, 0.05) !important;
}
</style>
