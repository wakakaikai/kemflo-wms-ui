<template>
  <div class="app-container pallet-panel" v-loading="loading" :element-loading-text="$t('mes.auto.loadingPleaseWait_bf5abd')">
    <el-card shadow="never" class="panel-card">
      <template #header>
        <div class="panel-heading">
          <div class="heading-main">
            <span class="heading-icon"><el-icon><DocumentAdd /></el-icon></span>
            <div>
              <h3 class="heading-title">{{ $t('mes.auto.palletOuterBoxBarcode_0d5745') }}</h3>
              <p class="heading-desc">{{ $t('mes.auto.selectTheProductAnd_a89846') }}</p>
            </div>
          </div>
          <div v-if="resultMessage" class="status-alert">
            <el-alert show-icon :closable="false" :title="resultMessage" :type="resultStatus ? 'success' : 'error'">
              <template #icon>
                <Bell />
              </template>
            </el-alert>
          </div>
        </div>
      </template>
      <div class="section-label">{{ $t('mes.auto.issueParameters_57ad83') }}</div>
      <el-form ref="formRef" :model="searchForm" :rules="rules" label-position="top" class="work-form">
        <el-row :gutter="18">
          <el-col :xs="24" :sm="24" :md="10">
            <div class="form-field">
              <el-form-item :label="$t('mes.pallet.selectProduct')" prop="item">
                <ItemPalletPickField v-model="searchForm.item" @pick="handleItemPick" />
              </el-form-item>
            </div>
          </el-col>
          <el-col :xs="24" :sm="12" :md="7">
            <div class="form-field">
              <el-form-item :label="$t('common.label.barcodeType')" prop="palletLevel">
                <el-radio-group v-model="searchForm.palletLevel">
                  <el-radio-button value="1">{{ $t('mes.auto.palletBarcode_670722') }}</el-radio-button>
                  <el-radio-button value="2">{{ $t('mes.auto.outerBoxBarcode_3863e2') }}</el-radio-button>
                </el-radio-group>
              </el-form-item>
            </div>
          </el-col>
          <el-col :xs="24" :sm="12" :md="7">
            <div class="form-field">
              <el-form-item :label="$t('common.fields.pendingReleaseQuantity')" prop="qty">
                <el-input-number v-model="searchForm.qty" :min="1" :precision="0" class="w-full" controls-position="right" />
              </el-form-item>
            </div>
          </el-col>
          <el-col :span="24">
            <div class="action-bar release-action">
              <span class="action-tip">{{ $t('mes.auto.theBarcodeExcelFile_85b4d3') }}</span>
              <el-button type="primary" class="primary-action" @click="releasePallet">{{ $t('mes.pallet.releaseAndExportBarcodes') }}</el-button>
            </div>
          </el-col>
        </el-row>
      </el-form>
    </el-card>
  </div>
</template>

<script setup name="WorkPanelPalletRelease" lang="ts">
import { translateMessage } from '@/utils/i18n';
import { validationMessage } from '@/utils/i18n';
import { reactive, ref } from 'vue';
import type { FormInstance, FormRules } from 'element-plus';
import { Bell, DocumentAdd } from '@element-plus/icons-vue';
import { HttpStatus } from '@/enums/RespEnum';
import { exportWorkPanelPalletExcel, generateWorkPanelPallet } from '@/api/mes/workpanel/pallet';
import type { WorkPanelItemPalletVO } from '@/api/mes/workpanel/pallet/types';
import ItemPalletPickField from '@/views/mes/workpanel/pallet/components/ItemPalletPickField.vue';

const isApiSuccess = (res: any) => res?.code === HttpStatus.SUCCESS || res?.success === true;

interface ReleaseForm {
  item?: string;
  palletLevel?: string;
  qty?: number;
  palletNum?: number;
}

const searchForm = reactive<ReleaseForm>({
  palletLevel: '1'
});

const loading = ref(false);
const formRef = ref<FormInstance>();
const resultMessage = ref('');
const resultStatus = ref(false);

const setResult = (message: string, success = false) => {
  resultMessage.value = message;
  resultStatus.value = success;
};

const getErrorMessage = (error: any, fallback: string) => error?.msg || error?.response?.data?.msg || fallback;

const rules: FormRules = {
  item: [{ required: true, message: validationMessage('common.validation.selectProduct'), trigger: 'change' }],
  palletLevel: [{ required: true, message: validationMessage('common.validation.selectBarcodeType'), trigger: 'change' }],
  qty: [{ required: true, message: validationMessage('common.validation.enterReleaseQuantity'), trigger: 'blur' }]
};

const handleItemPick = (row: WorkPanelItemPalletVO) => {
  if (row.palletNum != null) {
    searchForm.palletNum = Number(row.palletNum);
  }
  formRef.value?.validateField('item').catch(() => undefined);
};

const releasePallet = async () => {
  const valid = await formRef.value?.validate().catch(() => false);
  if (!valid) {
    return;
  }
  resultMessage.value = '';
  loading.value = true;
  try {
    const res: any = await generateWorkPanelPallet({
      qty: searchForm.qty,
      item: searchForm.item,
      palletLevel: parseInt(searchForm.palletLevel || '1', 10)
    });
    if (!isApiSuccess(res)) {
      setResult(res?.msg || '操作失败！', false);
      return;
    }
    const exportPayload = {
      batchId: res.data?.batchId,
      item: searchForm.item,
      exportColumn: [
        { field: 'rowId', title: translateMessage('common.fields.sequenceNumber') },
        { field: 'palletNo', title: translateMessage('mes.auto.palletNumberBoxNumber_07bb4f') },
        { field: 'item', title: translateMessage('common.entity.material') },
        { field: 'itemDesc', title: translateMessage('common.fields.materialDescription') },
        { field: 'qty', title: translateMessage('common.fields.quantity') }
      ]
    };
    const exRes = await exportWorkPanelPalletExcel(exportPayload);
    const blob = exRes as unknown as Blob;
    const elink = document.createElement('a');
    elink.download = '栈板/外箱条码';
    elink.style.display = 'none';
    elink.href = window.URL.createObjectURL(blob);
    document.body.appendChild(elink);
    elink.click();
    window.URL.revokeObjectURL(elink.href);
    document.body.removeChild(elink);
    setResult('操作成功！', true);
  } catch (error: any) {
    setResult(getErrorMessage(error, '条码下达或导出失败'), false);
  } finally {
    loading.value = false;
  }
};

</script>

<style scoped lang="scss">
@use './pallet-workpanel' as workpanel;

@include workpanel.theme;

.release-action {
  margin-top: 20px;
  padding-top: 18px;
  border-top: 1px dashed #dfe7f2;
}

.action-tip {
  margin-right: auto;
  color: #97a3b4;
  font-size: 13px;
}
</style>
