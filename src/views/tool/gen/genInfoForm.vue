<template>
  <el-form ref="genInfoForm" :model="infoForm" :rules="rules" label-width="150px">
    <el-row>
      <el-col :span="12">
        <el-form-item prop="tplCategory">
          <template #label>{{ $t('tool.auto.generateTemplate_4f9819') }}</template>
          <el-select v-model="infoForm.tplCategory" @change="tplSelectChange">
            <el-option :label="$t('tool.gen.singleTableCrud')" value="crud" />
            <el-option :label="$t('tool.gen.treeTableCrud')" value="tree" />
          </el-select>
        </el-form-item>
      </el-col>

      <el-col :span="12">
        <el-form-item prop="packageName">
          <template #label> {{ $t('tool.auto.generatePackagePath_a5c933') }} <el-tooltip :content="$t('tool.auto.underWhichJavaPackage_f4bf57')" placement="top">
              <el-icon><question-filled /></el-icon>
            </el-tooltip>
          </template>
          <el-input v-model="infoForm.packageName" />
        </el-form-item>
      </el-col>

      <el-col :span="12">
        <el-form-item prop="moduleName">
          <template #label> {{ $t('tool.auto.generateModuleName_953d24') }} <el-tooltip :content="$t('tool.auto.canBeUnderstoodAs_7fb102')" placement="top">
              <el-icon><question-filled /></el-icon>
            </el-tooltip>
          </template>
          <el-input v-model="infoForm.moduleName" />
        </el-form-item>
      </el-col>

      <el-col :span="12">
        <el-form-item prop="businessName">
          <template #label> {{ $t('tool.auto.generateBusinessName_514175') }} <el-tooltip :content="$t('tool.auto.canBeUnderstoodAs_1692bb')" placement="top">
              <el-icon><question-filled /></el-icon>
            </el-tooltip>
          </template>
          <el-input v-model="infoForm.businessName" />
        </el-form-item>
      </el-col>

      <el-col :span="12">
        <el-form-item prop="functionName">
          <template #label> {{ $t('tool.auto.generateFunctionName_174354') }} <el-tooltip :content="$t('tool.auto.usedAsAClass_af1166')" placement="top">
              <el-icon><question-filled /></el-icon>
            </el-tooltip>
          </template>
          <el-input v-model="infoForm.functionName" />
        </el-form-item>
      </el-col>

      <el-col :span="12">
        <el-form-item>
          <template #label>
            {{ $t('common.label.parentMenu') }}
            <el-tooltip :content="$t('tool.auto.assignToASpecific_b3988b')" placement="top">
              <el-icon><question-filled /></el-icon>
            </el-tooltip>
          </template>
          <el-tree-select
            v-model="infoForm.parentMenuId"
            :data="menuOptions"
            :props="{ value: 'menuId', label: menuTreeLabel, children: 'children' } as any"
            value-key="menuId"
            node-key="menuId"
            :placeholder="$t('common.label.selectParentMenu')"
            check-strictly
            filterable
            clearable
            highlight-current
          />
        </el-form-item>
      </el-col>

    </el-row>

    <template v-if="info.tplCategory == 'tree'">
      <h4 class="form-header">{{ $t('tool.auto.additionalInformation_d5f4cb') }}</h4>
      <el-row v-show="info.tplCategory == 'tree'">
        <el-col :span="12">
          <el-form-item>
            <template #label> {{ $t('tool.auto.treeCodeField_93db66') }} <el-tooltip :content="$t('tool.auto.theNameOfThe_f4499d')" placement="top">
                <el-icon><question-filled /></el-icon>
              </el-tooltip>
            </template>
            <el-select v-model="infoForm.treeCode" :placeholder="$t('common.label.select')">
              <el-option
                v-for="(column, index) in info.columns"
                :key="index"
                :label="column.columnName + '：' + column.columnComment"
                :value="column.columnName"
              ></el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item>
            <template #label> {{ $t('tool.auto.treeParentCodeField_118c7d') }} <el-tooltip :content="$t('tool.auto.theNameOfThe_861728')" placement="top">
                <el-icon><question-filled /></el-icon>
              </el-tooltip>
            </template>
            <el-select v-model="infoForm.treeParentCode" :placeholder="$t('common.label.select')">
              <el-option
                v-for="(column, index) in infoForm.columns"
                :key="index"
                :label="column.columnName + '：' + column.columnComment"
                :value="column.columnName"
              ></el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item>
            <template #label> {{ $t('tool.auto.treeNameField_3479b2') }} <el-tooltip :content="$t('tool.auto.displayNameFieldName_f592f9')" placement="top">
                <el-icon><question-filled /></el-icon>
              </el-tooltip>
            </template>
            <el-select v-model="infoForm.treeName" :placeholder="$t('common.label.select')">
              <el-option
                v-for="(column, index) in info.columns"
                :key="index"
                :label="column.columnName + '：' + column.columnComment"
                :value="column.columnName"
              ></el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
    </template>

    <template v-if="info.tplCategory == 'sub'">
      <h4 class="form-header">{{ $t('tool.auto.associatedInformation_4872a8') }}</h4>
      <el-row>
        <el-col :span="12">
          <el-form-item>
            <template #label> {{ $t('tool.auto.tableNameOfThe_899940') }} <el-tooltip :content="$t('tool.auto.tableNameOfThe_62b018')" placement="top">
                <el-icon><question-filled /></el-icon>
              </el-tooltip>
            </template>
            <el-select v-model="infoForm.subTableName" :placeholder="$t('common.label.select')" @change="subSelectChange">
              <el-option v-for="(t, index) in table" :key="index" :label="t.tableName + '：' + t.tableComment" :value="t.tableName"></el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item>
            <template #label> {{ $t('tool.auto.foreignKeyNameAssociated_243c76') }} <el-tooltip :content="$t('tool.auto.foreignKeyNameAssociated_432ac9')" placement="top">
                <el-icon><question-filled /></el-icon>
              </el-tooltip>
            </template>
            <el-select v-model="infoForm.subTableFkName" :placeholder="$t('common.label.select')">
              <el-option
                v-for="(column, index) in subColumns"
                :key="index"
                :label="column.columnName + '：' + column.columnComment"
                :value="column.columnName"
              ></el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
    </template>
  </el-form>
