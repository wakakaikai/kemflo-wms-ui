<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item :label="$t('common.fields.palletNumber')" prop="palletCode">
              <el-input v-model="queryParams.palletCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.palletNumber') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('wms.common.palletDescription')" prop="description">
              <el-input v-model="queryParams.description" :placeholder="$t('common.message.enter', { field: $t('wms.common.palletDescription') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.label.status')" prop="status">
              <el-select v-model="queryParams.status" :placeholder="$t('common.message.choose', { field: $t('common.fields.status') })" clearable filterable>
                <el-option v-for="dict in wms_pallet_status" :key="dict.value" :label="dict.label" :value="dict.value" />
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
            <el-button v-hasPermi="['wms:pallet:add']" type="primary" plain icon="Plus" @click="handleAdd">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['wms:pallet:edit']" type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['wms:pallet:remove']" type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-button v-hasPermi="['wms:pallet:edit']" color="#ff4d4f" plain @click="handleEmpty()" class="empty-btn">
            <template #icon>
              <svg-icon icon-class="empty" class="icon-empty" />
            </template>
            {{ $t('common.fields.clear') }}
          </el-button>
          <el-col :span="1.5">
            <el-button v-hasPermi="['wms:pallet:export']" type="warning" plain icon="Download" @click="handleExport">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['wms:pallet:release']" type="warning" plain icon="Download" @click="handleReleaseExport" color="#1890ff" class="release-btn"> {{ $t('wms.pallet.release') }} </el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="palletList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column type="expand">
          <template #default="scope">
            <el-table v-loading="loading" :data="scope.row.palletInventoryDetailVoList" style="width: calc(100% - 110px); float: right; margin: 10px 0" :empty-text="$t('common.label.noData')">
              <el-table-column :label="$t('common.fields.sequenceNumber')" align="center" width="60">
                <template #default="{ $index }">
                  {{ $index + 1 }}
                </template>
              </el-table-column>
              <el-table-column :label="$t('common.fields.packingNumber')" align="center" prop="packingCode" />
              <el-table-column :label="$t('common.fields.workOrderNumber')" align="center" prop="workOrderNo" />
              <el-table-column :label="$t('common.fields.itemNumber')" align="center" prop="item" />
              <el-table-column :label="$t('common.fields.description')" align="center" prop="itemDesc" />
              <el-table-column :label="$t('common.fields.quantity')" align="center" prop="packingQty" />
              <el-table-column :label="$t('common.label.status')" align="center" prop="status">
                <template #default="scope">
                  <dict-tag :options="wms_pallet_inventory_status" :value="scope.row.status" />
                </template>
              </el-table-column>
              <el-table-column :label="$t('common.fields.materialDocumentNumber')" align="center" prop="materialOrderNo" />
              <el-table-column :label="$t('common.fields.materialDocumentItem')" align="center" prop="materialItem" />
            </el-table>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.palletNumber')" align="left" prop="palletCode" />
        <el-table-column :label="$t('wms.common.palletDescription')" align="left" prop="description" />
        <el-table-column :label="$t('common.label.status')" align="left" prop="status">
          <template #default="scope">
            <dict-tag :options="wms_pallet_status" :value="scope.row.status" />
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.label.itemCount')" align="left" prop="countPackingDetail">
          <template #default="scope">
            <span>{{ (scope.row.palletInventoryDetailVoList || []).length }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.warehouseCode')" align="left" prop="warehouseCode" />
        <el-table-column :label="$t('wms.auto.warehouseDescription_3d079c')" align="left" prop="warehouseDesc" />
        <el-table-column :label="$t('common.label.remark')" align="center" prop="remark" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button v-hasPermi="['wms:pallet:edit']" link type="primary" icon="Edit" @click="handleUpdate(scope.row)"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button v-hasPermi="['wms:pallet:remove']" link type="primary" icon="Delete" @click="handleDelete(scope.row)"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>
    <!-- 添加或修改栈板信息对话框 -->
    <el-dialog v-model="dialog.visible" :title="translateDialogTitle(dialog.title)" width="500px" append-to-body>
      <el-form ref="palletFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item :label="$t('common.fields.palletNumber')" prop="palletCode">
          <el-input ref="palletCodeInputRef" v-model="form.palletCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.palletNumber') })" @keydown.tab.prevent="keyDownTab" @keydown.enter.prevent="keyDownTab" />
        </el-form-item>
        <el-form-item :label="$t('wms.common.palletDescription')" prop="description">
          <el-input v-model="form.description" :placeholder="$t('common.message.enter', { field: $t('wms.common.palletDescription') })" />
        </el-form-item>
        <el-form-item :label="$t('common.fields.destinationWarehouse')" prop="warehouseCode">
          <el-select v-model="form.warehouseCode" :placeholder="$t('common.message.choose', { field: $t('common.fields.destinationWarehouse') })" clearable filterable>
            <el-option v-for="warehouse in warehouseLocationList" :key="warehouse.warehouseCode" :label="`${warehouse.warehouseCode}-${warehouse.warehouseName}`" :value="warehouse.warehouseCode" />
          </el-select>
        </el-form-item>
        <!--        <el-form-item label="状态" prop="status">
          <el-select v-model="form.status" placeholder="请选择状态">
            <el-option v-for="dict in wms_pallet_status" :key="dict.value" :label="dict.label" :value="parseInt(dict.value)"></el-option>
          </el-select>
        </el-form-item>-->
        <el-form-item :label="$t('common.label.remark')" prop="remark">
          <el-input v-model="form.remark" type="textarea" :placeholder="$t('common.message.enter', { field: $t('common.fields.remark') })" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancel">{{ $t('common.action.cancel') }}</el-button>
          <el-button :loading="buttonLoading" type="primary" @click="submitForm">{{ $t('common.action.confirm') }}</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 添加下达栈板信息对话框 -->
    <el-dialog v-model="releaseDialog.visible" :title="releaseDialog.title" width="500px" append-to-body>
      <el-form ref="palletFormRef" :model="queryParams" :rules="rules" label-width="auto">
        <el-form-item :label="$t('common.fields.releaseQuantity')" prop="releaseQty">
          <el-input-number v-model="queryParams.releaseQty" :placeholder="$t('common.message.enter', { field: $t('common.fields.releaseQuantity') })" style="width: 50%" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancelRelease">{{ $t('common.action.cancel') }}</el-button>
          <el-button :loading="buttonLoading" type="primary" @click="releasePallet">{{ $t('common.action.confirm') }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Pallet" lang="ts">
import { getExportTimestamp } from '@/utils';
import { requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { addPallet, delPallet, emptyPallet, getPallet, pagePalletInventory, updatePallet } from '@/api/wms/pallet';

import { PalletForm, PalletQuery, PalletVO } from '@/api/wms/pallet/types';
import { nextTick, ref } from 'vue';
import { WarehouseVO } from '@/api/wms/warehouse/types';
import { listWarehouse } from '@/api/wms/warehouse';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { wms_pallet_status } = toRefs<any>(proxy?.useDict('wms_pallet_status'));
const { wms_pallet_inventory_status } = toRefs<any>(proxy?.useDict('wms_pallet_inventory_status'));
const palletCodeInputRef = ref<HTMLInputElement | null>(null);
const palletList = ref<PalletVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const palletCodeList = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const palletFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});
const releaseDialog = reactive<DialogOption>({
  visible: false,
  title: ''
});
const initFormData: PalletForm = {
  id: undefined,
  palletCode: undefined,
  description: undefined,
  status: 0,
  warehouseCode: undefined,
  remark: undefined
};
const data = reactive<PageData<PalletForm, PalletQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    palletCode: undefined,
    description: undefined,
    status: undefined,
    warehouseCode: undefined,
    params: {}
  },
  rules: {
    id: [{ required: true, message: requiredFieldMessage('uniqueId'), trigger: 'blur' }],
    palletCode: [{ required: true, message: requiredFieldMessage('palletNumber'), trigger: 'blur' }],
    releaseQty: [{ required: true, message: requiredFieldMessage('releaseQuantity'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);
const warehouseLocationList = ref<WarehouseVO[]>([]);
/** 查询仓位信息列表 */
const getWarehouseList = async () => {
  const res = await listWarehouse({});
  warehouseLocationList.value = res.data;
};

/** 查询栈板信息列表 */
const getList = async () => {
  loading.value = true;
  const res = await pagePalletInventory(queryParams.value);
  palletList.value = res.rows;
  total.value = res.total;
  loading.value = false;
};

/** 取消按钮 */
const cancel = () => {
  reset();
  dialog.visible = false;
  getList();
};

/** 表单重置 */
const reset = () => {
  form.value = { ...initFormData };
  palletFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: PalletVO[]) => {
  [ids.value, palletCodeList.value] = selection.reduce(
    (acc, { id, palletCode }) => {
      acc[0].push(id);
      acc[1].push(palletCode);
      return acc;
    },
    [[], []]
  );

  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加栈板信息';
  getWarehouseList();
};

/** 修改按钮操作 */
const handleUpdate = async (row?: PalletVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getPallet(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改栈板信息';
  getWarehouseList();
};

const keyDownTab = async () => {
  palletFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updatePallet(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addPallet(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.addSuccess'));
      await nextTick(() => {
        if (palletCodeInputRef.value) {
          palletCodeInputRef.value.focus();
          palletCodeInputRef.value.select();
        }
      });
    }
  });
};

/** 提交按钮 */
const submitForm = () => {
  palletFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updatePallet(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addPallet(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: PalletVO) => {
  const _ids = row?.id || ids.value;
  const palletCodes = row?.palletCode || palletCodeList.value;
  await proxy?.$modal.confirm(translateMessage('common.message.confirmDeletePallet', { ids: palletCodes })).finally(() => (loading.value = false));
  await delPallet(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

/** 清空按钮操作 */
const handleEmpty = async (row?: PalletVO) => {
  const _ids = row?.id || ids.value;
  const palletCodes = row?.palletCode || palletCodeList.value;
  await proxy?.$modal.confirm(translateMessage('common.message.confirmClearPallet', { ids: palletCodes })).finally(() => (loading.value = false));
  await emptyPallet(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.cleared'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'wms/pallet/export',
    {
      ...queryParams.value
    },
    `pallet_${getExportTimestamp()}.xlsx`
  );
};
/** 确认下达按钮操作 */
const releasePallet = async (row?: PalletVO) => {
  palletFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      proxy
        ?.download(
          'wms/pallet/release',
          {
            ...queryParams.value
          },
          `pallet_${getExportTimestamp()}.xlsx`
        )
        .then((res) => {
          reset();
          proxy?.$modal.msgSuccess(translateMessage('wms.pallet.released'));
          releaseDialog.visible = false;
          getList();
        });
    }
  });
};
/** 下取消达按钮操作 */
const cancelRelease = () => {
  reset();
  releaseDialog.visible = false;
};

/** 下达按钮操作 */
const handleReleaseExport = () => {
  reset();
  releaseDialog.visible = true;
  releaseDialog.title = '下达栈板';
};

onMounted(() => {
  getList();
});
</script>

<style scoped>
.icon-path {
  fill: currentColor;
}
.release-btn {
  color: #1890ff !important;
  border-color: rgba(24, 144, 255, 0.3) !important;
}

.release-btn:not(.is-disabled):hover {
  background-color: #1890ff !important;
  color: white !important;
}

.empty-btn {
  color: #ff4d4f !important;
  border-color: rgba(255, 77, 79, 0.3) !important;
}

.empty-btn:not(.is-disabled):hover {
  background-color: #ff4d4f !important;
  color: white !important;
}

/* 悬停、激活、聚焦状态 - 白色 */
.empty-btn:not(.is-disabled):hover,
.empty-btn:not(.is-disabled):active,
.empty-btn:not(.is-disabled):focus {
  color: white !important;
  fill: white !important;
}
</style>
