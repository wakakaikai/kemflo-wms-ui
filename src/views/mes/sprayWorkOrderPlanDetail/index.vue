<template>
  <div class="p-2">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true" label-width="auto">
            <el-form-item label="工单号" prop="workOrderNo">
              <el-input v-model="queryParams.workOrderNo" placeholder="请输入工单号" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="物料号" prop="materialCode">
              <el-input v-model="queryParams.materialCode" placeholder="请输入物料号" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item label="旧料号" prop="oldMaterialCode">
              <el-input v-model="queryParams.oldMaterialCode" placeholder="请输入旧料号" clearable @keyup.enter="handleQuery" />
            </el-form-item>

            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
              <el-button icon="Refresh" @click="resetQuery">重置</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </div>
    </transition>

    <el-card shadow="never">
      <template #header>
        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5">
            <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['mes:sprayWorkOrderPlanDetail:add']">新增</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['mes:sprayWorkOrderPlanDetail:edit']">修改</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['mes:sprayWorkOrderPlanDetail:remove']">删除</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['mes:sprayWorkOrderPlanDetail:export']">导出</el-button>
          </el-col>
          <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
        </el-row>
      </template>

      <el-table v-loading="loading" border :data="sprayWorkOrderPlanDetailList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column label="任务ID" align="center" prop="taskId" />
        <!--        <el-table-column label="排程序号" align="center" prop="seq" />-->
        <el-table-column label="原始顺序" align="center" prop="originSeq" />
        <el-table-column label="计划日期" align="center" prop="planDate" />
        <el-table-column label="线别" align="center" prop="line" />
        <el-table-column label="班别" align="center" prop="shift" />
        <el-table-column label="工单号" align="center" prop="workOrderNo" />
        <el-table-column label="物料号" align="center" prop="materialCode" />
        <el-table-column label="旧料号" align="center" prop="oldMaterialCode" />
        <el-table-column label="物料描述" align="center" prop="materialName" />
        <el-table-column label="计划数量" align="center" prop="planQty" />
        <el-table-column label="标准产能" align="center" prop="standardCapacity" />
        <el-table-column label="理论工时" align="center" prop="theoryTime" />
        <el-table-column label="操作" align="center" fixed="right" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip content="修改" placement="top">
              <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['mes:sprayWorkOrderPlanDetail:edit']"></el-button>
            </el-tooltip>
            <el-tooltip content="删除" placement="top">
              <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['mes:sprayWorkOrderPlanDetail:remove']"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
    <!-- 添加或修改涂装工单计划明细对话框 -->
    <el-dialog :title="dialog.title" v-model="dialog.visible" width="500px" append-to-body>
      <el-form ref="sprayWorkOrderPlanDetailFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="任务ID" prop="taskId">
          <el-input v-model="form.taskId" placeholder="请输入任务ID" />
        </el-form-item>
        <el-form-item label="排程序号" prop="seq">
          <el-input v-model="form.seq" placeholder="请输入排程序号" />
        </el-form-item>
        <el-form-item label="原始顺序" prop="originSeq">
          <el-input v-model="form.originSeq" placeholder="请输入原始顺序" />
        </el-form-item>
        <el-form-item label="计划日期" prop="planDate">
          <el-input v-model="form.planDate" placeholder="请输入计划日期" />
        </el-form-item>
        <el-form-item label="线别" prop="line">
          <el-input v-model="form.line" placeholder="请输入线别" />
        </el-form-item>
        <el-form-item label="班别" prop="shift">
          <el-input v-model="form.shift" placeholder="请输入班别" />
        </el-form-item>
        <el-form-item label="工单号" prop="workOrderNo">
          <el-input v-model="form.workOrderNo" placeholder="请输入工单号" />
        </el-form-item>
        <el-form-item label="物料号" prop="materialCode">
          <el-input v-model="form.materialCode" placeholder="请输入物料号" />
        </el-form-item>
        <el-form-item label="旧料号" prop="oldMaterialCode">
          <el-input v-model="form.oldMaterialCode" placeholder="请输入旧料号" />
        </el-form-item>
        <el-form-item label="物料描述" prop="materialName">
          <el-input v-model="form.materialName" placeholder="请输入物料描述" />
        </el-form-item>
        <el-form-item label="计划数量" prop="planQty">
          <el-input v-model="form.planQty" placeholder="请输入计划数量" />
        </el-form-item>
        <el-form-item label="标准产能" prop="standardCapacity">
          <el-input v-model="form.standardCapacity" placeholder="请输入标准产能" />
        </el-form-item>
        <el-form-item label="理论工时" prop="theoryTime">
          <el-input v-model="form.theoryTime" placeholder="请输入理论工时" />
        </el-form-item>
        <el-form-item label="实际工时" prop="actualTime">
          <el-input v-model="form.actualTime" placeholder="请输入实际工时" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button :loading="buttonLoading" type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="SprayWorkOrderPlanDetail" lang="ts">
