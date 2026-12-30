<template>
  <div class="p-2 special-issue-page">
    <el-card shadow="never" class="page-card">
      <template #header>
        <div class="page-header">
          <div>
            <h2 class="page-title">{{ $t('wms.workOrderSpecialIssue.specialOrderMaterialRequests') }}</h2>
            <p class="page-subtitle">{{ $t('wms.workOrderSpecialIssue.confirmTheOperatorSelectASpecialOrderClassifyMaterialsRequestStagingAndPostThe261Issue') }}</p>
          </div>
          <el-tag v-if="ui.workOrder" type="primary" effect="light">{{ ui.workOrder.workOrderNo }}</el-tag>
        </div>
      </template>
      <div class="zp-panel">
        <el-steps :active="ui.stepsActive" finish-status="success" align-center class="workbench-steps">
          <el-step :title="$t('wms.common.confirmOperator')" :description="ui.demandUserStepDesc" />
          <el-step :title="$t('wms.common.selectOrderAndMaterials')" :description="$t('wms.workOrderSpecialIssue.selectAnOrderAddMaterialsCheckStockAndConfirmClassification')" />
          <el-step :title="$t('wms.common.warehouseClassification')" :description="$t('wms.common.groupByWarehouseCodeOfTheAssignedLocation')" />
          <el-step :title="$t('wms.common.processTasks')" :description="$t('wms.common.useTaskCardsToIssueMaterialsOrTrackPreparationAndShortages')" />
        </el-steps>

        <!-- 结果提示（全局） -->
        <div v-if="ui.resultMessage" class="result-alert">
          <el-alert show-icon :type="ui.resultStatus ? 'success' : 'error'" :closable="false">
            <template #icon><Bell /></template>
            <span>{{ ui.resultMessage }}</span>
          </el-alert>
        </div>

        <!-- 第 1 步：确认操作人员 -->
        <div v-if="ui.activeStep === 0" class="step-body demand-user-step">
          <el-card shadow="never" class="demand-user-card">
            <div class="workflow-action-bar demand-user-heading">
              <span class="demand-user-icon"
                ><el-icon><UserFilled /></el-icon
              ></span>
              <div>
                <div class="demand-user-title">{{ $t('wms.workOrderSpecialIssue.confirmOperatorForThisIssue') }}</div>
                <div class="demand-user-desc">{{ $t('wms.workOrderSpecialIssue.thisOperatorWillBeAssignedToRequestsIssueTasksAndProgressTracking') }}</div>
              </div>
            </div>
            <el-form label-width="96px" class="demand-user-form">
              <el-form-item :label="$t('common.label.operator')">
                <el-radio-group v-model="ui.demandUserMode" @change="ui.onDemandUserModeChange">
                  <el-radio-button value="self">{{ $t('wms.auto.i_0567ed') }}{{ ui.currentUserDisplay || '-' }}）</el-radio-button>
                  <el-radio-button value="other">{{ $t('wms.common.otherStaff') }}</el-radio-button>
                </el-radio-group>
              </el-form-item>
              <el-form-item v-if="ui.demandUserMode === 'other'" :label="$t('wms.common.otherStaff')">
                <el-select v-model="ui.otherUserCode" :placeholder="$t('wms.common.selectAnotherOperator')" filterable clearable style="width: 320px">
                  <el-option v-for="dict in ui.otherUserOptions" :key="dict.value" :label="dict.label" :value="dict.value" />
                </el-select>
              </el-form-item>
            </el-form>
            <div class="demand-user-actions">
              <el-button type="primary" class="primary-step-button" @click="ui.confirmDemandUser">
                {{ $t('wms.common.confirmOperator') }}
                <el-icon><ArrowRight /></el-icon>
              </el-button>
            </div>
          </el-card>
        </div>

        <!-- 第 2 步：选择工单与备料 -->
        <div v-if="ui.activeStep === 1" class="step-body adaptive-step prep-step">
          <div class="workflow-action-bar">
            <div class="prep-action-summary">
              <el-button link class="back-button" @click="ui.goToDemandUserStep"
                ><el-icon><ArrowLeft /></el-icon>{{ $t('wms.common.previousStep') }}</el-button
              >
              <span class="prep-action-divider"></span>
              <div>
                <div class="prep-action-title">{{ $t('wms.workOrderSpecialIssue.selectOrderAndCompleteTheIssueList') }}</div>
                <div class="prep-action-desc">
                  <template v-if="ui.workOrder">{{ $t('common.label.currentWorkOrder') }} {{ ui.workOrder.workOrderNo }}{{ $t('wms.auto.materialRequisitionList_94e09f') }} {{ ui.pickLines.length }} {{ $t('common.label.records') }}</template>
                  <template v-else>{{ $t('wms.workOrderSpecialIssue.selectASpecialOrderBeforeAddingMaterials') }}</template>
                </div>
              </div>
            </div>
            <div class="prep-action-buttons">
              <el-button :type="ui.workOrder ? undefined : 'primary'" @click="ui.showOrderDialog = true"
                ><el-icon><Plus /></el-icon>{{ ui.workOrder ? $t('wms.auto.replaceWorkOrder_df7129') : $t('wms.auto.selectWorkOrder_7a8fe2') }}</el-button
              >
              <el-button type="success" plain :disabled="!ui.canGenerate" :loading="ui.checkingInventory" @click="() => ui.handleCheckInventory()">{{ $t('wms.workOrderSpecialIssue.checkStock') }}</el-button>
              <el-button type="primary" class="primary-workflow-button" :disabled="!ui.canGenerate" :loading="ui.classifyLoading" @click="ui.confirmClassify"
                ><el-icon><Sort /></el-icon>{{ $t('wms.common.confirmPreparationAndClassify') }}</el-button
              >
            </div>
          </div>

          <div v-if="ui.workOrder" class="work-order-meta">
            <span class="meta-item"
              ><span>{{ $t('common.fields.workOrderNumber') }}</span><strong>{{ ui.workOrder.workOrderNo }}</strong></span
            >
            <span class="meta-item"
              ><span>{{ $t('common.fields.productItemNumber') }}</span><strong>{{ ui.workOrder.item || '-' }}</strong></span
            >
            <span class="meta-item meta-item-wide"
              ><span>{{ $t('common.fields.productDescription') }}</span><strong>{{ ui.workOrder.itemDesc || '-' }}</strong></span
            >
            <span class="meta-item"
              ><span>{{ $t('common.fields.plannedQuantity') }}</span><strong>{{ ui.formatQty(ui.workOrder.plannedQty) }} {{ ui.workOrder.unit }}</strong></span
            >
          </div>

          <!-- 手动添加物料 -->
          <div v-if="ui.workOrder" class="material-entry-panel">
            <div class="material-entry-title">
              <el-icon><Box /></el-icon><span>{{ $t('wms.workOrderSpecialIssue.addMaterialToIssue') }}</span>
            </div>
            <div class="material-add-row">
              <HistoryInput v-model="ui.materialCode" :config="ui.materialCodeConfig" :placeholder="$t('common.message.enter', { field: $t('common.fields.materialCode') })" class="material-input" @keydown.enter.prevent="ui.handleAddByMaterial">
                <template #append><el-button icon="Search" @click="showItemDialog" /></template>
              </HistoryInput>
              <el-input-number v-model="ui.requiredQty" :min="0" :precision="3" :step="1" controls-position="right" :placeholder="$t('common.fields.requiredQuantity')" class="quantity-input" @keydown.enter.prevent="ui.handleAddByMaterial" />
              <el-button type="primary" :loading="ui.loadingAdd" :disabled="!ui.canAddMaterial" @click="ui.handleAddByMaterial">{{ $t('wms.common.addToList') }}</el-button>
            </div>
          </div>

          <!-- 清单工具栏 -->
          <div class="list-toolbar">
            <div class="list-heading">
              <span class="list-title">{{ $t('wms.workOrderSpecialIssue.materialIssueList') }}</span><el-tag type="info" effect="plain">{{ ui.pickLines.length }} {{ $t('common.label.records') }}</el-tag>
            </div>
            <div class="list-actions">
              <el-button type="danger" plain :disabled="!ui.pickLines.length" @click="ui.clearPickLines">{{ $t('wms.common.clearManifest') }}</el-button>
            </div>
          </div>

          <!-- 领料清单表格 -->
          <el-table :data="ui.pickLines" border stripe height="100%" class="pick-table" :empty-text="$t('wms.workOrderSpecialIssue.selectTheOrderEnterTheMaterialCodeAndQuantityThenAddToTheList')">
            <el-table-column type="index" :label="$t('common.fields.sequenceNumber')" width="56" align="center" />
            <el-table-column :label="$t('wms.common.inventory')" width="52" align="center">
              <template #default="{ row }">
                <inventory-status :material="row" />
              </template>
            </el-table-column>
            <el-table-column prop="componentMaterial" :label="$t('common.fields.materialCode')" min-width="120" />
            <el-table-column prop="componentDesc" :label="$t('common.fields.materialDescription')" min-width="150" show-overflow-tooltip />
            <el-table-column :label="$t('common.fields.currentPreparationQuantity')" min-width="160">
              <template #default="{ row, $index }">
                <issue-qty-dual-input :row="row" :max-issue-qty="999999999" @change="(val: number) => ui.updatePickQty($index, val)" @unit-change="(altUnit: string) => ui.updatePickUnit($index, altUnit)" />
              </template>
            </el-table-column>
            <el-table-column :label="$t('common.label.availableStock')" width="90" align="right">
              <template #default="{ row }">{{ ui.formatQty(row.availableQty) }}</template>
            </el-table-column>
            <el-table-column :label="$t('wms.common.kitCompletionRate')" width="120" align="center">
              <template #default="{ row }">
                <kit-rate-indicator :material="row" />
              </template>
            </el-table-column>
            <el-table-column :label="$t('wms.common.recommendationDetails')" min-width="300">
              <template #default="{ row, $index }">
                <template v-if="ui.getRecommendItems(row, $index).length">
                  <div v-for="(pick, lineIndex) in ui.getRecommendItems(row, $index)" :key="lineIndex" class="recommend-pick-row" :class="{ 'is-other-line': pick.isOtherLine }" :title="pick.isOtherLine ? $t('wms.auto.otherLineSideWarehouses_fe9740') : undefined">
                    <span class="pick-loc" :title="pick.location">{{ pick.location }}</span>
                    <dict-tag class="pick-inventory-type" :options="ui.wmsInventorySpecialFlag" :value="pick.specialInventoryFlag" />
                    <span class="pick-qty">{{ formatQtyWithUnit(pick.qty, pick.unit) }}</span>
                  </div>
                </template>
                <span v-else class="text-muted">{{ $t('wms.common.noRecommendations') }}</span>
              </template>
            </el-table-column>
            <el-table-column :label="$t('common.fields.inventoryInformation')" width="160">
              <template #default="{ row }">
                <el-button type="primary" link @click="ui.openLocationRecommend(row)">{{ $t('wms.common.systemRecommendation') }}</el-button>
                <el-button type="primary" link @click="ui.openLocationQuery(row)">{{ $t('wms.common.checkInventory') }}</el-button>
              </template>
            </el-table-column>
            <el-table-column :label="$t('common.label.operations')" width="70" align="center" fixed="right">
              <template #default="{ $index }">
                <el-button type="danger" link @click="ui.removePickLine($index)">{{ $t('common.label.remove') }}</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <!-- 第 3 步：确认备料并分类 -->
        <div v-if="ui.activeStep === 2" class="step-body adaptive-step">
          <div class="workflow-action-bar">
            <div class="prep-action-summary">
              <el-button link class="back-button" @click="ui.goBackToPrepStep"
                ><el-icon><ArrowLeft /></el-icon>{{ $t('wms.common.previousStep') }}</el-button
              >
              <span class="prep-action-divider"></span>
              <div>
                <div class="prep-action-title">{{ $t('wms.common.confirmWarehouseClassification') }}</div>
                <div class="prep-action-desc">{{ $t('wms.auto.automatedWarehouse_34fd68') }} {{ ui.autoMaterialRows.length }} {{ $t('wms.auto.itemSLineSide_d9d669') }} {{ ui.lineMaterialRows.length }} {{ $t('wms.auto.itemSFlatWarehouse_0d6695') }} {{ ui.flatMaterialRows.length }} {{ $t('wms.auto.itemSMaterialShortage_df7c5e') }} {{ ui.shortageMaterialRows.length }} {{ $t('common.label.records') }}</div>
              </div>
            </div>
            <div class="prep-action-buttons">
              <el-tag type="info" effect="plain">{{ $t('common.label.total') }} {{ ui.classifiedMaterialRows.length }} {{ $t('common.label.records') }}</el-tag>
              <el-button type="primary" class="primary-workflow-button" :disabled="!ui.classifiedMaterialRows.length" :loading="ui.generating" @click="ui.openTargetLocationDialog"
                ><el-icon><MagicStick /></el-icon>{{ $t('wms.common.generateMaterialRequests') }}</el-button
              >
            </div>
          </div>
          <classified-material-table :rows="classifiedDisplayRows" read-only />
        </div>

        <!-- 第 4 步：执行任务 -->
        <div v-if="ui.activeStep === 3" class="step-body adaptive-step">
          <div v-if="ui.generatedDemand" class="execution-module">
            <div class="workflow-action-bar execution-overview">
              <span class="execution-section-label"
                ><el-icon><Tickets /></el-icon>{{ $t('wms.common.requestSummary') }}</span
              >
              <div class="plan-meta">
                <span class="plan-meta-item"
                  ><span>{{ $t('common.fields.demandNumber') }}</span><strong>{{ ui.generatedDemand.demandNo }}</strong></span
                >
                <span class="plan-meta-item"
                  ><span>{{ $t('wms.common.orderCount') }}</span><strong>{{ ui.generatedDemand.workOrderCount }} {{ $t('common.label.items') }}</strong></span
                >
                <span class="plan-meta-item"
                  ><span>{{ $t('wms.common.shortageLines') }}</span><strong>{{ executionShortageCount }} {{ $t('common.label.records') }}</strong></span
                >
                <span class="plan-meta-item"
                  ><span>{{ $t('wms.common.kitCompletionRate') }}</span><strong>{{ ui.formatKitRate(ui.generatedDemand.kitRate) }}%</strong></span
                >
              </div>
              <div class="execution-header-actions">
                <el-tag v-if="ui.taskExecutionFinished" type="success">{{ $t('wms.common.tasksSubmitted') }}</el-tag>
                <el-button v-if="ui.generatedDemand.issueId && !ui.taskExecutionFinished" type="primary" size="small" @click="ui.goToMaterialIssue">{{ $t('wms.common.issueMaterials') }}</el-button>
                <el-button type="primary" class="next-round-button" @click="ui.startNewIssue"
                  ><el-icon><RefreshRight /></el-icon>{{ $t('wms.workOrderSpecialIssue.startNextIssue') }}</el-button
                >
              </div>
            </div>
            <div v-if="ui.hasWarehouse261Tasks && !ui.taskExecutionFinished" class="execution-operation-row">
              <span class="warehouse261-label">{{ $t('wms.common.post261Issue') }}</span>
              <el-button v-if="ui.prep261AutoRows.length" type="success" size="small" :loading="ui.submittingAuto" @click="ui.submitAutoIssue">{{ $t('wms.common.automatedWarehouse261Posting') }}{{ ui.prep261AutoRows.length }}{{ $t('common.label.recordsLabel') }}</el-button>
              <el-button v-if="ui.prep261LineRows.length" type="warning" size="small" :loading="ui.submittingLine" @click="ui.submitLineIssue">{{ $t('wms.common.lineSideStockAwaiting261Issue') }}{{ ui.prep261LineRows.length }}{{ $t('common.label.recordsLabel') }}</el-button>
              <el-button v-if="ui.canSubmitCombined261" type="primary" size="small" :loading="ui.submittingCombined" @click="ui.submitCombinedIssue">{{ $t('wms.common.automatedAndLineSideStockCombined261Issue') }}{{ ui.combined261RowCount }}{{ $t('common.label.recordsLabel') }}</el-button>
            </div>
            <prep-demand-execution-table :rows="ui.prepDisplayRows" />
          </div>
          <el-empty v-else :description="$t('wms.common.createAMaterialRequestInThePreviousStep')" />
        </div>

        <!-- 旧版分卡展示保留为不可渲染模板，便于业务字段兼容 -->
        <div v-if="false" class="step-body">
          <div class="step-toolbar">
            <el-button v-if="ui.generatedDemand && !ui.taskExecutionFinished" type="primary" @click="ui.startNewIssue">{{ $t('wms.workOrderSpecialIssue.continueIssuing') }}</el-button>
          </div>
          <el-result v-if="ui.taskExecutionFinished" icon="success" :title="$t('wms.workOrderSpecialIssue.preparationTasksSubmitted')" :sub-title="$t('wms.auto.theFlatWarehouseAnd_4821c8')" class="task-finish-result">
            <template #extra>
              <el-button type="primary" @click="ui.startNewIssue">{{ $t('wms.common.startNextPreparation') }}</el-button>
            </template>
          </el-result>
          <el-descriptions v-if="ui.generatedDemand" :column="4" border size="small" class="plan-summary">
            <el-descriptions-item :label="$t('common.fields.demandNumber')">{{ ui.generatedDemand.demandNo }}</el-descriptions-item>
            <el-descriptions-item :label="$t('wms.common.orderCount')">{{ ui.generatedDemand.workOrderCount }} {{ $t('common.label.items') }}</el-descriptions-item>
            <el-descriptions-item :label="$t('wms.common.shortageLines')">{{ ui.shortageMaterialRows.length }} {{ $t('common.label.records') }}</el-descriptions-item>
            <el-descriptions-item :label="$t('wms.common.kitCompletionRate')">{{ ui.formatKitRate(ui.generatedDemand.kitRate) }}%</el-descriptions-item>
          </el-descriptions>
          <div v-if="ui.generatedDemand && ui.hasWarehouse261Tasks && !ui.taskExecutionFinished" class="warehouse261-toolbar">
            <span class="warehouse261-label">{{ $t('wms.common.post261Issue') }}</span>
            <el-button v-if="ui.prep261AutoRows.length" type="success" :loading="ui.submittingAuto" @click="ui.submitAutoIssue">{{ $t('wms.common.automatedWarehouse261Posting') }}{{ ui.prep261AutoRows.length }}{{ $t('common.label.recordsLabel') }}</el-button>
            <el-button v-if="ui.prep261LineRows.length" type="warning" :loading="ui.submittingLine" @click="ui.submitLineIssue">{{ $t('wms.common.lineSideStockAwaiting261Issue') }}{{ ui.prep261LineRows.length }}{{ $t('common.label.recordsLabel') }}</el-button>
            <el-button v-if="ui.canSubmitCombined261" type="primary" :loading="ui.submittingCombined" @click="ui.submitCombinedIssue">{{ $t('wms.common.automatedAndLineSideStockCombined261Issue') }}{{ ui.combined261RowCount }}{{ $t('common.label.recordsLabel') }}</el-button>
          </div>
          <el-row v-if="ui.generatedDemand" :gutter="16" class="task-cards">
            <el-col v-if="ui.prep261AutoDisplayRows.length" :span="12" class="task-col">
              <el-card shadow="never" class="task-card section-card">
                <template #header>
                  <div class="section-header">
                    <span>{{ $t('wms.common.automatedWarehouse261Issue') }}</span>
                    <el-tag v-if="ui.prep261AutoRows.length" type="warning" size="small">{{ $t('common.label.pendingExecution') }}</el-tag>
                    <el-tag v-else type="success" size="small">{{ $t('common.message.completed') }}</el-tag>
                    <el-tag type="info" size="small">{{ ui.prep261AutoDisplayRows.length }} {{ $t('common.label.records') }}</el-tag>
                  </div>
                </template>
                <div class="task-card-body">
                  <el-table :data="ui.prep261AutoDisplayRows" border size="small" max-height="280">
                    <el-table-column prop="workOrderNo" :label="$t('common.fields.workOrderNumber')" min-width="100" />
                    <el-table-column prop="materialCode" :label="$t('common.fields.materialCode')" min-width="100" />
                    <el-table-column :label="$t('common.fields.currentPreparationQuantity')" min-width="110" align="right">
                      <template #default="{ row }">{{ formatPrepQtyWithUnit(row) }}</template>
                    </el-table-column>
                    <el-table-column :label="$t('wms.common.warehouseType')" width="90">
                      <template #default="{ row }">{{ row.warehouseCode || '-' }}</template>
                    </el-table-column>
                    <el-table-column :label="$t('common.fields.location')" min-width="100">
                      <template #default="{ row }">{{ row.locationCode || '-' }}</template>
                    </el-table-column>
                    <el-table-column :label="$t('common.label.status')" width="88" align="center">
                      <template #default="{ row }">
                        <el-tag :type="lineStatusTag(row.lineStatus)" size="small">{{ lineStatusLabel(row.lineStatus) }}</el-tag>
                      </template>
                    </el-table-column>
                    <prep-demand-location-source-column show-remark :rows="ui.prep261AutoDisplayRows" />
                  </el-table>
                </div>
              </el-card>
            </el-col>
            <el-col v-if="ui.prep261LineDisplayRows.length" :span="12" class="task-col">
              <el-card shadow="never" class="task-card section-card">
                <template #header>
                  <div class="section-header">
                    <span>{{ $t('wms.common.lineSideWarehouseAwaiting261Issue') }}</span>
                    <el-tag v-if="ui.prep261LineRows.length" type="warning" size="small">{{ $t('common.label.pendingExecution') }}</el-tag>
                    <el-tag v-else type="success" size="small">{{ $t('common.message.completed') }}</el-tag>
                    <el-tag type="info" size="small">{{ ui.prep261LineDisplayRows.length }} {{ $t('common.label.records') }}</el-tag>
                  </div>
                </template>
                <div class="task-card-body">
                  <el-table :data="ui.prep261LineDisplayRows" border size="small" max-height="280">
                    <el-table-column prop="workOrderNo" :label="$t('common.fields.workOrderNumber')" min-width="100" />
                    <el-table-column prop="materialCode" :label="$t('common.fields.materialCode')" min-width="100" />
                    <el-table-column :label="$t('common.fields.currentPreparationQuantity')" min-width="110" align="right">
                      <template #default="{ row }">{{ formatPrepQtyWithUnit(row) }}</template>
                    </el-table-column>
                    <el-table-column :label="$t('wms.common.warehouseType')" width="90">
                      <template #default="{ row }">{{ row.warehouseCode || '-' }}</template>
                    </el-table-column>
                    <el-table-column :label="$t('common.fields.location')" min-width="100">
                      <template #default="{ row }">{{ row.locationCode || '-' }}</template>
                    </el-table-column>
                    <el-table-column :label="$t('common.label.status')" width="88" align="center">
                      <template #default="{ row }">
                        <el-tag :type="lineStatusTag(row.lineStatus)" size="small">{{ lineStatusLabel(row.lineStatus) }}</el-tag>
                      </template>
                    </el-table-column>
                    <prep-demand-location-source-column show-remark :rows="ui.prep261LineDisplayRows" />
                  </el-table>
                </div>
              </el-card>
            </el-col>
            <el-col v-if="ui.flatMaterialRows.length" :span="12" class="task-col section-col-bottom">
              <el-card shadow="never" class="task-card section-card">
                <template #header>
                  <div class="section-header task-card-header">
                    <span>{{ $t('wms.workOrderSpecialIssue.floorWarehouseStagingRequest') }}</span>
                    <div class="task-header-actions">
                      <el-tag type="info" size="small">{{ $t('wms.workOrderSpecialIssue.includedInPreparationPlan') }}</el-tag>
                      <el-button type="primary" size="small" link @click="ui.openPlanDetail">{{ $t('wms.workOrderSpecialIssue.viewPreparationList') }}</el-button>
                      <el-tag type="primary" size="small">{{ ui.flatMaterialRows.length }} {{ $t('common.label.records') }}</el-tag>
                    </div>
                  </div>
                </template>
                <div class="task-card-body">
                  <el-table :data="ui.flatMaterialRows" border size="small" max-height="280">
                    <el-table-column prop="workOrderNo" :label="$t('common.fields.workOrderNumber')" min-width="100" />
                    <el-table-column prop="materialCode" :label="$t('common.fields.materialCode')" min-width="100" />
                    <el-table-column prop="materialDesc" :label="$t('common.fields.materialDescription')" min-width="150" show-overflow-tooltip />
                    <el-table-column :label="$t('common.fields.currentPreparationQuantity')" min-width="110" align="right">
                      <template #default="{ row }">{{ ui.formatClassifiedPrepQty(row) }}</template>
                    </el-table-column>
                    <el-table-column :label="$t('wms.common.recommendedLocation')" min-width="100">
                      <template #default="{ row }">{{ row.recommendedLocation || '-' }}</template>
                    </el-table-column>
                    <prep-demand-location-source-column show-remark :rows="ui.flatMaterialRows" />
                    <el-table-column :label="$t('wms.workOrderSpecialIssue.requestedDestination')" min-width="140">
                      <template #default="{ row }">{{ row.targetDemandLocationCode || '-' }}</template>
                    </el-table-column>
                  </el-table>
                </div>
              </el-card>
            </el-col>
            <el-col v-if="ui.shortageMaterialRows.length" :span="12" class="task-col section-col-bottom">
              <el-card shadow="never" class="task-card section-card">
                <template #header>
                  <div class="section-header task-card-header">
                    <span>{{ $t('wms.common.shortage') }}</span>
                    <div class="task-header-actions">
                      <el-tag type="info" size="small">{{ $t('wms.workOrderSpecialIssue.includedInPreparationPlan') }}</el-tag>
                      <el-button type="primary" size="small" link @click="ui.openPlanDetail">{{ $t('wms.workOrderSpecialIssue.viewPreparationList') }}</el-button>
                      <el-tag type="danger" size="small">{{ ui.shortageMaterialRows.length }} {{ $t('common.label.records') }}</el-tag>
                    </div>
                  </div>
                </template>
                <div class="task-card-body">
                  <el-table :data="ui.shortageMaterialRows" border size="small" max-height="280">
                    <el-table-column prop="workOrderNo" :label="$t('common.fields.workOrderNumber')" min-width="100" />
                    <el-table-column prop="materialCode" :label="$t('common.fields.materialCode')" min-width="100" />
                    <el-table-column prop="materialDesc" :label="$t('common.fields.materialDescription')" min-width="150" show-overflow-tooltip />
                    <el-table-column :label="$t('common.fields.stockType')" width="100" align="center">
                      <template #default="{ row }">
                        <dict-tag :options="ui.wmsInventorySpecialFlag" :value="resolveDemandRowInventoryFlag(row)" />
                      </template>
                    </el-table-column>
                    <el-table-column :label="$t('common.fields.currentPreparationQuantity')" min-width="110" align="right">
                      <template #default="{ row }">{{ ui.formatClassifiedPrepQty(row) }}</template>
                    </el-table-column>
                  </el-table>
                </div>
              </el-card>
            </el-col>
          </el-row>
          <el-collapse v-if="ui.generatedDemand && ui.showPlanDetail" v-model="ui.planDetailOpen" class="plan-detail-collapse">
            <el-collapse-item :title="$t('wms.workOrderSpecialIssue.viewPreparationList')" name="plan">
              <prep-demand-plan-view :demand="ui.generatedDemand" :location-hints="ui.prepLocationHints" :issue-line-hints="ui.prepIssueLineHints" @refresh="ui.reloadGeneratedDemand" @go-issue="ui.goToMaterialIssue" />
            </el-collapse-item>
          </el-collapse>
          <el-empty v-else-if="!ui.generatedDemand" :description="$t('wms.workOrderSpecialIssue.finishPreparationAndClassificationBeforeCreatingThePlan')" :image-size="72" />
        </div>

        <!-- 工单选择对话框 -->
        <work-order-selection-dialog v-model="ui.showOrderDialog" :selected-orders="ui.dialogSelectedOrders" :show-bom-action="false" :status-list="ui.workOrderStatusList" :single-select="true" @confirm="ui.handleOrderSelection" />

        <!-- 目标库位对话框 -->
        <target-demand-location-dialog v-model="ui.targetLocationVisible" :user-name="ui.materialUserCode" :submitting="ui.generating" @confirm="ui.handleGeneratePrepDemand" />

        <!-- 系统推荐 / 查库存 对话框 -->
        <LocationDetailDialog v-model="ui.showLocationDialog" :material="ui.selectedMaterial" :work-order-no="ui.workOrder?.workOrderNo" :mode="ui.locationDialogMode" :peer-reserved-inventory-qty="0" :peer-location-picks="[]" :base-location-rows="ui.locationDialogMode === 'recommend' ? ui.selectedMaterial?.checkInventoryRecommendedLocations : undefined" :allow-shortage-confirm="false" @confirm="ui.onLocationConfirm" />

        <!-- 物料选择对话框 -->
        <ItemDialog ref="itemDialogRef" @item-select-call-back="itemSelectCallBack" />

        <!-- 发料单抽屉 -->
        <issue-process-drawer v-model="ui.issueDrawerVisible" :issue-id="ui.currentIssueId" />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { translateMessage } from '@/utils/i18n';
