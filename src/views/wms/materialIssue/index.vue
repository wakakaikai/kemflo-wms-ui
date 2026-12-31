<template>
  <div class="p-2">
    <el-tabs v-model="statusTab" class="mb-2" @tab-change="onStatusTabChange">
      <el-tab-pane :label="$t('common.fields.all')" name="" />
      <el-tab-pane :label="$t('wms.materialIssue.awaitingIssue')" name="PENDING" />
      <el-tab-pane :label="$t('wms.materialIssue.issuingMaterials')" name="ISSUING" />
      <el-tab-pane :label="$t('common.message.completed')" name="COMPLETED" />
      <el-tab-pane :label="$t('common.message.cancelled')" name="CANCELLED" />
    </el-tabs>

    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item :label="$t('wms.common.issueDocumentNo')" prop="issueNo">
              <el-input v-model="queryParams.issueNo" :placeholder="$t('wms.common.issueDocumentNo')" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.workOrderNumber')" prop="workOrderNo">
              <el-input v-model="queryParams.workOrderNo" :placeholder="$t('common.fields.workOrderNumber')" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('wms.auto.materialIssueStatus_545e50')" prop="issueStatus">
              <el-select v-model="queryParams.issueStatus" :placeholder="$t('common.fields.all')" clearable style="width: 140px">
                <el-option :label="$t('wms.materialIssue.awaitingIssue')" value="PENDING" />
                <el-option :label="$t('wms.materialIssue.issuingMaterials')" value="ISSUING" />
                <el-option :label="$t('common.message.completed')" value="COMPLETED" />
                <el-option :label="$t('common.message.cancelled')" value="CANCELLED" />
              </el-select>
            </el-form-item>
            <el-form-item :label="$t('wms.auto.materialIssueType_03879c')" prop="issueType">
              <el-select v-model="queryParams.issueType" :placeholder="$t('common.fields.all')" clearable style="width: 120px">
                <el-option :label="$t('common.label.normal')" value="NORMAL" />
                <el-option :label="$t('wms.common.urgent')" value="EMERGENCY" />
              </el-select>
            </el-form-item>
            <el-form-item :label="$t('wms.common.materialRecipient')" prop="receiverName">
              <el-input v-model="queryParams.receiverName" :placeholder="$t('wms.auto.nameOfTheMaterial_308410')" clearable @keyup.enter="handleQuery" />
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
            <el-button type="primary" plain icon="Plus" @click="openEmergencyDialog" v-hasPermi="['wms:materialIssue:emergency']">{{ $t('wms.materialIssue.createUrgentOrder') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['wms:materialIssue:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" />
        </el-row>
      </template>

      <el-table v-loading="loading" :data="materialIssueList">
        <el-table-column :label="$t('wms.common.issueDocumentNo')" align="center" prop="issueNo" min-width="140">
          <template #default="{ row }">
            <el-link type="primary" @click="openIssueProcess(row.id)">{{ row.issueNo }}</el-link>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.workOrderNumber')" align="center" prop="workOrderNo" min-width="120" show-overflow-tooltip />
        <el-table-column :label="$t('common.label.status')" align="center" prop="issueStatus" width="100">
          <template #default="{ row }">
            <el-tag :type="statusTag(row.issueStatus)" size="small">{{ statusLabel(row.issueStatus) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.type')" align="center" prop="issueType" width="90">
          <template #default="{ row }">
            <el-tag :type="row.issueType === 'EMERGENCY' ? 'danger' : 'info'" size="small">
              {{ row.issueType === 'EMERGENCY' ? $t('wms.common.urgent') : $t('common.label.normal') }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column :label="$t('wms.auto.numberOfItemsQuantity_7f0c94')" align="center" width="120">
          <template #default="{ row }">{{ row.totalItems }} / {{ row.totalQuantity }}</template>
        </el-table-column>
        <el-table-column :label="$t('wms.common.materialRecipient')" align="center" prop="receiverName" width="100" />
        <el-table-column :label="$t('wms.auto.materialCollectionDepartment_a1be75')" align="center" prop="receiverDept" width="120" show-overflow-tooltip />
        <el-table-column :label="$t('wms.common.materialIssueTime')" align="center" prop="issueTime" width="160">
          <template #default="scope">
            <span>{{ parseTime(scope.row.issueTime, '{y}-{m}-{d} {h}:{i}') }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('wms.common.confirmationTime')" align="center" prop="confirmTime" width="160">
          <template #default="scope">
            <span>{{ parseTime(scope.row.confirmTime, '{y}-{m}-{d} {h}:{i}') }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.label.operations')" align="center" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openIssueProcess(row.id)" v-hasPermi="['wms:materialIssue:query']">{{ $t('wms.common.pickMaterials') }}</el-button>
            <el-button
              v-if="row.issueStatus === 'COMPLETED'"
              link
              type="success"
              @click="handleSyncSap(row.id)"
              v-hasPermi="['wms:materialIssue:syncSap']"
            >SAP</el-button>
            <el-button
              v-if="row.issueStatus === 'PENDING'"
              link
              type="danger"
              @click="handleDelete(row)"
              v-hasPermi="['wms:materialIssue:remove']"
            >{{ $t('common.action.delete') }}</el-button>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>

    <issue-process-drawer v-model="issueDrawerVisible" :issue-id="currentIssueId" @success="getList" />

    <el-dialog v-model="emergencyVisible" :title="$t('wms.auto.emergencyMaterialIssueList_e3d38f')" width="480px" append-to-body>
      <el-form ref="emergencyFormRef" :model="emergencyForm" :rules="emergencyRules" label-width="100px">
        <el-form-item :label="$t('common.fields.workOrderNumber')" prop="workOrderNo">
          <el-input v-model="emergencyForm.workOrderNo" :placeholder="$t('common.fields.workOrderNumber')" />
        </el-form-item>
        <el-form-item :label="$t('wms.common.materialRecipient')" prop="receiverName">
          <el-input v-model="emergencyForm.receiverName" />
        </el-form-item>
        <el-form-item :label="$t('common.label.remark')">
          <el-input v-model="emergencyForm.remark" type="textarea" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="emergencyVisible = false">{{ $t('common.action.cancel') }}</el-button>
        <el-button type="primary" :loading="emergencyLoading" @click="submitEmergency">{{ $t('wms.common.create') }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="MaterialIssue" lang="ts">
import { getExportTimestamp } from '@/utils';
import { requiredFieldMessage, translateMessage } from '@/utils/i18n';
import { listMaterialIssue, delMaterialIssue, createMaterialIssueFromWorkOrder, syncMaterialIssueSap } from '@/api/wms/materialIssue';
import { MaterialIssueVO, MaterialIssueQuery } from '@/api/wms/materialIssue/types';
import IssueProcessDrawer from './components/IssueProcessDrawer.vue';
import { useUserStore } from '@/store/modules/user';
import { useRoute } from 'vue-router';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const route = useRoute();
const userStore = useUserStore();

const materialIssueList = ref<MaterialIssueVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const total = ref(0);
const queryFormRef = ref<ElFormInstance>();

const issueDrawerVisible = ref(false);
const statusTab = ref('');
const currentIssueId = ref<number | string | null>(null);

const emergencyVisible = ref(false);
const emergencyLoading = ref(false);
const emergencyFormRef = ref<ElFormInstance>();
const emergencyForm = reactive({
  workOrderNo: '',
  receiverId: '' as string | number,
  receiverName: '',
  remark: ''
});
const emergencyRules = {
  workOrderNo: [{ required: true, message: requiredFieldMessage('workOrderNumber'), trigger: 'blur' }]
};

const queryParams = ref<MaterialIssueQuery>({
  pageNum: 1,
  pageSize: 10,
  issueNo: undefined,
  workOrderNo: undefined,
  issueStatus: undefined,
  issueType: undefined,
  receiverName: undefined
});

const statusLabel = (s: string) => {
  const m: Record<string, string> = { PENDING: '待发料', ISSUING: '发料中', COMPLETED: '已完成', CANCELLED: '已取消' };
  return m[s] || s;
};
const statusTag = (s: string) => {
  const m: Record<string, string> = { PENDING: 'info', ISSUING: 'warning', COMPLETED: 'success', CANCELLED: 'danger' };
  return m[s] || 'info';
};

const getList = async () => {
  loading.value = true;
  const res = await listMaterialIssue(queryParams.value);
  materialIssueList.value = res.rows;
  total.value = res.total;
  loading.value = false;
};

const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
};

const resetQuery = () => {
  queryFormRef.value?.resetFields();
  handleQuery();
};

const onStatusTabChange = (name: string) => {
  queryParams.value.issueStatus = name || undefined;
  handleQuery();
};

const openIssueProcess = (id: number | string) => {
  currentIssueId.value = id;
  issueDrawerVisible.value = true;
};

const openEmergencyDialog = () => {
  emergencyForm.workOrderNo = '';
  emergencyForm.receiverId = userStore.userId;
  emergencyForm.receiverName = userStore.nickname;
  emergencyForm.remark = '';
  emergencyVisible.value = true;
};

const submitEmergency = () => {
  emergencyFormRef.value?.validate(async (valid) => {
    if (!valid) return;
    emergencyLoading.value = true;
    try {
      const res = await createMaterialIssueFromWorkOrder({ ...emergencyForm });
      proxy?.$modal.msgSuccess(translateMessage('wms.materialIssue.created'));
      emergencyVisible.value = false;
      await getList();
      if (res.data) openIssueProcess(res.data);
    } finally {
      emergencyLoading.value = false;
    }
  });
};

const handleDelete = async (row: MaterialIssueVO) => {
  await proxy?.$modal.confirm(translateMessage('common.message.confirmDeleteIssue', { no: row.issueNo }));
  await delMaterialIssue(row.id);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  getList();
};

const handleExport = () => {
  proxy?.download('wms/materialIssue/export', { ...queryParams.value }, `materialIssue_${getExportTimestamp()}.xlsx`);
};

const handleSyncSap = async (id: number | string) => {
  const res = await syncMaterialIssueSap(id);
  proxy?.$modal.msgSuccess(res.data?.message || translateMessage('common.message.submittedSapSync'));
};

onMounted(() => {
  getList();
  const issueId = route.query.issueId;
  if (issueId) openIssueProcess(issueId as string);
});
</script>