</template>

<script setup lang="ts">
import { validationMessage, menuTreeLabel } from '@/utils/i18n';
import { listMenu } from '@/api/system/menu';
import { propTypes } from '@/utils/propTypes';

interface MenuOptionsType {
  menuId: number | string;
  menuName: string;
  children?: MenuOptionsType[];
}
const { proxy } = getCurrentInstance();

const subColumns = ref<any>([]);
const menuOptions = ref<Array<MenuOptionsType>>([]);

const props = defineProps({
  info: propTypes.any.isRequired,
  tables: propTypes.any.isRequired
});

const infoForm = computed(() => props.info);

const table = computed(() => props.tables);

// 表单校验
const rules = ref({
  tplCategory: [{ required: true, message: validationMessage('common.validation.selectGenerationTemplate'), trigger: 'blur' }],
  packageName: [{ required: true, message: validationMessage('common.validation.enterGeneratedPackagePath'), trigger: 'blur' }],
  moduleName: [{ required: true, message: validationMessage('common.validation.enterGeneratedModuleName'), trigger: 'blur' }],
  businessName: [{ required: true, message: validationMessage('common.validation.enterGeneratedBusinessName'), trigger: 'blur' }],
  functionName: [{ required: true, message: validationMessage('common.validation.enterGeneratedFunctionName'), trigger: 'blur' }]
});
const subSelectChange = () => {
  infoForm.value.subTableFkName = '';
};
const tplSelectChange = (value: string) => {
  if (value !== 'sub') {
    infoForm.value.subTableName = '';
    infoForm.value.subTableFkName = '';
  }
};
const setSubTableColumns = (value: string) => {
  table.value.forEach((item: any) => {
    const name = item.tableName;
    if (value === name) {
      subColumns.value = item.columns;
      return;
    }
  });
};

/** 查询菜单下拉树结构 */
const getMenuTreeselect = async () => {
  const res = await listMenu();
  const data = proxy?.handleTree<MenuOptionsType>(res.data, 'menuId');

  if (data) {
    menuOptions.value = data;
  }
};

watch(
  () => props.info.subTableName,
  (val) => {
    setSubTableColumns(val);
  }
);

onMounted(() => {
  getMenuTreeselect();
});
</script>