import { useRoute } from 'vue-router';
import { addSprayWorkOrderPlanDetail, delSprayWorkOrderPlanDetail, getSprayWorkOrderPlanDetail, listSprayWorkOrderPlanDetail, updateSprayWorkOrderPlanDetail } from '@/api/mes/sprayWorkOrderPlanDetail';
import { SprayWorkOrderPlanDetailForm, SprayWorkOrderPlanDetailQuery, SprayWorkOrderPlanDetailVO } from '@/api/mes/sprayWorkOrderPlanDetail/types';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const sprayWorkOrderPlanDetailList = ref<SprayWorkOrderPlanDetailVO[]>([]);
const buttonLoading = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref<Array<string | number>>([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const sprayWorkOrderPlanDetailFormRef = ref<ElFormInstance>();

const dialog = reactive<DialogOption>({
  visible: false,
  title: ''
});

const initFormData: SprayWorkOrderPlanDetailForm = {
  id: undefined,
  taskId: undefined,
  reportId: undefined,
  seq: undefined,
  originSeq: undefined,
  planDate: undefined,
  line: undefined,
  shift: undefined,
  workOrderNo: undefined,
  materialCode: undefined,
  oldMaterialCode: undefined,
  materialName: undefined,
  planQty: undefined,
  standardCapacity: undefined,
  theoryTime: undefined,
  actualTime: undefined,
  startTime: undefined,
  endTime: undefined,
  weight: undefined,
  oee: undefined,
  kind: undefined,
  isManual: undefined,
  goodQty: undefined,
  defectQty: undefined,
  calcType: undefined
};
const data = reactive<PageData<SprayWorkOrderPlanDetailForm, SprayWorkOrderPlanDetailQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    taskId: undefined,
    reportId: undefined,
    seq: undefined,
    originSeq: undefined,
    planDate: undefined,
    line: undefined,
    shift: undefined,
    workOrderNo: undefined,
    materialCode: undefined,
    oldMaterialCode: undefined,
    materialName: undefined,
    planQty: undefined,
    standardCapacity: undefined,
    theoryTime: undefined,
    actualTime: undefined,
    startTime: undefined,
    endTime: undefined,
    weight: undefined,
    oee: undefined,
    kind: undefined,
    isManual: undefined,
    goodQty: undefined,
    defectQty: undefined,
    calcType: undefined,
    params: {}
  },
  rules: {
    id: [{ required: true, message: '主键不能为空', trigger: 'blur' }],
    taskId: [{ required: true, message: '任务ID不能为空', trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);
const route = useRoute();

/** 查询涂装工单计划明细列表 */
const getList = async () => {
  loading.value = true;
  const res = await listSprayWorkOrderPlanDetail(queryParams.value);
  sprayWorkOrderPlanDetailList.value = res.rows;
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
  sprayWorkOrderPlanDetailFormRef.value?.resetFields();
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
const handleSelectionChange = (selection: SprayWorkOrderPlanDetailVO[]) => {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
  reset();
  dialog.visible = true;
  dialog.title = '添加涂装工单计划明细';
};

/** 修改按钮操作 */
const handleUpdate = async (row?: SprayWorkOrderPlanDetailVO) => {
  reset();
  const _id = row?.id || ids.value[0];
  const res = await getSprayWorkOrderPlanDetail(_id);
  Object.assign(form.value, res.data);
  dialog.visible = true;
  dialog.title = '修改涂装工单计划明细';
};

/** 提交按钮 */
const submitForm = () => {
  sprayWorkOrderPlanDetailFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      buttonLoading.value = true;
      if (form.value.id) {
        await updateSprayWorkOrderPlanDetail(form.value).finally(() => (buttonLoading.value = false));
      } else {
        await addSprayWorkOrderPlanDetail(form.value).finally(() => (buttonLoading.value = false));
      }
      proxy?.$modal.msgSuccess('操作成功');
      dialog.visible = false;
      await getList();
    }
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: SprayWorkOrderPlanDetailVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm('是否确认删除涂装工单计划明细编号为"' + _ids + '"的数据项？').finally(() => (loading.value = false));
  await delSprayWorkOrderPlanDetail(_ids);
  proxy?.$modal.msgSuccess('删除成功');
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  proxy?.download(
    'mes/sprayWorkOrderPlanDetail/export',
    {
      ...queryParams.value
    },
    `sprayWorkOrderPlanDetail_${new Date().getTime()}.xlsx`
  );
};

onMounted(() => {
  const taskId = route.query.taskId;
  if (taskId) {
    queryParams.value.taskId = String(taskId);
  }
  getList();
});
</script>