import { computed, getCurrentInstance, nextTick, reactive, ref, toRefs, watch } from 'vue';
import { ArrowLeft, ArrowRight, Bell, Box, MagicStick, Plus, RefreshRight, Sort, Tickets, UserFilled } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { HttpStatus } from '@/enums/RespEnum';
import type { HistoryConfig } from '@/types/history';
import { useUserStore } from '@/store/modules/user';
import { formatQty, formatQtyWithUnit } from '@/utils/ruoyi';
import { classifyWorkOrders, generateAllocation, getPrepDemand, PREP_DEMAND_TYPE_NORMAL, listItem, checkSpecialIssueInventory } from '@/api/wms/workOrderSpecialIssue';
import { normalizePrepDemand } from '@/api/wms/workOrderPrepDemand/index';
import { applyIssueUnitSelection, buildAutoPrepDemandItems, buildFlatPrepDemandItems, buildLinePrepDemandItems, findIssueLineForDemandDetail, flattenClassifiedMaterials, formatDemandDetailPrepQty, getBomRecommendInfoItems, isClassifiedShortageRow, issueQtyToInventoryQty, normalizeInventoryCheckMaterialCode, refreshBomRowRecommendations, resolveDemandRowInventoryFlag, resolveInventoryCheckMaterialKey, resolvePrepDemandTargetLocationFromItems } from '@/api/wms/allocation/index';
import type { AllocationGenerateResult, BomIssueRow, MaterialDemandDetailRow, MaterialLocationRow, WorkOrderBomVO, WorkOrderMaterialIssueLine, WorkOrderVO } from '@/api/wms/allocation/types';
import { buildPrepLocationRecIssueOutBoList, isIssuablePrepLocationRecRow, isPrepWarehouse261DisplayRow, lineStatusLabel, lineStatusTag, prepLocationRecIssueOut } from '@/api/wms/issueTask';
import { flattenPrepDemandDisplayRows, formatPrepQtyWithUnit } from '@/api/wms/workOrderPrepDemand/index';
import type { PrepDemandDisplayRow } from '@/api/wms/workOrderPrepDemand/types';
import type { ItemQuery, ItemVO } from '@/api/wms/item/types';
import type { PrepDemandLineItem } from '@/api/wms/workOrderPrepDemand/types';
import type { WorkOrderPrepDemandVO } from '@/api/wms/workOrderPrepDemand/types';
import type { TargetDemandLocationSelection } from '@/views/wms/allocation/components/TargetDemandLocationDialog.vue';
import LocationDetailDialog, { type LocationDialogMode } from '@/views/wms/allocation/components/LocationDetailDialog.vue';
import HistoryInput from '@/components/HistoryInput/index.vue';
import WorkOrderSelectionDialog from '@/views/wms/workOrder/components/WorkOrderSelectionDialog.vue';
import TargetDemandLocationDialog from '@/views/wms/allocation/components/TargetDemandLocationDialog.vue';
import ClassifiedMaterialTable from '@/views/wms/allocation/components/ClassifiedMaterialTable.vue';
import PrepDemandExecutionTable from '@/views/wms/allocation/components/PrepDemandExecutionTable.vue';
import PrepDemandPlanView from '@/views/wms/allocation/components/PrepDemandPlanView.vue';
import PrepDemandLocationSourceColumn from '@/views/wms/allocation/components/PrepDemandLocationSourceColumn.vue';
import IssueProcessDrawer from '@/views/wms/materialIssue/components/IssueProcessDrawer.vue';
import IssueQtyDualInput from '@/views/wms/allocation/components/IssueQtyDualInput.vue';
import InventoryStatus from '@/views/wms/allocation/components/InventoryStatus.vue';
import KitRateIndicator from '@/views/wms/allocation/components/KitRateIndicator.vue';
import ItemDialog from '@/views/wms/item/components/itemDialog.vue';

