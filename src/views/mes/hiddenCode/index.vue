<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item :label="$t('common.fields.hiddenCodeVariable')" prop="hiddenCodeGroup">
              <el-input
                v-model="queryParams.hiddenCodeGroup"
                :placeholder="$t('common.message.enter', { field: $t('common.fields.hiddenCodeVariable') })"
                clearable
                @keyup.enter="handleQuery"
              />
            </el-form-item>
            <el-form-item :label="$t('common.fields.description')" prop="description">
              <el-input v-model="queryParams.description" :placeholder="$t('common.message.enter', { field: $t('common.fields.description') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.label.status')" prop="status">
              <el-select v-model="queryParams.status" :placeholder="$t('common.message.choose', { field: $t('common.fields.status') })" clearable style="width: 160px">
                <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
            <el-form-item :label="$t('common.fields.type')" prop="groupType">
              <el-select v-model="queryParams.groupType" :placeholder="$t('common.message.choose', { field: $t('common.fields.type') })" clearable style="width: 160px">
                <el-option v-for="item in typeOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleQuery">{{ $t('common.fields.search') }}</el-button>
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
            <el-button v-hasPermi="['mes:hiddenCode:add']" type="primary" plain icon="Plus" @click="handleAdd">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button
              v-hasPermi="['mes:hiddenCode:edit']"
              type="success"
              plain
              icon="Edit"
              :disabled="single"
              @click="handleUpdate"
            >{{ $t('common.fields.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button
              v-hasPermi="['mes:hiddenCode:remove']"
              type="danger"
              plain
              icon="Delete"
              :disabled="multiple"
              @click="handleDelete"
            >{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['mes:hiddenCode:export']" type="warning" plain icon="Download" @click="handleExport">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:show-search="showSearch" @query-table="getList" />
        </el-row>
      </template>

      <el-table v-loading="loading" :data="hiddenCodeList" border highlight-current-row @selection-change="handleSelectionChange" @row-dblclick="handleRowDblClick">
        <el-table-column type="selection" width="50" align="center" />
        <el-table-column :label="$t('common.fields.sequenceNumber')" type="index" width="70" align="center">
          <template #default="scope">
            {{ (queryParams.pageNum - 1) * queryParams.pageSize + scope.$index + 1 }}
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.hiddenCodeVariable')" prop="hiddenCodeGroup" min-width="180" align="center" show-overflow-tooltip />
        <el-table-column :label="$t('common.fields.description')" prop="description" min-width="180" align="center" show-overflow-tooltip />
        <el-table-column :label="$t('common.label.status')" prop="status" width="110" align="center">
          <template #default="scope">
            <el-tag :type="scope.row.status === 'ENABLED' ? 'success' : 'info'">
              {{ getStatusLabel(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.type')" prop="groupType" width="100" align="center">
          <template #default="scope">{{ getTypeLabel(scope.row.groupType) }}</template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.createdByAlt')" prop="creator" width="110" align="center" show-overflow-tooltip />
        <el-table-column :label="$t('common.label.createdAt')" prop="createTime" width="165" align="center" />
        <el-table-column :label="$t('mes.auto.lastModifiedBy_38c5ee')" prop="updater" width="120" align="center" show-overflow-tooltip />
        <el-table-column :label="$t('mes.auto.lastModificationTime_122ff8')" prop="modifyTime" width="165" align="center" />
      </el-table>

      <pagination
        v-show="total > 0"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        :total="total"
        @pagination="getList"
      />
    </el-card>
  </div>
</template>

<script setup lang="ts" name="MesHiddenCode">
import { getExportTimestamp } from '@/utils';
import { translateMessage } from '@/utils/i18n';
import { delHiddenCode, listHiddenCode } from '@/api/mes/hiddenCode';
import type { HiddenCodeQuery, HiddenCodeVO } from '@/api/mes/hiddenCode/types';

const router = useRouter();
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const hiddenCodeList = ref<HiddenCodeVO[]>([]);
const loading = ref(false);
const showSearch = ref(true);
const ids = ref<Array<number | string>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();

const statusOptions = [
  { label: translateMessage('automation.definition.enabled'), value: 'ENABLED' },
  { label: translateMessage('mes.auto.disabled_0fe5a9'), value: 'DISABLED' }
];

const typeOptions = [
  { label: translateMessage('report.workOrderData.year'), value: 'YEAR' },
  { label: translateMessage('report.workOrderData.month'), value: 'MONTH' },
  { label: translateMessage('mes.auto.day_15917f'), value: 'DAY' }
];

const queryParams = reactive<HiddenCodeQuery>({
  pageNum: 1,
  pageSize: 10,
  hiddenCodeGroup: undefined,
  description: undefined,
  status: undefined,
  groupType: undefined
});

const getStatusLabel = (value?: string) => statusOptions.find((item) => item.value === value)?.label ?? value ?? '';
const getTypeLabel = (value?: string) => typeOptions.find((item) => item.value === value)?.label ?? value ?? '';

const getList = async () => {
  loading.value = true;
  try {
    const res = await listHiddenCode(queryParams);
    hiddenCodeList.value = res.rows;
    total.value = res.total;
  } finally {
    loading.value = false;
  }
};

const handleQuery = () => {
  queryParams.pageNum = 1;
  getList();
};

const resetQuery = () => {
  queryFormRef.value?.resetFields();
  handleQuery();
};

const handleSelectionChange = (selection: HiddenCodeVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length !== 1;
  multiple.value = selection.length === 0;
};

const handleAdd = () => router.push('/mes/hiddenCode/create');

const handleUpdate = (row?: HiddenCodeVO) => {
  const id = row?.id ?? ids.value[0];
  if (id) router.push(`/mes/hiddenCode/edit/${id}`);
};

const handleRowDblClick = (row: HiddenCodeVO) => handleUpdate(row);

const handleDelete = async (row?: HiddenCodeVO) => {
  const deleteIds = row?.id ? [row.id] : ids.value;
  await proxy?.$modal.confirm(translateMessage('common.message.confirmDeleteSelectedHiddenCode'));
  await delHiddenCode(deleteIds.join(','));
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

const handleExport = () => {
  proxy?.download('mes/hiddenCode/export', { ...queryParams }, `hiddenCode_${getExportTimestamp()}.xlsx`);
};

onMounted(getList);
</script>

<style scoped>
:deep(.el-table th.el-table__cell) {
  background-color: #f1f4fa;
  color: #303133;
}
</style>
