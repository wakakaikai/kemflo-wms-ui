<template>
  <div>
    <el-dialog v-model="visible" :title="$t('mes.orderRelease.preview')" width="480px" append-to-body>
      <el-form :model="queryParams" label-width="auto" class="text-center">
        <el-row :gutter="24">
          <el-col :lg="24" :md="24" :sm="24" :offset="1">
            <el-form-item :label="$t('mes.orderRelease.sample')" prop="sfc">
              <span class="sn-content">{{ queryParams.sfc }} </span>
            </el-form-item>
          </el-col>
          <el-col :lg="24" :md="24" :sm="24" :offset="1">
            <el-form-item :label="$t('mes.orderRelease.quantity')" prop="qty">
              <span class="sn-qty">{{ queryParams.qty ? Number(queryParams.qty) : '' }} </span>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="visible = false">{{ $t('common.action.cancel') }}</el-button>
        <el-button type="primary" @click="submitForm">{{ $t('mes.orderRelease.confirm') }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import useDialog from '@/hooks/useDialog';
import { releaseShopOrderSfc } from '@/api/mes/shopOrder';
import { translateMessage } from '@/utils/i18n';

const emit = defineEmits<{ sfcPreviewCallBack: [] }>();
const queryParams = ref<{ sfc?: string; qty?: number }>({});
const { visible, openDialog, closeDialog } = useDialog({ title: translateMessage('mes.orderRelease.preview') });

const initSfcPreviewDialog = async (shopOrder: string, releaseQty: number) => {
  queryParams.value = {};
  const res: any = await releaseShopOrderSfc({ shopOrder, releaseQty, sample: true });
  const first = res.data?.sfcVoList?.[0];
  if (!first?.sfc) return;
  queryParams.value = first;
  openDialog();
};

const submitForm = () => {
  if (!queryParams.value.sfc) return;
  closeDialog();
  emit('sfcPreviewCallBack');
};

defineExpose({
  openDialog,
  closeDialog,
  initSfcPreviewDialog
});
</script>

<style scoped>
.sn-qty {
  color: #1e62ea;
  font-size: 20px;
}
.sn-content {
  color: #f00;
  font-size: 20px;
  direction: ltr;
  text-align: left;
  white-space: pre-wrap;
  word-wrap: break-word;
  margin: 0;
  font-family: inherit;
  line-height: 1.5;
}
</style>