// ==================== 领域辅助方法 ====================
/** 特殊工单领料行（普通领料，无需超领原因） */
type SpecialIssueLine = BomIssueRow & {
  componentDesc?: string;
};

function padWorkOrderNo(workOrderNo: string): string {
  const value = String(workOrderNo || '').trim();
  if (!value) return '';
  if (/^\d+$/.test(value) && value.length < 12) {
    return value.padStart(12, '0');
  }
  return value;
}

function isSpecialIssueLineReady(row: SpecialIssueLine): boolean {
  return Number(row.issueQty ?? 0) > 0;
}

function resolveRequiredInventoryQty(row: SpecialIssueLine): number {
  return issueQtyToInventoryQty(Number(row.issueQty ?? 0), row.conversionRatio);
}

function sumLocationRecommendedQty(locations?: Array<{ recommendedQty?: number | string }>): number {
  if (!locations?.length) return 0;
  return locations.reduce((sum, loc) => sum + Number(loc.recommendedQty ?? 0), 0);
}

function resolveCoverInventoryQty(row: SpecialIssueLine): number {
  const manualQty = sumLocationRecommendedQty(row.manualLocationSelections);
  if (manualQty > 0) return manualQty;
  const fifoQty = sumLocationRecommendedQty(row.fifoRecommendedLocations);
  if (fifoQty > 0) return fifoQty;
  const checkQty = sumLocationRecommendedQty(row.checkInventoryRecommendedLocations);
  if (checkQty > 0) return checkQty;
  return Number(row.effectiveAvailableQty ?? row.materialPoolQty ?? row.availableQty ?? 0);
}

