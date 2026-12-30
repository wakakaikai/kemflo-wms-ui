<template>
  <div class="app-container pallet-panel">
    <el-card shadow="never" class="panel-card">
      <template #header>
        <div class="panel-heading">
          <div class="heading-main">
            <span class="heading-icon"
              ><el-icon><Setting /></el-icon
            ></span>
            <div>
              <h3 class="heading-title">{{ $t('mes.auto.xiaomiPalletSnBinding_5d382e') }}</h3>
              <p class="heading-desc">{{ $t('mes.auto.selectTheProductConfirm_19407a') }}</p>
            </div>
          </div>
        </div>
      </template>
      <el-form :model="searchForm" label-position="top" class="work-form">
        <el-row :gutter="18" align="bottom">
          <el-col :xs="24" :sm="24" :md="12">
            <div class="form-field">
              <el-form-item :label="$t('mes.pallet.selectProduct')">
                <ItemPalletPickField v-model="searchForm.item" @pick="handleItemPick" />
              </el-form-item>
            </div>
          </el-col>
          <el-col :xs="24" :sm="16" :md="8">
            <div class="form-field">
              <el-form-item :label="$t('mes.auto.quantityPerPallet_76436a')">
                <div class="flex items-center gap-2 w-full">
                  <span v-if="!editPalletNumDisabled" class="pallet-num-text">{{ searchForm.palletNum }}</span>
                  <el-input-number v-else v-model="searchForm.palletNum" :min="0" controls-position="right" />
                  <el-button type="primary" plain class="ml-auto" @click="updatePalletNum">{{ editPalletNumDisabled ? $t('common.fields.finish') : $t('common.action.edit') }}</el-button>
                </div>
              </el-form-item>
            </div>
          </el-col>
          <el-col :xs="24" :sm="8" :md="4">
            <div class="form-field">
              <el-form-item :label="$t('mes.auto.snScanned_768ce5')">
                <div class="flex items-center w-full pallet-metric-line">
                  <span class="pallet-num-text">{{ dataSource.length }}</span>
                </div>
              </el-form-item>
            </div>
          </el-col>
        </el-row>
      </el-form>
      <div class="compact-section-header">
        <div class="compact-section-title">
          <el-icon>
            <Aim />
          </el-icon>
          <span>{{ $t('mes.auto.scanProductSn_a0bdb9') }}</span>
        </div>
        <span class="compact-section-desc">{{ $t('mes.auto.afterReachingTheQuantity_440c95') }}</span>
      </div>
      <el-row :gutter="18" align="middle">
        <el-col :xs="24" :sm="24" :md="15">
          <div class="scan-field">
            <el-form label-width="58px" class="work-form" @submit.prevent>
              <el-form-item label="SN">
                <el-input ref="snInputRef" v-model="scanSn" :placeholder="$t('mes.pallet.scanSn')" clearable @keydown.tab.prevent="handleSnScan" @keydown.enter.prevent="handleSnScan" />
              </el-form-item>
            </el-form>
          </div>
        </el-col>
        <el-col :xs="24" :sm="24" :md="9">
          <div class="action-bar">
            <el-button v-if="dataSource.length > 0 && dataSource.length === searchForm.palletNum" type="primary" class="primary-action" :loading="binding" @click="bindPalletSn"> {{ $t('common.label.bindPallet') }}</el-button>
          </div>
        </el-col>
        <el-col v-if="resultMessage" :span="24">
          <div class="status-alert sn-status-alert">
            <el-alert show-icon closable :title="resultMessage" :type="resultStatus ? 'success' : 'error'" @close="clearScanResult">
              <template #icon>
                <Bell />
              </template>
            </el-alert>
          </div>
        </el-col>
        <el-col :span="24">
          <div class="table-shell">
            <el-table :data="pagedDataSource" stripe row-key="sfc">
              <el-table-column prop="sequence" :label="$t('common.fields.sequenceNumber')" width="80" align="center" sortable />
              <el-table-column prop="sfc" label="SN" min-width="200" align="center" show-overflow-tooltip />
              <el-table-column prop="snProductTime" :label="$t('common.label.productionTime')" min-width="180" align="center" />
              <el-table-column :label="$t('common.label.operations')" width="100" align="center" fixed="right">
                <template #default="{ row, $index }">
                  <el-button v-if="row.sfc" type="danger" link size="small" @click="delTableRecord(row, $index)">{{ $t('common.action.delete') }}</el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
          <el-pagination v-if="dataSource.length > pageSize" class="pagination-bar justify-end" layout="total, sizes, prev, pager, next" :total="dataSource.length" v-model:current-page="currentPage" v-model:page-size="pageSize" :page-sizes="[5, 10, 30, 50, 100]" />
        </el-col>
      </el-row>
    </el-card>

    <!-- 离屏挂载打印组件，绑定成功后直接网页打印，不走路由 -->
    <div class="mi-print-host" aria-hidden="true">
      <MiPalletSnPrintPanel ref="printPanelRef" />
    </div>
  </div>
</template>

<script setup name="miPalletSnBind" lang="ts">
import { computed, nextTick, onMounted, reactive, ref } from 'vue';
import { Aim, Bell, Setting } from '@element-plus/icons-vue';
import { HttpStatus } from '@/enums/RespEnum';
import { audioPlayer } from '@/utils/audioPlayer';
import { bindWorkPanelBoxSn, checkWorkPanelSn } from '@/api/mes/workpanel/pallet';
import type { WorkPanelItemPalletVO, WorkPanelPalletSnRow } from '@/api/mes/workpanel/pallet/types';
import ItemPalletPickField from '@/views/mes/workpanel/pallet/components/ItemPalletPickField.vue';
import MiPalletSnPrintPanel from '@/views/wms/print/components/miPalletSnPrint.vue';

