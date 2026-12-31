<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item :label="$t('common.fields.locationCode')" prop="locationCode">
              <el-input v-model="queryParams.locationCode" :placeholder="$t('common.message.enter', { field: $t('common.fields.locationCode') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.userAccount')" prop="userName">
              <el-input v-model="queryParams.userName" :placeholder="$t('common.message.enter', { field: $t('common.fields.userAccount') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.userNickname')" prop="nickName">
              <el-input v-model="queryParams.nickName" :placeholder="$t('common.message.enter', { field: $t('common.fields.userNickname') })" clearable @keyup.enter="handleQuery" />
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
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['wms:lineWarehouseUser:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['wms:lineWarehouseUser:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['wms:lineWarehouseUser:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['wms:lineWarehouseUser:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="lineWarehouseUserList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column :label="$t('common.fields.uniqueId')" align="center" prop="id" v-if="true" />
        <el-table-column :label="$t('common.fields.locationCode')" align="center" prop="locationCode" />
        <el-table-column :label="$t('common.fields.locationName')" align="center" prop="locationName" />
        <el-table-column :label="$t('common.fields.userAccount')" align="center" prop="userName" />
        <el-table-column :label="$t('common.fields.userNickname')" align="center" prop="nickName" />
        <el-table-column :label="$t('common.label.remark')" align="center" prop="remark" />
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['wms:lineWarehouseUser:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['wms:lineWarehouseUser:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改线边仓负责人配置对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="lineWarehouseUserFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item :label="$t('common.fields.locationCode')" prop="locationCode">
          <el-input v-model="form.locationCode" :placeholder="$t('common.message.choose', { field: $t('common.fields.location') })" readonly>
            <template #append>
              <el-button icon="Search" @click="openLocationDialog" />
            </template>
          </el-input>
        </el-form-item>
        <el-form-item :label="$t('common.fields.userAccount')" prop="userName">
          <el-input v-model="form.userName" :placeholder="$t('common.message.choose', { field: $t('common.entity.user') })" readonly>
            <template #append>
              <el-button icon="Search" @click="openUserSelect" />
            </template>
          </el-input>
        </el-form-item>
        <el-form-item :label="$t('common.label.remark')" prop="remark">
          <el-input v-model="form.remark" type="textarea" :placeholder="$t('common.label.enterText')" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button :loading="buttonLoading" type="primary" @click="submitForm">{{ $t('common.action.confirm') }}</el-button>
          <el-button @click="cancel">{{ $t('common.action.cancel') }}</el-button>
        </div>
      </template>
    </el-dialog>
    <storage-location-dialog ref="storageLocationDialogRef" @storage-location-select-call-back="onLocationSelected" />
    <user-select ref="userSelectRef" :multiple="false" @confirmCallBack="onUserSelected" />
  </div>
</template>

<script setup name="LineWarehouseUser" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, validationMessage, translateDialogTitle } from '@/utils/i18n';
import { listLineWarehouseUser, getLineWarehouseUser, delLineWarehouseUser, addLineWarehouseUser, updateLineWarehouseUser } from '@/api/wms/lineWarehouseUser';
import { LineWarehouseUserVO, LineWarehouseUserQuery, LineWarehouseUserForm } from '@/api/wms/lineWarehouseUser/types';
import type { StorageLocationVO } from '@/api/wms/storageLocation/types';
import type { UserVO } from '@/api/system/user/types';
import StorageLocationDialog from '@/views/wms/packing/components/storageLocationDialog.vue';
import UserSelect from '@/components/UserSelect/index.vue';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const lineWarehouseUserList = ref<LineWarehouseUserVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const lineWarehouseUserFormRef = ref<ElFormInstance>();
const storageLocationDialogRef = ref<InstanceType<typeof StorageLocationDialog>>();
const userSelectRef = ref<InstanceType<typeof UserSelect>>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: LineWarehouseUserForm = {
  id: undefined,
  locationCode: undefined,
  locationName: undefined,
  warehouseCode: undefined,
  warehouseName: undefined,
  userName: undefined,
  nickName: undefined,
  remark: undefined
}
const data = reactive<PageData<LineWarehouseUserForm, LineWarehouseUserQuery>>({
  form: {...initFormData},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    locationCode: undefined,
    userName: undefined,
    nickName: undefined,
    params: {
    }
  },
  rules: {
    locationCode: [
      { required: true, message: requiredFieldMessage('location'), trigger: "change" }
    ],
    userName: [
      { required: true, message: validationMessage('common.validation.userRequired'), trigger: "change" }
    ],
    remark: []
  },
});

const { queryParams, form, rules } = toRefs(data);

/** 查询线边仓负责人配置列表 */
const getList = async () => {
  loading.value = true;
  const res = await listLineWarehouseUser(queryParams.value);
  lineWarehouseUserList.value = res.rows;
  total.value = res.total;
  loading.value = false;
}

/** 取消按钮 */
const cancel = () => {
  reset();
  dialog.visible = false;
}

/** 表单重置 */
const reset = () => {
  form.value = {...initFormData};
  lineWarehouseUserFormRef.value?.resetFields();
}

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value?.resetFields();
  handleQuery();
}

/** 多选框选中数据 */
const handleSelectionChange = (selection: LineWarehouseUserVO[]) => {
  ids.value = selection.map(item => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
}

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = "添加线边仓负责人配置";
}

/** 修改按钮操作 */
const handleUpdate = async (row?: LineWarehouseUserVO) => {
  reset();
  const _id = row?.id || ids.value[0]
  const res = await getLineWarehouseUser(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = "修改线边仓负责人配置";
}

const openLocationDialog = () => {
  storageLocationDialogRef.value?.openDialog();
  storageLocationDialogRef.value?.handleQuery();
};

const onLocationSelected = (record: StorageLocationVO) => {
  form.value.locationCode = record?.locationCode;
  form.value.locationName = record?.locationName;
  form.value.warehouseCode = record?.warehouseCode;
  form.value.warehouseName = record?.warehouseName;
};

const openUserSelect = () => {
  userSelectRef.value?.open();
};

const onUserSelected = (users: UserVO[]) => {
  const selected = users?.[0];
  if (!selected) return;
  form.value.userName = selected.userName;
  form.value.nickName = selected.nickName;
};

const buildSubmitPayload = (): LineWarehouseUserForm => {
  const { id, locationCode, locationName, warehouseCode, warehouseName, userName, nickName, remark } = form.value;
  return { id, locationCode, locationName, warehouseCode, warehouseName, userName, nickName, remark };
};

/** 提交按钮 */
const submitForm = () => {
  lineWarehouseUserFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      const payload = buildSubmitPayload();
      if (form.value.id) {
        await updateLineWarehouseUser(payload).finally(() =>  buttonLoading.value = false);
      } else {
        await addLineWarehouseUser(payload).finally(() =>  buttonLoading.value = false);
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
}

/** 删除按钮操作 */
const handleDelete = async (row?: LineWarehouseUserVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('lineWarehouseManagerSetting', _ids)).finally(() => loading.value = false);
  await delLineWarehouseUser(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
}

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download('wms/lineWarehouseUser/export', {
    ...queryParams.value
  }, `lineWarehouseUser_${getExportTimestamp()}.xlsx`)
}

onMounted(() => {
  getList();
});
</script>