function resolvePickLine(materialCode: string, rows: SpecialIssueLine[]): SpecialIssueLine | undefined {
  const code = normalizeInventoryCheckMaterialCode(materialCode);
  if (!code) return undefined;
  return rows.find((row) => {
    if (!isSpecialIssueLineReady(row)) return false;
    const rowCode = normalizeInventoryCheckMaterialCode(row.componentMaterial);
    if (!rowCode) return false;
    return rowCode === code || resolveInventoryCheckMaterialKey(rowCode, [code]) === code || resolveInventoryCheckMaterialKey(code, [rowCode]) === rowCode;
  });
}

/** 领料仅能领取现有库存：检查发料数量是否被库存/库位分配覆盖 */
function validateSpecialInventorySufficient(rows: SpecialIssueLine[]): string | null {
  const insufficient = rows
    .filter((row) => isSpecialIssueLineReady(row))
    .filter((row) => {
      const required = resolveRequiredInventoryQty(row);
      if (required <= 0) return false;
      return resolveCoverInventoryQty(row) < required;
    })
    .map((row) => row.componentMaterial);
  if (!insufficient.length) return null;
  return `物料 ${[...new Set(insufficient)].join('、')} 库存不足，无法生成领料备料计划`;
}

function validateSpecialClassifiedOrder(order: WorkOrderVO, rows?: SpecialIssueLine[]): string | null {
  const shortageDetails = (order.materialDemandDetails || []).filter((line) => isClassifiedShortageRow(line));
  if (!shortageDetails.length) return null;
  const insufficient = shortageDetails.filter((detail) => {
    const materialCode = String(detail.materialCode || '').trim();
    if (!materialCode) return true;
    if (!rows?.length) return true;
    const pickLine = resolvePickLine(materialCode, rows);
    if (!pickLine) return true;
    const required = resolveRequiredInventoryQty(pickLine);
    if (required <= 0) return false;
    return resolveCoverInventoryQty(pickLine) < required;
  });
  if (!insufficient.length) return null;
  const codes = [...new Set(insufficient.map((line) => line.materialCode).filter(Boolean))].join('、');
  return `物料 ${codes} 库存不足，无法生成领料备料计划`;
}

function mapRowToIssueLine(row: SpecialIssueLine): WorkOrderMaterialIssueLine {
  return {
    bomLineId: row.id,
    reserveNo: row.reserveNo,
    reserveItemNo: row.reserveItemNo,
    materialCode: row.componentMaterial,
    issueQty: Number(row.issueQty ?? 0),
    issueUnit: row.unit,
    conversionRatio: row.conversionRatio,
    manualLocationSelections: row.manualLocationSelections,
    fifoRecommendedLocations: row.fifoRecommendedLocations,
    otherLineWarehouseLocations: row.otherLineWarehouseLocations,
    locationOverrideReason: row.locationOverrideReason,
    salesOrderNo: row.salesOrderNo,
    salesOrderItem: row.salesOrderItem,
    specialInventoryFlag: row.specialInventoryFlag
  };
}

function buildWorkOrderFromSpecialIssueLines(workOrder: WorkOrderVO, rows: SpecialIssueLine[]): WorkOrderVO {
  const materialIssues = rows.filter((row) => isSpecialIssueLineReady(row)).map((row) => mapRowToIssueLine(row));
  return {
    ...workOrder,
    materialIssues,
    materialDemandDetails: [],
    warehouseRoute: undefined,
    recommendedWarehouses: []
  };
}

async function classifySpecialIssueWorkOrder(workOrder: WorkOrderVO): Promise<WorkOrderVO> {
  const result = await classifyWorkOrders([workOrder]);
  return result.orders[0] ?? workOrder;
}

function buildSpecialPrepItems(order: WorkOrderVO): PrepDemandLineItem[] {
  const orders = [order];
  const baseItems = [...buildAutoPrepDemandItems(orders), ...buildLinePrepDemandItems(orders), ...buildFlatPrepDemandItems(orders)];
  const itemMap = new Map<string, PrepDemandLineItem>();

  baseItems.forEach((item) => {
    const key = [item.workOrderNo, item.materialCode, item.warehouseRoute ?? '', item.lineType ?? 'LOCATION', item.warehouseCode ?? '', item.locationCode ?? '', String(item.bomLineId ?? ''), item.reserveNo ?? '', item.reserveItemNo ?? ''].join('|');
    const prev = itemMap.get(key);
    if (!prev) {
      itemMap.set(key, item);
      return;
    }
    itemMap.set(key, {
      ...prev,
      prepQty: Number(prev.prepQty ?? 0) + Number(item.prepQty ?? 0)
    });
  });

  return [...itemMap.values()];
}

/** 按料号精确查询物料主数据，不存在时返回 null */
async function resolveMaterialByCode(code: string): Promise<ItemVO | null> {
  const matCode = String(code || '').trim();
  if (!matCode) return null;
  const response = await listItem({ item: matCode, pageNum: 1, pageSize: 50 } as ItemQuery);
  if (response.code !== 200) {
    throw new Error(response.msg || translateMessage('wms.auto.failedToQueryMaterials_7b3382'));
  }
  const normalized = matCode.toUpperCase();
  const rows = (response.rows || []) as ItemVO[];
  return (
    rows.find(
      (row) =>
        String(row.item || '')
          .trim()
          .toUpperCase() === normalized
    ) || null
  );
}