const isApiSuccess = (res: any) => res?.code === HttpStatus.SUCCESS || res?.success === true;

const resultMessage = ref('');
const resultStatus = ref(false);

const setResult = (message: string, success = false) => {
  resultMessage.value = message;
  resultStatus.value = success;
};

const clearScanResult = () => {
  resultMessage.value = '';
};

const getErrorMessage = (error: any, fallback: string) => error?.msg || error?.response?.data?.msg || fallback;

interface SearchForm {
  item?: string;
  palletNum: number;
}

const searchForm = reactive<SearchForm>({
  palletNum: 24
});

const result = reactive({
  shopOrderBo: '',
  palletNo: ''
});

const dataSource = ref<WorkPanelPalletSnRow[]>([]);
const editPalletNumDisabled = ref(false);
const scanSn = ref('');
const snInputRef = ref();
const printPanelRef = ref<InstanceType<typeof MiPalletSnPrintPanel>>();
const currentPage = ref(1);
const pageSize = ref(5);
const binding = ref(false);

const pagedDataSource = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  return dataSource.value.slice(start, start + pageSize.value);
});

const handleItemPick = (row: WorkPanelItemPalletVO) => {
  if (row.palletNum != null) {
    searchForm.palletNum = Number(row.palletNum);
  }
};

const updatePalletNum = () => {
  editPalletNumDisabled.value = !editPalletNumDisabled.value;
};

const focusSnInput = async () => {
  await nextTick();
  snInputRef.value?.focus?.();
  snInputRef.value?.select?.();
};

/** 满托绑定成功后直接网页打印小米栈板标签 */
const printMiPalletLabel = async (boundPalletNo: string) => {
  const ok = await printPanelRef.value?.printByPalletNo?.(boundPalletNo);
  if (!ok) {
    setResult(`栈板${boundPalletNo}绑定成功，但标签打印失败，请到打印页重打`, true);
  }
};

const bindPalletSn = async () => {
  if (binding.value) return;
  const req = {
    shopOrderBo: result.shopOrderBo,
    useType: 2,
    item: searchForm.item,
    palletSnList: dataSource.value
  };
  binding.value = true;
  try {
    const res: any = await bindWorkPanelBoxSn(req);
    if (!isApiSuccess(res)) {
      throw res;
    }
    audioPlayer.playSuccess();
    result.palletNo = res.data?.palletNo || '';
    dataSource.value = [];
    scanSn.value = '';
    setResult(`栈板${result.palletNo}绑定成功`, true);
    if (result.palletNo) {
      await printMiPalletLabel(result.palletNo);
    }
    await focusSnInput();
  } catch (error: any) {
    audioPlayer.playWarning();
    setResult(getErrorMessage(error, '绑定失败'), false);
  } finally {
    binding.value = false;
  }
};

const handleSnScan = async () => {
  await checkSnStatus();
};

const checkSnStatus = async () => {
  resultMessage.value = '';
  if (!searchForm.item) {
    setResult('请选择产品', false);
    audioPlayer.playWarning();
    return;
  }
  const sfc = scanSn.value?.trim();
  if (!sfc) {
    setResult('未检测到输入', false);
    audioPlayer.playWarning();
    return;
  }
  const existIdx = dataSource.value.findIndex((item) => item.sfc === sfc);
  if (existIdx !== -1) {
    await focusSnInput();
    audioPlayer.playWarning();
    setResult(`条码${sfc}重复`, false);
    return;
  }
  try {
    const res: any = await checkWorkPanelSn({
      sfc,
      item: searchForm.item,
      useType: 1,
      palletSnList: dataSource.value
    });
    if (!isApiSuccess(res)) {
      throw res;
    }
    audioPlayer.playSuccess();
    const obj: WorkPanelPalletSnRow = {
      sfc,
      sequence: dataSource.value.length + 1,
      snProductTime: res.data?.actualCompDate
    };
    result.shopOrderBo = res.data?.shopOrderBo || '';
    dataSource.value.push(obj);
    scanSn.value = '';
    await focusSnInput();
    if (obj.sequence === searchForm.palletNum) {
      await bindPalletSn();
    }
  } catch (error: any) {
    await focusSnInput();
    audioPlayer.playWarning();
    setResult(getErrorMessage(error, '条码状态校验异常'), false);
  }
};

const delTableRecord = (_record: WorkPanelPalletSnRow, index: number) => {
  const globalIndex = (currentPage.value - 1) * pageSize.value + index;
  const actualIndex = dataSource.value.length - 1 - globalIndex;
  dataSource.value.splice(actualIndex, 1);
  dataSource.value.forEach((row, i) => {
    row.sequence = i + 1;
  });
};

onMounted(() => {
  editPalletNumDisabled.value = false;
  focusSnInput();
});
</script>

<style scoped lang="scss">
@use './pallet-workpanel' as workpanel;

@include workpanel.theme;

.pallet-num-text {
  color: #2274d7;
  font-size: 24px;
  font-weight: 700;
  line-height: 34px;
}

.mi-print-host {
  position: fixed;
  left: -100vw;
  top: 0;
  width: 210mm;
  opacity: 0;
  pointer-events: none;
  z-index: -1;
}
</style>
