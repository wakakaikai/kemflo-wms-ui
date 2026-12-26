<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item :label="$t('fields.noticeTitle')" prop="noticeTitle">
              <el-input v-model="queryParams.noticeTitle" :placeholder="$t('common.enter', { field: $t('fields.noticeTitle') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('pageLabels.operator')" prop="createByName">
              <el-input v-model="queryParams.createByName" :placeholder="$t('common.enter', { field: $t('pageLabels.operator') })" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('fields.type')" prop="noticeType">
              <el-select v-model="queryParams.noticeType" :placeholder="$t('fields.noticeType')" clearable>
                <el-option v-for="dict in sys_notice_type" :key="dict.value" :label="dict.label" :value="dict.value" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleQuery">{{ $t('common.search') }}</el-button>
              <el-button icon="Refresh" @click="resetQuery">{{ $t('common.reset') }}</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </div>
    </transition>

    <el-card shadow="hover">
      <template #header>
        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5">
            <el-button v-hasPermi="['system:notice:add']" type="primary" plain icon="Plus" @click="handleAdd">{{ $t('common.add') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['system:notice:edit']" type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()">{{ $t('common.edit') }}</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['system:notice:edit']" type="warning" plain icon="Promotion" :disabled="single" @click="handlePublish()"> {{ $t('common.publish') }} </el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button v-hasPermi="['system:notice:remove']" type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()"> {{ $t('common.delete') }}</el-button>
          </el-col>
          <right-toolbar v-model:show-search="showSearch" @query-table="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" border :data="noticeList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column v-if="false" :label="$t('fields.sequenceNumber')" align="center" prop="noticeId" width="100" />
        <el-table-column :label="$t('fields.noticeTitle')" align="center" prop="noticeTitle" :show-overflow-tooltip="true" />
        <el-table-column :label="$t('fields.noticeType')" align="center" prop="noticeType" width="100">
          <template #default="scope">
            <dict-tag :options="sys_notice_type" :value="scope.row.noticeType" />
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.status')" align="center" prop="status" width="100">
          <template #default="scope">
            <dict-tag :options="sys_notice_status" :value="scope.row.status" />
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.createdAt')" prop="createTime" align="center" />
        <el-table-column :label="$t('fields.createdByAlt')" prop="createByName" align="center" />
        <el-table-column :label="$t('pages.updatedAt')" prop="updateTime" align="center" />
        <el-table-column :label="$t('pages.updatedBy')" prop="updateByName" align="center" />
        <el-table-column :label="$t('common.operations')" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip :content="$t('common.edit')" placement="top">
              <el-button v-hasPermi="['system:notice:edit']" link type="primary" icon="Edit" @click="handleUpdate(scope.row)"></el-button>
            </el-tooltip>
            <el-tooltip :content="scope.row.status === '0' ? '发布' : '已关闭的公告不能发布'" placement="top">
              <span>
                <el-button v-hasPermi="['system:notice:edit']" link type="warning" icon="Promotion" :disabled="scope.row.status !== '0'" @click="handlePublish(scope.row)"></el-button>
              </span>
            </el-tooltip>
            <el-tooltip :content="$t('common.delete')" placement="top">
              <el-button v-hasPermi="['system:notice:remove']" link type="primary" icon="Delete" @click="handleDelete(scope.row)"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>
    <!-- 添加或修改公告对话框 -->
    <el-dialog v-model="dialog.visible" :title="translateDialogTitle(dialog.title)" width="780px" append-to-body>
      <el-form ref="noticeFormRef" :model="form" :rules="rules" label-width="80px">
        <el-row>
          <el-col :span="12">
            <el-form-item :label="$t('fields.noticeTitle')" prop="noticeTitle">
              <el-input v-model="form.noticeTitle" :placeholder="$t('common.enter', { field: $t('fields.noticeTitle') })" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('fields.noticeType')" prop="noticeType">
              <el-select v-model="form.noticeType" :placeholder="$t('common.select')">
                <el-option v-for="dict in sys_notice_type" :key="dict.value" :label="dict.label" :value="dict.value"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('common.status')">
              <el-radio-group v-model="form.status">
                <el-radio v-for="dict in sys_notice_status" :key="dict.value" :value="dict.value">{{ dict.label }}</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="内容">
              <editor v-model="form.noticeContent" :min-height="192" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">{{ $t('common.confirm') }}</el-button>
          <el-button @click="cancel">{{ $t('common.cancel') }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Notice" lang="ts">
import { confirmDeleteMessage, requiredFieldMessage, translateMessage, translateDialogTitle } from '@/utils/i18n';
import { listNotice, getNotice, delNotice, addNotice, updateNotice, publishNotice } from '@/api/system/notice';
import { NoticeForm, NoticeQuery, NoticeVO } from '@/api/system/notice/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { sys_notice_status, sys_notice_type } = toRefs<any>(proxy?.useDict('sys_notice_status', 'sys_notice_type'));

const noticeList = ref<NoticeVO[]>([]);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const noticeFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: NoticeForm = {
  noticeId: undefined,
  noticeTitle: '',
  noticeType: '',
  noticeContent: '',
  status: '0',
  remark: '',
  createByName: ''
};
const data = reactive<PageData<NoticeForm, NoticeQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    noticeTitle: '',
    createByName: '',
    status: '',
    noticeType: ''
  },
  rules: {
    noticeTitle: [{ required: true, message: requiredFieldMessage('noticeTitle'), trigger: 'blur' }],
    noticeType: [{ required: true, message: requiredFieldMessage('noticeType'), trigger: 'change' }]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询公告列表 */
const getList = async () => {
  loading.value = true;
  const res = await listNotice(queryParams.value);
  noticeList.value = res.rows;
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
  noticeFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: NoticeVO[]) => {
  ids.value = selection.map((item) => item.noticeId);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};
/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加公告';
};
/**修改按钮操作 */
const handleUpdate = async (row?: NoticeVO) => {
  reset();
  const noticeId = row?.noticeId || ids.value[0];
  const { data } = await getNotice(noticeId);
  Object.assign(form.value, data);
  dialog.visible = true;
  dialog.title = '修改公告';
};
/** 提交按钮 */
const submitForm = () => {
  noticeFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      form.value.noticeId ? await updateNotice(form.value) : await addNotice(form.value);
      proxy?.$modal.msgSuccess(translateMessage('common.success'));
      dialog.visible = false;
      await getList();
    }
  });
};
/** 发布公告 */
const handlePublish = async (row?: NoticeVO) => {
  const noticeId = row?.noticeId || ids.value[0];
  const notice = row || noticeList.value.find((item) => item.noticeId === noticeId);
  if (notice?.status !== '0') {
    proxy?.$modal.msgWarning(translateMessage('feedback.cannotPublishAClosedNotice'));
    return;
  }
  await proxy?.$modal.confirm(`是否确认发布公告“${notice?.noticeTitle || noticeId}”？发布后将实时推送给所有在线用户。`);
  await publishNotice(noticeId);
  proxy?.$modal.msgSuccess(translateMessage('feedback.noticePublished'));
};
/** 删除按钮操作 */
const handleDelete = async (row?: NoticeVO) => {
  const noticeIds = row?.noticeId || ids.value;
  await proxy?.$modal.confirm(confirmDeleteMessage('notice', noticeIds));
  await delNotice(noticeIds);
  await getList();
  proxy?.$modal.msgSuccess(translateMessage('common.deleted'));
};

onMounted(() => {
  getList();
});
</script>