type DemandUserMode = 'self' | 'other';

// ==================== 特殊工单领料逻辑 ====================
function useZpIssue() {
  const userStore = useUserStore();
  const { proxy } = getCurrentInstance() as ComponentInternalInstance;
  const { wms_material_user, wms_inventory_special_flag } = toRefs<any>(proxy?.useDict('wms_material_user', 'wms_inventory_special_flag'));

  // ==================== 需求人状态 ====================
  const demandUserMode = ref<DemandUserMode>('self');
  const otherUserCode = ref('');
  const materialUserCode = ref('');
  const materialUserLabel = ref('');

  const materialUserOptions = computed(() => (wms_material_user.value || []) as DictDataOption[]);
  const currentUserDisplay = computed(() => userStore.nickname || userStore.name || '');

  const resolveSelfDictOption = (): DictDataOption | undefined => {
    const userName = String(userStore.name || '').trim();
    if (!userName) return undefined;
    return materialUserOptions.value.find((d) => String(d.value) === userName);
  };

  const otherUserOptions = computed(() => {
    const userName = String(userStore.name || '').trim();
    if (!userName) return materialUserOptions.value;
    return materialUserOptions.value.filter((d) => String(d.value) !== userName);
  });

  const applyDemandUserSelection = (): boolean => {
    if (demandUserMode.value === 'self') {
      const userName = String(userStore.name || '').trim();
      if (!userName) return false;
      materialUserCode.value = userName;
      const self = resolveSelfDictOption();
      materialUserLabel.value = self?.label || userStore.nickname || userName;
      return true;
    }
    const code = String(otherUserCode.value || '').trim();
    if (!code) return false;
    const hit = materialUserOptions.value.find((d) => String(d.value) === code);
    materialUserCode.value = code;
    materialUserLabel.value = hit?.label || code;
    return true;
  };

  const onDemandUserModeChange = () => {
    if (demandUserMode.value === 'self') {
      applyDemandUserSelection();
      return;
    }
    materialUserCode.value = '';
    materialUserLabel.value = '';
  };

  watch(
    materialUserOptions,
    () => {
      if (demandUserMode.value === 'self') {
        applyDemandUserSelection();
      }
    },
    { immediate: true }
  );

  // ==================== 工单与物料状态 ====================
  const showOrderDialog = ref(false);
  const dialogSelectedOrders = ref<WorkOrderVO[]>([]);
  const workOrderNo = ref('');
  const materialCode = ref('');
  const materialUnit = ref('');
  const requiredQty = ref(0);
  const workOrder = ref<WorkOrderVO | null>(null);
  const pickLines = ref<SpecialIssueLine[]>([]);
  const loadingAdd = ref(false);
  const generating = ref(false);
  const checkingInventory = ref(false);
  const targetLocationVisible = ref(false);
  const classifiedOrder = ref<WorkOrderVO | null>(null);
  const generatedDemand = ref<WorkOrderPrepDemandVO | null>(null);
  const resultMessage = ref('');
  const resultStatus = ref(false);
  const selectedMaterial = ref<WorkOrderBomVO | null>(null);
  const locationDialogMode = ref<LocationDialogMode>('recommend');
  const showLocationDialog = ref(false);
  const classifyLoading = ref(false);
  // 多步向导
  const activeStep = ref(0);
  const stepsActive = computed(() => (activeStep.value >= 3 ? 3 : activeStep.value));
  const demandUserStepDesc = computed(() => (materialUserCode.value ? `操作人员：${materialUserLabel.value}` : '请选择本人或其他操作人员'));

  // ==================== 执行任务状态 ====================
  const taskExecutionFinished = ref(false);
  const submittingAuto = ref(false);
  const submittingLine = ref(false);
  const submittingCombined = ref(false);
  const prepDisplayRows = ref<PrepDemandDisplayRow[]>([]);
  const movementType = ref('261');
  const currentDemandId = ref<number | null>(null);
  const issueDrawerVisible = ref(false);
  const currentIssueId = ref<number | string | null>(null);
  const showPlanDetail = ref(false);
  const planDetailOpen = ref<string[]>([]);

  // 仅展示 RELEASABLE 与 CRTD 状态的工单
  const workOrderStatusList = ['RELEASABLE', 'CRTD'];

  const materialCodeConfig: HistoryConfig = {
    key: 'materialCode',
    storage: 'indexedDB',
    maxSize: 10,
    page: 'workOrderSpecialIssue',
    autoSave: true,
    component: {
      showDropdown: true,
      showTime: false,
      showDelete: true,
      dropdownMaxHeight: '300px'
    }
  };

  // ==================== 工单选择 ====================
  const handleOrderSelection = async (orders: WorkOrderVO[]) => {
    showOrderDialog.value = false;
    if (!orders.length) return;
    const order = orders[0];
    if (orders.length > 1) {
      ElMessage.warning(translateMessage('wms.workOrderSpecialIssue.specialOrdersAllowOneWorkOrderFirstSelected'));
    }
    clearAll();
    workOrderNo.value = order.workOrderNo;
    workOrder.value = order;
  };

  // ==================== 计算属性 ====================
  const canAddMaterial = computed(() => !!workOrder.value && Number(requiredQty.value) > 0 && !!materialCode.value?.trim());

  const canGenerate = computed(() => {
    if (!workOrder.value) return false;
    return pickLines.value.some((row) => isSpecialIssueLineReady(row));
  });

  // ==================== 分类结果（确认备料并分类） ====================
  const classifiedMaterialRows = computed(() => {
    const rows = flattenClassifiedMaterials(classifiedOrder.value ? [classifiedOrder.value] : []);
    // 领料清单内的物料描述回填到分类行，供第 3 步展示
    const descMap = new Map<string, string>();
    pickLines.value.forEach((line) => {
      const code = normalizeInventoryCheckMaterialCode(line.componentMaterial);
      if (code && line.componentDesc) descMap.set(code, line.componentDesc);
    });
    return rows.map((row) => ({
      ...row,
      materialDesc: descMap.get(normalizeInventoryCheckMaterialCode(row.materialCode)) ?? ''
    }));
  });
  const autoMaterialRows = computed(() => classifiedMaterialRows.value.filter((r) => r.warehouseRoute === 'AUTO'));
  const lineMaterialRows = computed(() => classifiedMaterialRows.value.filter((r) => r.warehouseRoute === 'LINE'));
  const flatMaterialRows = computed(() => classifiedMaterialRows.value.filter((r) => r.warehouseRoute === 'FLAT'));
  const shortageMaterialRows = computed(() => classifiedMaterialRows.value.filter(isClassifiedShortageRow));

  // ==================== 执行任务（261 扣料） ====================
  const prep261AutoDisplayRows = computed(() => prepDisplayRows.value.filter((r) => isPrepWarehouse261DisplayRow(r, 'AUTO')));
  const prep261LineDisplayRows = computed(() => prepDisplayRows.value.filter((r) => isPrepWarehouse261DisplayRow(r, 'LINE')));
  const prep261AutoRows = computed(() => prep261AutoDisplayRows.value.filter(isIssuablePrepLocationRecRow));
  const prep261LineRows = computed(() => prep261LineDisplayRows.value.filter(isIssuablePrepLocationRecRow));
  const prepLocationHints = computed(() => [...flatMaterialRows.value, ...shortageMaterialRows.value]);
  const prepIssueLineHints = computed(() => {
    const lines: Array<WorkOrderMaterialIssueLine & { workOrderNo: string }> = [];
    classifiedOrder.value?.materialIssues?.forEach((line) => {
      if (Number(line.issueQty) > 0) lines.push({ ...line, workOrderNo: classifiedOrder.value!.workOrderNo });
    });
    return lines;
  });
  const hasWarehouse261Tasks = computed(() => prep261AutoRows.value.length > 0 || prep261LineRows.value.length > 0);
  const canSubmitCombined261 = computed(() => prep261AutoRows.value.length > 0 && prep261LineRows.value.length > 0);
  const combined261RowCount = computed(() => prep261AutoRows.value.length + prep261LineRows.value.length);
  const formatKitRate = (rate?: number) => {
    const n = Number(rate ?? 0);
    return (n > 1 ? n : n * 100).toFixed(1);
  };

  const formatClassifiedPrepQty = (row: any) => {
    const issueLine = row?.workOrderNo && classifiedOrder.value ? findIssueLineForDemandDetail(classifiedOrder.value, row) : undefined;
    return formatDemandDetailPrepQty(row, issueLine);
  };

  /** 列表内推荐明细（与系统推荐弹窗同源，含 checkInventory 推荐库位） */
  const getRecommendItems = (row: SpecialIssueLine, index: number) => getBomRecommendInfoItems(row, pickLines.value, index);

  // ==================== 工具方法 ====================

  const clearAll = () => {
    pickLines.value = [];
    classifiedOrder.value = null;
    generatedDemand.value = null;
    resultMessage.value = '';
    resultStatus.value = false;
    workOrderNo.value = '';
    materialCode.value = '';
    requiredQty.value = 0;
    workOrder.value = null;
  };

  // ==================== 物料添加 ====================
  const handleAddByMaterial = async () => {
    const woNo = padWorkOrderNo(workOrderNo.value);
    const matCode = String(materialCode.value || '').trim();
    const qty = Number(requiredQty.value) || 0;
    if (!woNo) {
      resultStatus.value = false;
      resultMessage.value = '请先选择工单';
      return;
    }
    if (!matCode) {
      resultStatus.value = false;
      resultMessage.value = '请输入料号';
      return;
    }
    if (qty <= 0) {
      resultStatus.value = false;
      resultMessage.value = '请输入需求数量';
      return;
    }

    // 校验料号是否存在于物料主数据
    let item: ItemVO | null = null;
    loadingAdd.value = true;
    try {
      item = await resolveMaterialByCode(matCode);
    } catch (error) {
      resultStatus.value = false;
      resultMessage.value = (error as Error)?.message || '校验料号失败';
      return;
    } finally {
      loadingAdd.value = false;
    }
    if (!item) {
      resultStatus.value = false;
      resultMessage.value = `料号 ${matCode} 不存在，请确认后重新输入`;
      return;
    }

    const existingIndex = pickLines.value.findIndex((row) => row.componentMaterial === matCode);
    if (existingIndex >= 0) {
      pickLines.value[existingIndex] = { ...pickLines.value[existingIndex], issueQty: qty };
    } else {
      pickLines.value.push({
        componentMaterial: matCode,
        componentDesc: item.itemDesc,
        componentQty: 0,
        issueQty: qty,
        unit: item.unit || materialUnit.value || undefined,
        workOrderNo: woNo
      });
    }
    classifiedOrder.value = null;
    generatedDemand.value = null;
    materialCode.value = '';
    requiredQty.value = 0;
    resultMessage.value = '';
    void handleCheckInventory(true);
  };

  // ==================== 库位选择（系统推荐 / 查库存） ====================
  const openLocationRecommend = (row: SpecialIssueLine) => {
    if (Number(row.issueQty ?? 0) <= 0) {
      ElMessage.warning(translateMessage('wms.common.enterCurrentPreparationQuantity'));
      return;
    }
    selectedMaterial.value = row as unknown as WorkOrderBomVO;
    locationDialogMode.value = 'recommend';
    showLocationDialog.value = true;
  };

  const openLocationQuery = (row: SpecialIssueLine) => {
    selectedMaterial.value = row as unknown as WorkOrderBomVO;
    locationDialogMode.value = 'query';
    showLocationDialog.value = true;
  };

  const onLocationConfirm = (payload: { material: WorkOrderBomVO | null; locations: MaterialLocationRow[]; recommendedLocations: MaterialLocationRow[]; demandInventoryQty?: number; overrideReason?: string }) => {
    if (!payload.material) return;
    const matCode = String(payload.material.componentMaterial || '').trim();
    const woNo = String(payload.material.workOrderNo || '').trim();
    const idx = pickLines.value.findIndex((r) => String(r.componentMaterial || '').trim() === matCode && String(r.workOrderNo || '').trim() === woNo);
    if (idx < 0) return;
    const current = pickLines.value[idx];
    const normalizedLocations = payload.locations
      .filter((loc) => Number(loc.recommendedQty ?? 0) > 0)
      .map((loc, locIndex) => ({
        ...loc,
        rowKey: String(loc.rowKey || `loc_${locIndex}`),
        recommendedQty: Number(loc.recommendedQty ?? 0)
      }));
    const normalizedRecommended = payload.recommendedLocations
      ?.filter((loc) => Number(loc.recommendedQty ?? 0) > 0)
      .map((loc, locIndex) => ({
        ...loc,
        rowKey: String(loc.rowKey || `rec_${locIndex}`),
        recommendedQty: Number(loc.recommendedQty ?? 0)
      }));
    pickLines.value[idx] = {
      ...current,
      manualLocationSelections: normalizedLocations.length ? normalizedLocations : undefined,
      fifoRecommendedLocations: normalizedLocations.length ? (normalizedRecommended?.length ? normalizedRecommended : current.fifoRecommendedLocations) : undefined,
      locationOverrideReason: payload.overrideReason || (normalizedLocations.length ? current.locationOverrideReason : undefined)
    };
    classifiedOrder.value = null;
    ElMessage.success(translateMessage('wms.workOrderSpecialIssue.locationSelectionSaved'));
  };

  // ==================== 库存检查 ====================
  /** 批量检查已填数量的物料库存，回写可用量/状态并分类工单 */
  const handleCheckInventory = async (silent = false) => {
    if (!applyDemandUserSelection()) {
      if (!silent) ElMessage.warning(translateMessage('wms.common.selectRequesterFirst'));
      return;
    }
    if (!canGenerate.value) {
      if (!silent) ElMessage.warning(translateMessage('wms.workOrderSpecialIssue.enterIssueQuantityBeforeCheckingStock'));
      return;
    }
    checkingInventory.value = true;
    if (!silent) resultMessage.value = '';
    try {
      pickLines.value = (await checkSpecialIssueInventory(pickLines.value, materialUserCode.value)) as SpecialIssueLine[];
      const inventoryError = validateSpecialInventorySufficient(pickLines.value);
      if (inventoryError) {
        if (!silent) {
          resultStatus.value = false;
          resultMessage.value = inventoryError;
        }
        classifiedOrder.value = null;
        return;
      }
      if (workOrder.value) {
        const classified = await classifySpecialIssueWorkOrder(buildWorkOrderFromSpecialIssueLines(workOrder.value, pickLines.value));
        const classifiedError = validateSpecialClassifiedOrder(classified, pickLines.value);
        if (classifiedError) {
          if (!silent) {
            resultStatus.value = false;
            resultMessage.value = classifiedError;
          }
          classifiedOrder.value = null;
          return;
        }
        classifiedOrder.value = classified;
      }
      if (!silent) {
        resultStatus.value = true;
        resultMessage.value = '库存检查完成，可点击「查库存」调整库位后生成备料计划';
      }
    } catch (error) {
      if (!silent) {
        resultStatus.value = false;
        resultMessage.value = (error as Error)?.message || '库存检查失败';
      }
    } finally {
      checkingInventory.value = false;
    }
  };

  // ==================== 向导步骤切换 ====================
  const confirmDemandUser = () => {
    if (!applyDemandUserSelection()) {
      ElMessage.warning(translateMessage('wms.workOrderSpecialIssue.selectRequester'));
      return;
    }
    activeStep.value = 1;
  };

  const goToDemandUserStep = () => {
    activeStep.value = 0;
  };

  const goBackToPrepStep = () => {
    classifiedOrder.value = null;
    activeStep.value = 1;
  };

  // ==================== 确认备料并分类 ====================
  const confirmClassify = async () => {
    if (!workOrder.value) {
      ElMessage.warning(translateMessage('wms.common.selectAWorkOrderFirst'));
      return;
    }
    if (!applyDemandUserSelection()) {
      ElMessage.warning(translateMessage('wms.common.selectRequesterFirst'));
      return;
    }
    if (!canGenerate.value) {
      ElMessage.warning(translateMessage('wms.workOrderSpecialIssue.addMaterialAndEnterIssueQuantity'));
      return;
    }
    classifyLoading.value = true;
    try {
      if (!classifiedOrder.value) {
        await handleCheckInventory();
      }
      if (!classifiedOrder.value) return;
      activeStep.value = 2;
    } finally {
      classifyLoading.value = false;
    }
  };

  // ==================== 生成备料计划 ====================
  const openTargetLocationDialog = async () => {
    if (!workOrder.value) {
      ElMessage.warning(translateMessage('wms.common.selectAWorkOrderFirst'));
      return;
    }
    if (!canGenerate.value) {
      ElMessage.warning(translateMessage('wms.workOrderSpecialIssue.addMaterialAndEnterIssueQuantity'));
      return;
    }
    if (!classifiedOrder.value) {
      await confirmClassify();
      return;
    }
    targetLocationVisible.value = true;
  };

  const applyTargetDemandLocation = (selection: TargetDemandLocationSelection) => {
    if (!classifiedOrder.value) return;
    const locationCode = String(selection.locationCode || '').trim();
    const warehouseCode = String(selection.warehouseCode || '').trim() || undefined;
    classifiedOrder.value = {
      ...classifiedOrder.value,
      materialDemandDetails: (classifiedOrder.value.materialDemandDetails || []).map((line) => ({
        ...line,
        targetDemandLocationCode: locationCode,
        targetDemandWarehouseCode: warehouseCode
      }))
    };
  };

  const handleGeneratePrepDemand = async (selection: TargetDemandLocationSelection) => {
    if (!workOrder.value || !classifiedOrder.value) return;
    generating.value = true;
    resultMessage.value = '';
    try {
      applyTargetDemandLocation(selection);
      const inventoryError = validateSpecialInventorySufficient(pickLines.value);
      if (inventoryError) {
        resultStatus.value = false;
        resultMessage.value = inventoryError;
        return;
      }
      const classifiedError = validateSpecialClassifiedOrder(classifiedOrder.value);
      if (classifiedError) {
        resultStatus.value = false;
        resultMessage.value = classifiedError;
        return;
      }
      const prepItems = buildSpecialPrepItems(classifiedOrder.value);
      if (!prepItems.length) {
        resultStatus.value = false;
        resultMessage.value = '没有可生成的备料明细，请确认库存充足且库位已分配';
        return;
      }
      const targetDemand = resolvePrepDemandTargetLocationFromItems(prepItems);
      const response = await generateAllocation({
        workOrderNos: [workOrder.value.workOrderNo],
        prepItems,
        isEmergency: false,
        demandType: PREP_DEMAND_TYPE_NORMAL,
        businessType: 'WO_MATERIAL',
        materialUserCode: materialUserCode.value,
        materialUserName: materialUserLabel.value,
        targetDemandLocationCode: targetDemand.targetDemandLocationCode,
        targetDemandWarehouseCode: targetDemand.targetDemandWarehouseCode
      });
      if (response.code !== HttpStatus.SUCCESS) {
        resultStatus.value = false;
        resultMessage.value = response.msg || '生成备料计划失败';
        return;
      }
      const result = response.data as AllocationGenerateResult | undefined;
      if (result?.success === false) {
        resultStatus.value = false;
        resultMessage.value = result.message || '生成备料计划失败';
        return;
      }
      if (!result?.demand?.id) {
        resultStatus.value = false;
        resultMessage.value = '未生成备料需求';
        return;
      }
      targetLocationVisible.value = false;
      generatedDemand.value = normalizePrepDemand(result.demand);
      currentDemandId.value = generatedDemand.value.id;
      currentIssueId.value = generatedDemand.value.issueId ?? null;
      taskExecutionFinished.value = false;
      showPlanDetail.value = false;
      planDetailOpen.value = [];
      resultStatus.value = true;
      activeStep.value = 3;
      reloadPrepDisplayRows();
    } catch (error) {
      resultStatus.value = false;
      resultMessage.value = (error as Error)?.message || '生成备料计划失败';
    } finally {
      generating.value = false;
    }
  };

  const reloadPrepDisplayRows = () => {
    if (!generatedDemand.value) {
      prepDisplayRows.value = [];
      return;
    }
    prepDisplayRows.value = flattenPrepDemandDisplayRows(generatedDemand.value, undefined, prepLocationHints.value, prepIssueLineHints.value);
  };

  const reloadGeneratedDemand = async () => {
    if (!generatedDemand.value?.id) return;
    currentDemandId.value = generatedDemand.value.id;
    const response = await getPrepDemand(generatedDemand.value.id);
    if (response.code === 200 && response.data) {
      generatedDemand.value = response.data;
      currentIssueId.value = response.data.issueId ?? null;
      reloadPrepDisplayRows();
    }
  };

  // ==================== 261 扣料 ====================
  type PrepDemand261Route = 'AUTO' | 'LINE';

  const isConfirmCancelled = (error: unknown) => error === 'cancel' || (error as Error)?.message === 'cancel';

  /** 扣料后从分类中移除已执行仓别（平面仓/缺料继续保留在备料计划中） */
  const removeClassifiedByRoutes = (routes: Array<MaterialDemandDetailRow['warehouseRoute']>) => {
    const routeSet = new Set(routes.filter(Boolean));
    if (!classifiedOrder.value) return;
    const materialDemandDetails = (classifiedOrder.value.materialDemandDetails || []).filter((line) => {
      if (line.lineType === 'SHORTAGE') return !routeSet.has('SHORTAGE');
      return !routeSet.has(line.warehouseRoute);
    });
    if (!materialDemandDetails.length) return;
    classifiedOrder.value = { ...classifiedOrder.value, materialDemandDetails, warehouseRoute: undefined, recommendedWarehouses: [] };
  };

  const submitPrep261Issue = async (routeLabel: string, routes: PrepDemand261Route[]) => {
    if (!generatedDemand.value?.id) {
      resultStatus.value = false;
      resultMessage.value = '请先生成备料需求';
      return;
    }
    resultStatus.value = true;
    resultMessage.value = '';
    const issueOutBoList = buildPrepLocationRecIssueOutBoList(prepDisplayRows.value, routes, { demandId: generatedDemand.value.id, demandNo: generatedDemand.value.demandNo });
    if (!issueOutBoList.length) {
      resultStatus.value = false;
      resultMessage.value = `没有可扣料的${routeLabel}需求`;
      return;
    }
    try {
      await ElMessageBox.confirm(`${translateMessage('wms.auto.willExecute_5f5b32')} ${issueOutBoList.length} ${translateMessage('common.label.records')}${routeLabel}${translateMessage('wms.auto.storageLocationDemandExecution_9ce5d3')} ${movementType.value} ${translateMessage('wms.auto.materialDeductionDoYou_059d74')}`, `${translateMessage('common.fields.confirm')} ${movementType.value} ${translateMessage('wms.auto.materialDeduction_99475a')}`, { type: 'warning' });
      const res = await prepLocationRecIssueOut({ issueOutBoList });
      if (res.code !== HttpStatus.SUCCESS) {
        resultStatus.value = false;
        resultMessage.value = res.msg || `${movementType.value} 扣料失败`;
        return;
      }
      resultStatus.value = true;
      resultMessage.value = res.msg || `${movementType.value} 扣料成功`;
      await reloadGeneratedDemand();
      removeClassifiedByRoutes(routes);
      checkTaskStepCompletion();
    } catch (error) {
      if (!isConfirmCancelled(error)) {
        resultStatus.value = false;
        resultMessage.value = (error as Error)?.message || `${movementType.value} 扣料失败`;
      }
    }
  };

  const submitAutoIssue = async () => {
    submittingAuto.value = true;
    try {
      await submitPrep261Issue('自动仓', ['AUTO']);
    } catch {
      /* cancelled */
    } finally {
      submittingAuto.value = false;
    }
  };

  const submitLineIssue = async () => {
    submittingLine.value = true;
    try {
      await submitPrep261Issue('线边仓', ['LINE']);
    } catch {
      /* cancelled */
    } finally {
      submittingLine.value = false;
    }
  };

  const submitCombinedIssue = async () => {
    if (!generatedDemand.value?.id) {
      resultStatus.value = false;
      resultMessage.value = '请先生成备料需求';
      return;
    }
    resultStatus.value = true;
    resultMessage.value = '';
    const issueOutBoList = buildPrepLocationRecIssueOutBoList(prepDisplayRows.value, ['AUTO', 'LINE'], { demandId: generatedDemand.value.id, demandNo: generatedDemand.value.demandNo });
    if (!issueOutBoList.length) {
      resultStatus.value = false;
      resultMessage.value = '没有可扣料的自动仓或线边仓需求';
      return;
    }
    submittingCombined.value = true;
    try {
      await ElMessageBox.confirm(`${translateMessage('wms.auto.willExecute_5f5b32')} ${issueOutBoList.length} ${translateMessage('wms.auto.combinedExecutionOfAutomated_eb2613')} ${movementType.value} ${translateMessage('wms.auto.materialDeductionDoYou_059d74')}`, `${translateMessage('common.fields.confirm')} ${movementType.value} ${translateMessage('wms.auto.materialDeduction_99475a')}`, { type: 'warning' });
      const res = await prepLocationRecIssueOut({ issueOutBoList });
      if (res.code !== HttpStatus.SUCCESS) {
        resultStatus.value = false;
        resultMessage.value = res.msg || `${movementType.value} 扣料失败`;
        return;
      }
      resultStatus.value = true;
      resultMessage.value = res.msg || `${movementType.value} 扣料成功`;
      await reloadGeneratedDemand();
      removeClassifiedByRoutes(['AUTO', 'LINE']);
      checkTaskStepCompletion();
    } catch (error) {
      if (!isConfirmCancelled(error)) {
        resultStatus.value = false;
        resultMessage.value = (error as Error)?.message || `${movementType.value} 扣料失败`;
      }
    } finally {
      submittingCombined.value = false;
    }
  };

  const checkTaskStepCompletion = () => {
    if (activeStep.value === 3 && generatedDemand.value && !hasWarehouse261Tasks.value) {
      taskExecutionFinished.value = true;
    }
  };

  watch([activeStep, hasWarehouse261Tasks, generatedDemand], () => checkTaskStepCompletion(), { immediate: true });

  const openPlanDetail = () => {
    showPlanDetail.value = true;
    planDetailOpen.value = ['plan'];
  };

  const goToMaterialIssue = () => {
    if (generatedDemand.value?.issueId) {
      currentIssueId.value = generatedDemand.value.issueId;
      issueDrawerVisible.value = true;
    } else ElMessage.info(translateMessage('wms.common.noIssueDocumentLinked'));
  };

  const startNewIssue = async () => {
    clearAll();
    taskExecutionFinished.value = false;
    prepDisplayRows.value = [];
    currentDemandId.value = null;
    showPlanDetail.value = false;
    planDetailOpen.value = [];
    activeStep.value = 0;
    await nextTick();
  };

  // ==================== 行操作 ====================
  const updatePickQty = (index: number, val: number) => {
    const row = pickLines.value[index];
    if (!row) return;
    pickLines.value[index] = { ...row, issueQty: Math.max(0, Number(val) || 0) };
    pickLines.value = refreshBomRowRecommendations(pickLines.value);
    classifiedOrder.value = null;
  };

  const updatePickUnit = (index: number, altUnit: string) => {
    const row = pickLines.value[index];
    if (!row) return;
    pickLines.value[index] = applyIssueUnitSelection(row, altUnit);
    pickLines.value = refreshBomRowRecommendations(pickLines.value);
    classifiedOrder.value = null;
  };

  const removePickLine = (index: number) => {
    pickLines.value.splice(index, 1);
    classifiedOrder.value = null;
  };

  const clearPickLines = () => {
    pickLines.value = [];
    classifiedOrder.value = null;
    generatedDemand.value = null;
    resultMessage.value = '';
  };

  return {
    // 需求人
    demandUserMode,
    otherUserCode,
    materialUserCode,
    materialUserLabel,
    materialUserOptions,
    currentUserDisplay,
    otherUserOptions,
    applyDemandUserSelection,
    onDemandUserModeChange,
    // 工单与物料
    showOrderDialog,
    dialogSelectedOrders,
    workOrderNo,
    materialCode,
    materialUnit,
    requiredQty,
    workOrder,
    pickLines,
    loadingAdd,
    generating,
    checkingInventory,
    targetLocationVisible,
    classifiedOrder,
    generatedDemand,
    resultMessage,
    resultStatus,
    selectedMaterial,
    locationDialogMode,
    showLocationDialog,
    classifyLoading,
    activeStep,
    stepsActive,
    demandUserStepDesc,
    // 执行任务
    taskExecutionFinished,
    submittingAuto,
    submittingLine,
    submittingCombined,
    prepDisplayRows,
    movementType,
    currentDemandId,
    issueDrawerVisible,
    currentIssueId,
    showPlanDetail,
    planDetailOpen,
    wmsInventorySpecialFlag: wms_inventory_special_flag,
    workOrderStatusList,
    materialCodeConfig,
    // 计算与工具
    canAddMaterial,
    canGenerate,
    getRecommendItems,
    formatQty,
    clearAll,
    // 分类结果
    classifiedMaterialRows,
    autoMaterialRows,
    lineMaterialRows,
    flatMaterialRows,
    shortageMaterialRows,
    formatClassifiedPrepQty,
    // 执行任务（261 扣料）
    prep261AutoDisplayRows,
    prep261LineDisplayRows,
    prep261AutoRows,
    prep261LineRows,
    prepLocationHints,
    prepIssueLineHints,
    hasWarehouse261Tasks,
    canSubmitCombined261,
    combined261RowCount,
    formatKitRate,
    // 操作
    confirmDemandUser,
    goToDemandUserStep,
    goBackToPrepStep,
    handleOrderSelection,
    handleAddByMaterial,
    openLocationRecommend,
    openLocationQuery,
    onLocationConfirm,
    handleCheckInventory,
    confirmClassify,
    openTargetLocationDialog,
    handleGeneratePrepDemand,
    reloadGeneratedDemand,
    reloadPrepDisplayRows,
    submitAutoIssue,
    submitLineIssue,
    submitCombinedIssue,
    openPlanDetail,
    goToMaterialIssue,
    startNewIssue,
    updatePickQty,
    updatePickUnit,
    removePickLine,
    clearPickLines
  };
}

