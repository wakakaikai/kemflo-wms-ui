<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item :label="$t('common.fields.routing')" prop="router">
              <el-input v-model="queryParams.router" :placeholder="$t('common.message.enter', { field: $t('common.fields.routing') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.version')" prop="revision">
              <el-input v-model="queryParams.revision" :placeholder="$t('common.message.enter', { field: $t('common.fields.version') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.description')" prop="description">
              <el-input v-model="queryParams.description" :placeholder="$t('common.message.enter', { field: $t('common.fields.description') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.type')" prop="routerType">
              <el-select v-model="queryParams.routerType" :placeholder="$t('common.message.choose', { field: $t('common.fields.type') })" clearable style="width: 160px">
                <el-option v-for="item in routerTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
            <el-form-item :label="$t('common.label.status')" prop="status">
              <el-select v-model="queryParams.status" :placeholder="$t('common.message.choose', { field: $t('common.fields.status') })" clearable style="width: 160px">
                <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value" />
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
            <el-button v-hasPermi="['mes:router:add']" type="primary" plain icon="Plus" @click="handleAdd">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['mes:router:edit']" type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()">{{ $t('common.fields.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['mes:router:remove']" type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @query-table="getList" />
        </el-row>
      </template>

      <el-table v-loading="loading" :data="routerList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column :label="$t('common.fields.routing')" align="center" prop="router" min-width="160" />
        <el-table-column :label="$t('common.fields.version')" align="center" prop="revision" width="100" />
        <el-table-column :label="$t('common.fields.currentVersion')" align="center" prop="currentRevision" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.currentRevision === 'true' ? 'success' : 'info'">{{ scope.row.currentRevision === 'true' ? $t('common.label.yes') : $t('common.label.no') }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.description')" align="center" prop="description" min-width="180" show-overflow-tooltip />
        <el-table-column :label="$t('common.fields.type')" align="center" prop="routerType" width="120">
          <template #default="scope">
            <dict-tag :options="routerTypeOptions" :value="scope.row.routerType" />
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.label.status')" align="center" prop="status" width="120">
          <template #default="scope">
            <dict-tag :options="statusOptions" :value="scope.row.status" />
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.createdByAlt')" align="center" prop="creator" width="120" />
        <el-table-column :label="$t('common.label.createdAt')" align="center" prop="createTime" width="170" />
        <el-table-column :label="$t('mes.auto.updatedBy_21dc8a')" align="center" prop="updater" width="120" />
        <el-table-column :label="$t('common.label.updatedAt')" align="center" prop="modifyTime" width="170" />
        <el-table-column :label="$t('common.label.operations')" align="center" width="110" fixed="right">
          <template #default="scope">
            <el-tooltip :content="$t('common.fields.edit')" placement="top">
              <el-button v-hasPermi="['mes:router:edit']" link type="primary" icon="Edit" @click="handleUpdate(scope.row)" />
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button v-hasPermi="['mes:router:remove']" link type="primary" icon="Delete" @click="handleDelete(scope.row)" />
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>
  </div>
</template>

<script setup name="Router" lang="ts">
import { translateMessage } from '@/utils/i18n';
import { getDicts } from '@/api/system/dict/data';
import { toDictOption } from '@/utils/dictOption';
import { delRouter, listRouter } from '@/api/mes/router';
import { RouterQuery, RouterVO } from '@/api/mes/router/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const vueRouter = useRouter();

const routerList = ref<RouterVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const routerTypeOptions = ref<DictDataOption[]>([]);
const statusOptions = ref<DictDataOption[]>([]);
const queryFormRef = ref<ElFormInstance>();

const queryParams = reactive<RouterQuery>({
  pageNum: 1,
  pageSize: 10,
  router: undefined,
  revision: undefined,
  description: undefined,
  routerType: undefined,
  status: undefined
});

const getList = async () => {
  loading.value = true;
  const res = await listRouter(queryParams);
  routerList.value = res.rows;
  total.value = res.total;
  loading.value = false;
};

const handleQuery = () => {
  queryParams.pageNum = 1;
  getList();
};

const resetQuery = () => {
  queryFormRef.value?.resetFields();
  handleQuery();
};

const handleSelectionChange = (selection: RouterVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
};

const handleAdd = () => {
  vueRouter.push('/mes/router/create');
};

const handleUpdate = (row?: RouterVO) => {
  const id = row?.id || ids.value[0];
  vueRouter.push(`/mes/router/edit/${id}`);
};

const handleDelete = async (row?: RouterVO) => {
  const deleteIds = row?.id || ids.value;
  await proxy?.$modal.confirm(translateMessage('common.message.confirmDeleteRouter', { ids: deleteIds })).finally(() => (loading.value = false));
  await delRouter(deleteIds);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

onMounted(async () => {
  const [routerTypeRes, statusRes] = await Promise.all([getDicts('mes_router_type'), getDicts('mes_router_status')]);
  routerTypeOptions.value = (routerTypeRes.data || []).map(toDictOption);
  statusOptions.value = (statusRes.data || []).map(toDictOption);
  await getList();
});
</script>
