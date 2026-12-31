<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item :label="$t('mes.auto.messageTopic_a30df9')" prop="messageTitle">
              <el-input v-model="queryParams.messageTitle" :placeholder="$t('common.message.enter', { field: $t('common.fields.linkedMessageSubject') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('mes.auto.receiver_c17966')" prop="recipientUserName">
              <el-input v-model="queryParams.recipientUserName" :placeholder="$t('mes.auto.pleaseEnterRecipientName_53c4c5')" clearable @keyup.enter="handleQuery" />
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
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['mes:messageTitleRecipient:add']">{{ $t('common.action.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['mes:messageTitleRecipient:edit']">{{ $t('common.action.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['mes:messageTitleRecipient:remove']">{{ $t('common.action.delete') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['mes:messageTitleRecipient:export']">{{ $t('common.action.export') }}</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" :data="messageTitleRecipientList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <!--        <el-table-column label="唯一ID" align="center" prop="id" v-if="true" />-->
        <el-table-column :label="$t('mes.auto.messageTopic_a30df9')" align="center" prop="messageTitle" />
        <el-table-column :label="$t('mes.auto.receiver_c17966')" align="center" prop="recipientUserName" />
        <!--        <el-table-column label="备注" align="center" prop="remark" />-->
        <el-table-column :label="$t('common.label.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.action.edit')" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['mes:messageTitleRecipient:edit']"></el-button>
            </el-tooltip>
            <el-tooltip :content="$t('common.action.delete')" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['mes:messageTitleRecipient:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改消息主题接收对话框 -->
    <el-dialog :title="translateDialogTitle(dialog.title)" v-model="dialog.visible" width="700px" append-to-body>
      <el-form ref="messageTitleRecipientFormRef" :model="form" :rules="rules" label-width="auto">
        <!--        <el-form-item label="关联的消息主题" prop="messageTitle">
          <el-input v-model="form.messageTitle" placeholder="请输入关联的消息主题" />
        </el-form-item>-->
        <el-form-item :label="$t('mes.auto.receiveCallMessages_6f1afe')">
          <el-checkbox-group v-model="checkedCities" @change="handleCheckedCitiesChange">
            <el-checkbox v-for="messageTitle in messageTitles" :key="messageTitle" :label="messageTitle" :value="messageTitle">
              {{ messageTitle }}
            </el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <!--        <el-form-item label="接收者用户ID" prop="recipientId">
          <el-input v-model="form.recipientId" placeholder="请输入接收者用户ID" />
        </el-form-item>-->
        <!--        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" placeholder="请输入备注" />
        </el-form-item>-->
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button :loading="buttonLoading" type="primary" @click="submitForm">{{ $t('common.action.confirm') }}</el-button>
          <el-button @click="cancel">{{ $t('common.action.cancel') }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="MessageTitleRecipient" lang="ts">
import { getExportTimestamp } from '@/utils';
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { listMessageTitleRecipient, getMessageTitleRecipient, delMessageTitleRecipient, addMessageTitleRecipient, updateMessageTitleRecipient } from '@/api/mes/messageTitleRecipient';
import { MessageTitleRecipientVO, MessageTitleRecipientQuery, MessageTitleRecipientForm } from '@/api/mes/messageTitleRecipient/types';
import { ref } from 'vue';
import type { CheckboxValueType } from 'element-plus';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const messageTitleRecipientList = ref<MessageTitleRecipientVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const messageTitleRecipientFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: MessageTitleRecipientForm = {
  id: undefined,
  messageTitle: undefined,
  recipientId: undefined,
  recipientUserName: undefined,
  remark: undefined
};
const data = reactive<PageData<MessageTitleRecipientForm, MessageTitleRecipientQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    messageTitle: undefined,
    recipientId: undefined,
    recipientUserName: undefined,
    params: {}
  },
  rules: {
    id: [{ required: true, message: requiredFieldMessage('uniqueId'), trigger: 'blur' }],
    messageTitle: [{ required: true, message: requiredFieldMessage('linkedMessageSubject'), trigger: 'blur' }]
    // recipientId: [{ required: true, message: requiredFieldMessage('recipientUserId'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);
const checkedCities = ref(['物料呼叫', '设备呼叫', '品质呼叫', '制程呼叫', '其他呼叫']);
const messageTitles = ['物料呼叫', '设备呼叫', '品质呼叫', '制程呼叫', '其他呼叫'];

const handleCheckedCitiesChange = (value: CheckboxValueType[]) => {
  const checkedCount = value.length;
  console.log(value);
  form.value.messageTitle = checkedCount > 0 ? '' : value.join(',');
};
/** 查询消息主题接收列表 */
const getList = async () => {
  loading.value = true;
  const res = await listMessageTitleRecipient(queryParams.value);
  messageTitleRecipientList.value = res.rows;
  total.value = res.total;
  loading.value = false;
};

/** 取消按钮 */
const cancel = () => {
  reset();
  dialog.visible = false;
};

/** 表单重置 */
const reset = () => {
  form.value = { ...initFormData };
  messageTitleRecipientFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: MessageTitleRecipientVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加消息主题接收';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: MessageTitleRecipientVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getMessageTitleRecipient(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改消息主题接收';
};

/** 提交按钮 */
const submitForm = () => {
  messageTitleRecipientFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateMessageTitleRecipient(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addMessageTitleRecipient(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: MessageTitleRecipientVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('messageTopicRecipient', _ids)).finally(() => (loading.value = false));
  await delMessageTitleRecipient(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'mes/messageTitleRecipient/export',
    {
      ...queryParams.value
    },
    `messageTitleRecipient_${getExportTimestamp()}.xlsx`
  );
};

onMounted(() => {
  getList();
});
</script>