const ui = reactive(useZpIssue());

/** 复用仓别分类列表所需的统一展示字段。 */
const classifiedDisplayRows = computed(() =>
  ui.classifiedMaterialRows.map((row) => ({
    ...row,
    prepQtyText: ui.formatClassifiedPrepQty(row)
  }))
);
const executionShortageCount = computed(() => ui.prepDisplayRows.filter((row) => row.warehouseRoute === 'SHORTAGE' || row.lineType === 'SHORTAGE').length);

// ==================== 物料选择弹框 ====================
const itemDialogRef = ref<InstanceType<typeof ItemDialog>>();

const showItemDialog = () => {
  itemDialogRef.value?.openDialog();
  itemDialogRef.value?.handleQuery();
};

const itemSelectCallBack = (record: any) => {
  ui.materialCode = record.item;
  ui.materialUnit = record.unit || '';
};
</script>

<style scoped>
.special-issue-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.workbench-steps {
  margin-bottom: 16px;
}
.step-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.step-toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.demand-user-step {
  max-width: 640px;
  margin: 0 auto;
}
.demand-user-card {
  padding: 8px 4px 4px;
}
.demand-user-form {
  margin-bottom: 8px;
}
.demand-user-card .step-toolbar {
  justify-content: center;
}
.work-order-bar {
  margin-bottom: 12px;
  display: flex;
  align-items: flex-start;
  gap: 12px;
}
.wo-summary {
  flex: 1;
}
.material-add-row {
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.list-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
  flex-wrap: wrap;
}
.list-title {
  font-size: 15px;
  font-weight: 600;
}
.list-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.step-footer-row {
  display: flex;
  justify-content: center;
  margin-top: 12px;
}
.result-alert {
  margin-bottom: 12px;
}
.result-alert :deep(.el-alert) {
  padding: 6px 10px;
}
.result-alert-body {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}
.recommend-pick-row {
  display: grid;
  /* 库位占满剩余空间，库存类型标签与数量按内容自适应 */
  grid-template-columns: minmax(0, 1fr) auto minmax(72px, auto);
  gap: 8px;
  align-items: center;
  font-size: 12px;
  line-height: 1.5;
  color: var(--el-text-color-regular);
}
/* 其他线边仓：整行黄色标识 */
.recommend-pick-row.is-other-line {
  color: var(--el-color-warning);
}
.pick-loc {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.pick-qty {
  text-align: right;
  white-space: nowrap;
}
.pick-inventory-type {
  white-space: nowrap;
}
.text-muted {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}
.classify-tip {
  margin-bottom: 12px;
}
.classify-sections {
  display: flex;
}
.classify-card {
  margin-bottom: 12px;
}
.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
}
.classify-summary {
  margin-right: auto;
  font-size: 13px;
  color: var(--el-text-color-secondary);
}
/* 执行任务 */
.plan-summary {
  margin-bottom: 16px;
}
.warehouse261-toolbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 12px;
  padding: 12px 14px;
  background: var(--el-fill-color-light);
  border-radius: 8px;
  border: 1px solid var(--el-border-color-lighter);
}
.warehouse261-label {
  font-size: 13px;
  font-weight: 600;
  color: var(--el-text-color-secondary);
  margin-right: 4px;
}
.task-cards {
  margin-top: 4px;
}
.section-col-bottom {
  margin-top: 16px;
}
.task-card {
  min-height: 240px;
}
.task-card-header {
  align-items: flex-start;
}
.task-header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.task-finish-result {
  margin-bottom: 8px;
}
.plan-detail-collapse {
  margin-top: 12px;
}

/* 与工单发料工作台保持一致的紧凑、自适应布局 */
.special-issue-page {
  height: calc(100vh - 84px);
  min-height: 0;
  box-sizing: border-box;
  overflow: hidden;
}
.page-card {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}
.page-card :deep(> .el-card__body) {
  display: flex;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.page-title {
  margin: 0;
  color: var(--el-text-color-primary);
  font-size: 18px;
  font-weight: 600;
}
.page-subtitle {
  margin: 4px 0 0;
  color: var(--el-text-color-secondary);
  font-size: 12px;
}
.zp-panel {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  gap: 10px;
}
.workbench-steps {
  flex-shrink: 0;
  margin: 4px 0 10px;
}
.adaptive-step {
  flex: 1;
  min-height: 0;
  overflow: hidden;
}
.adaptive-step :deep(.classified-material-table),
.execution-module :deep(.execution-material-table) {
  flex: 1;
  min-height: 0;
}
.prep-step {
  gap: 10px;
}
.workflow-action-bar {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 14px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;
  background: linear-gradient(135deg, var(--el-fill-color-blank) 0%, var(--el-color-primary-light-9) 100%);
}
.prep-action-summary,
.prep-action-buttons {
  display: flex;
  align-items: center;
}
.prep-action-summary {
  min-width: 0;
  gap: 12px;
}
.prep-action-buttons {
  flex-shrink: 0;
  gap: 8px;
}
.back-button {
  flex-shrink: 0;
  padding: 0;
}
.prep-action-divider {
  width: 1px;
  height: 32px;
  flex-shrink: 0;
  background: var(--el-border-color);
}
.prep-action-title {
  color: var(--el-text-color-primary);
  font-size: 14px;
  font-weight: 600;
  line-height: 22px;
}
.prep-action-desc {
  overflow: hidden;
  color: var(--el-text-color-secondary);
  font-size: 12px;
  line-height: 18px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.demand-user-step {
  width: min(760px, 100%);
  max-width: none;
  margin: 0 auto;
}
.demand-user-card {
  overflow: hidden;
  padding: 0;
  border-radius: 8px;
}
.demand-user-card :deep(> .el-card__body) {
  padding: 0;
}
.demand-user-heading {
  justify-content: flex-start;
  border: 0;
  border-bottom: 1px solid var(--el-border-color-lighter);
  border-radius: 0;
}
.demand-user-icon {
  display: inline-flex;
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  color: var(--el-color-primary);
  font-size: 20px;
  background: var(--el-color-primary-light-8);
}
.demand-user-title {
  color: var(--el-text-color-primary);
  font-size: 14px;
  font-weight: 600;
  line-height: 22px;
}
.demand-user-desc {
  color: var(--el-text-color-secondary);
  font-size: 12px;
  line-height: 18px;
}
.demand-user-form {
  margin-bottom: 0;
  padding: 24px 28px 8px;
}
.demand-user-actions {
  display: flex;
  justify-content: flex-end;
  padding: 0 28px 24px;
}
.primary-workflow-button,
.primary-step-button {
  border: 0;
  font-weight: 600;
  background: linear-gradient(135deg, var(--el-color-primary) 0%, #6b8cff 100%);
  box-shadow: 0 3px 10px rgb(64 158 255 / 22%);
}
.primary-step-button {
  min-width: 156px;
}
.work-order-meta {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 22px;
  padding: 9px 14px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 6px;
  background: var(--el-fill-color-extra-light);
}
.meta-item {
  display: inline-flex;
  min-width: 120px;
  align-items: baseline;
  gap: 6px;
  font-size: 13px;
}
.meta-item > span,
.plan-meta-item > span {
  color: var(--el-text-color-secondary);
}
.meta-item > strong,
.plan-meta-item > strong {
  color: var(--el-text-color-primary);
  font-weight: 600;
}
.meta-item-wide {
  min-width: 260px;
  flex: 1;
}
.material-entry-panel {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 14px;
  padding: 10px 12px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;
}
.material-entry-title {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
}
.material-add-row {
  min-width: 0;
  flex: 1;
  margin: 0;
}
.material-input {
  width: 240px;
}
.quantity-input {
  width: 170px;
}
.list-toolbar {
  flex-shrink: 0;
  margin: 0;
  padding: 2px 2px 0;
}
.list-heading {
  display: flex;
  align-items: center;
  gap: 8px;
}
.pick-table {
  flex: 1;
  min-height: 0;
}
.execution-module {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  gap: 10px;
  padding: 10px 12px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;
}
.execution-overview {
  flex-wrap: wrap;
}
.execution-section-label {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: 6px;
  color: var(--el-color-primary);
  font-size: 13px;
  font-weight: 600;
}
.plan-meta,
.execution-header-actions,
.execution-operation-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}
.plan-meta {
  gap: 8px 20px;
}
.plan-meta-item {
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
  font-size: 13px;
}
.execution-operation-row {
  padding-top: 8px;
  border-top: 1px solid var(--el-border-color-lighter);
}
.next-round-button {
  min-width: 148px;
  height: 34px;
  padding: 0 18px;
  border: 0;
  border-radius: 17px;
  font-weight: 600;
  background: linear-gradient(135deg, var(--el-color-primary) 0%, #6b8cff 100%);
  box-shadow: 0 4px 12px rgb(64 158 255 / 28%);
  transition:
    transform 0.18s ease,
    box-shadow 0.18s ease;
}
.next-round-button:hover,
.next-round-button:focus {
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgb(64 158 255 / 36%);
}
@media (max-width: 1200px) {
  .workflow-action-bar,
  .material-entry-panel {
    align-items: flex-start;
    flex-direction: column;
  }
  .demand-user-heading {
    align-items: center;
    flex-direction: row;
  }
  .prep-action-buttons {
    width: 100%;
    justify-content: flex-end;
  }
}
</style>
