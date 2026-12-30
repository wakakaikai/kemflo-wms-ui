<template>
  <div class="print-container">
    <el-container>
      <!-- 左侧菜单区域 -->
      <el-aside width="320px" class="sidebar">
        <div class="menu-section">
          <!--          <h4>选择打印数据</h4>-->
          <el-tabs v-model="activeTab" class="print-tabs">
            <el-tab-pane :label="$t('wms.auto.contentPrinting_d73da8')" name="content">
              <el-radio-group v-model="currentTemplate" class="template-list">
                <!--                <el-radio value="receiptOrderTemplate">生产入库单模板1(97×84mm)</el-radio>-->
                <!--                <el-radio label="receiptOrderTemplate2">生产入库单模板2(97×84mm)</el-radio>-->
                <el-radio label="receiptOrderTemplate3">{{ $t('wms.auto.productionInboundOrderTemplate_68612b') }}</el-radio>
                <!--                <el-radio value="designA4">工业设计+A4/A5纸</el-radio>-->
                <!--                <el-radio value="qr8060">工业二维码(80×60mm)</el-radio>-->
                <!--                <el-radio value="qr5060">工业二维码(50×60mm)</el-radio>-->
                <!--                <el-radio value="qr3040">工业二维码(30×40mm)</el-radio>-->
              </el-radio-group>
            </el-tab-pane>
            <!--            <el-tab-pane label="Excel模板打印" name="excel">
              <el-radio-group v-model="selectedExcelTemplate" class="template-list">
                <el-radio label="qrExcel">工业二维码.xlsx</el-radio>
                <el-radio label="listExcel">工业列表.xlsx</el-radio>
                <el-radio label="materialExcel">用料清单.xlsx</el-radio>
              </el-radio-group>
            </el-tab-pane>-->
          </el-tabs>
        </div>

        <div class="menu-section">
          <h4>{{ $t('wms.auto.printSettings_f27896') }}</h4>

          <!-- 工单信息输入 -->
          <el-form label-position="top" ref="queryFormRef" :rules="rules" :model="workOrderInfo">
            <!--            <el-form-item label="公司名称" prop="companyName">
              &lt;!&ndash;              <el-input v-model="workOrderInfo.companyName" placeholder="请输入公司名称" />&ndash;&gt;
              <el-select v-model="workOrderInfo.companyName" placeholder="请选择公司名称">
                <el-option v-for="dict in wms_company_name" :key="dict.value" :label="dict.label" :value="dict.value" />
              </el-select>
            </el-form-item>-->
            <el-form-item :label="$t('common.fields.workOrderNumberField')" prop="workOrderNo">
              <el-input ref="workOrderInputRef" v-model="workOrderInfo.workOrderNo" :placeholder="$t('common.message.enter', { field: $t('common.fields.workOrderNumberField') })" @keydown.tab.prevent="keyDownTab" @keydown.enter.prevent="keyDownTab">
                <template #append>
                  <el-button icon="Search" @click="showWorkOrderDialog" />
                </template>
              </el-input>
            </el-form-item>
            <!-- 特殊工单类型：按规则配置选择料号 -->
            <template v-if="showMaterialSelect">
              <el-form-item v-if="materialSourceOptions.length > 1" :label="$t('wms.auto.materialSource_2a07ed')">
                <el-radio-group v-model="materialSource" @change="onMaterialSourceChange">
                  <el-radio v-for="option in materialSourceOptions" :key="option.value" :value="option.value">{{ option.label }}</el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item v-if="materialSource === 'workOrder'" :label="$t('common.label.productNumber')" prop="material" :rules="materialRequiredRule">
                <el-input :model-value="workOrderItemDisplay" readonly :placeholder="$t('wms.common.workOrderHasNoProductNumber')" />
              </el-form-item>
              <el-form-item v-else-if="materialSource === 'bom'" :label="$t('common.label.productNumber')" prop="material" :rules="materialRequiredRule">
                <el-input v-model="selectedBomDisplay" readonly :placeholder="$t('wms.auto.pleaseSelectTheWork_bc83ee')">
                  <template #append>
                    <el-button icon="Search" @click="openBomDialog" />
                  </template>
                </el-input>
              </el-form-item>
              <el-form-item v-else :label="$t('common.label.productNumber')" prop="material" :rules="materialRequiredRule">
                <el-input v-model="workOrderInfo.material" :placeholder="$t('wms.auto.pleaseSelectOrEnter_a6f08a')" clearable @keydown.enter.prevent="resolveManualMaterial">
                  <template #append>
                    <el-button icon="Search" @click="showItemDialog" />
                  </template>
                </el-input>
              </el-form-item>
            </template>
            <el-form-item :label="$t('common.fields.inboundQuantity')" prop="qty">
              <div class="qty-with-unit">
                <el-input-number
                  ref="qtyInputRef"
                  v-model="workOrderInfo.qty"
                  :precision="3"
                  :max="isUnlimitedPrintQty ? undefined : workOrderInfo.plannedQty || undefined"
                  style="width: 100%"
                />
                <span class="qty-unit-text">{{ inboundUnitDisplay }}</span>
              </div>
            </el-form-item>
            <el-form-item :label="$t('wms.auto.barcodeContent_477e37')" prop="sfcContent">
              <el-input v-model="workOrderInfo.sfcContent" :placeholder="$t('wms.auto.pleaseEnterTheBarcode_f1ff28')" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.productionDate')" prop="productDate">
              <el-date-picker
                v-model="workOrderInfo.productDate"
                type="date"
                :placeholder="$t('common.message.choose', { field: $t('common.fields.productionDate') })"
                value-format="YYYY-MM-DD"
                clearable
                :disabled-date="disabledFutureDate"
                style="width: 100%"
              />
            </el-form-item>
            <el-form-item :label="$t('wms.auto.productionLine_f0b423')" prop="productLine">
              <el-input v-model="workOrderInfo.productLine" :placeholder="$t('wms.auto.pleaseEnterTheProduction_2d7038')" />
            </el-form-item>
            <el-form-item v-if="currentTemplate == 'receiptOrderTemplate2'" :label="$t('common.label.actualStart')" prop="actualStartTime">
              <el-date-picker
                v-model="workOrderInfo.actualStartTime"
                type="datetime"
                :placeholder="$t('common.message.choose', { field: $t('common.fields.productionDate') })"
                value-format="YYYY-MM-DD HH:mm:ss"
                clearable
                :disabled-date="disabledFutureDate"
                style="width: 100%"
              />
            </el-form-item>
            <el-form-item v-if="currentTemplate == 'receiptOrderTemplate2'" :label="$t('common.label.actualFinish')" prop="actualEndTime">
              <el-date-picker
                v-model="workOrderInfo.actualEndTime"
                type="datetime"
                :placeholder="$t('common.message.choose', { field: $t('common.fields.productionDate') })"
                value-format="YYYY-MM-DD HH:mm:ss"
                clearable
                :disabled-date="disabledFutureDate"
                style="width: 100%"
              />
            </el-form-item>
            <el-form-item v-if="currentTemplate == 'receiptOrderTemplate'" :label="$t('wms.auto.noteFullCasesPcs_6ff245')" prop="remark">
              <el-input v-model="workOrderInfo.remark" :placeholder="$t('common.message.enter', { field: $t('common.fields.notes') })" />
            </el-form-item>

            <!--            <el-form-item label="操作员">
              <el-input v-model="workOrderInfo.operator" placeholder="请输入操作员" />
            </el-form-item>
            <el-form-item label="检验员">
              <el-input v-model="workOrderInfo.inspector" placeholder="请输入检验员" />
            </el-form-item>-->
          </el-form>
        </div>

<!--        <div class="action-buttons">
          <el-button type="primary" @click="immediatelyPrint" class="print-btn">
            <el-icon><Printer /></el-icon>
            测试打印
          </el-button>
          <el-button @click="handleExportImage" class="export-btn">
            <el-icon><Picture /></el-icon>
            导出图片
          </el-button>
        </div>-->
      </el-aside>

      <!-- 主内容预览区域 -->
      <el-main class="preview-area">
        <div class="preview-container">
          <div class="preview-header">
            <h3>{{ $t('wms.printTemplate.printPreview') }}</h3>
            <div class="preview-controls">
              <div>{{ $t('wms.auto.paperSize_802e5b') }}</div>
              <el-select v-model="paperSize" class="paper-size-select" @change="handlePaperSizeChange">
                <el-option v-for="size in printTemplates" :key="size.value" :label="size.label" :value="size.value" />
              </el-select>
              <div>{{ $t('wms.auto.numberOfSheetsPrinted_2722fa') }}</div>
              <el-input-number v-model="copies" :min="1" :max="copiesMax" :label="$t('wms.auto.numberOfCopiesTo_779444')" class="copies-input" />
            </div>
          </div>

          <div class="preview-content">
            <!-- 生产入库单模板97*84 -->
            <div v-if="currentTemplate === 'receiptOrderTemplate'" :class="['production-receipt', getPaperSizeClass()]" ref="printContent">
              <div class="receipt-header">
                <div class="company-name-container">
                  <!-- <span class="company-name">{{ workOrderInfo.companyName }}</span>-->
                  <span class="company-name">{{ $t('wms.common.semiFinishedAndFinishedGoodsReceipt') }}</span>
                </div>
              </div>
              <hr class="top-hr" />
              <div class="receipt-body">
                <div class="content-section">
                  <!-- 工单号码占一行 -->
                  <div class="info-row full-row">
                    <label>{{ $t('common.fields.workOrderNumberField') }}</label>
                    <span class="work-order-content">
                      <span>{{ workOrderInfo.workOrderNo }}</span>
                      <span class="version-text">V{{ workOrderInfo.version }}</span>
                    </span>
                  </div>
                  <!-- 产品品号占一行 -->
                  <div class="info-row full-row">
                    <label>{{ $t('common.label.productNumber') }}</label>
                    <span>{{ workOrderInfo.material }}</span>
                  </div>
                  <div class="info-row product-description">
                    <label>{{ $t('common.fields.productDescription') }}</label>
                    <span>{{ workOrderInfo.materialDesc }}</span>
                  </div>
                  <!-- 其他字段与二维码同行 -->
                  <div class="info-row-container">
                    <div class="info-column">
                      <div class="info-row">
                        <label>{{ $t('common.fields.inboundQuantity') }}</label>
                        <span>{{ workOrderInfo.qty }} {{ inboundUnitDisplay }}</span>
                        <span>{{ workOrderInfo.remark }}</span>
                      </div>
                      <div class="info-row">
                        <label>{{ $t('common.fields.productionDate') }}</label>
                        <span>{{ workOrderInfo.productDate }}</span>
                      </div>
                      <div class="info-row">
                        <label>{{ $t('wms.common.productionLine') }}</label>
                        <span>{{ workOrderInfo.productLine }}</span>
                      </div>
                      <div class="info-row">
                        <label>{{ $t('wms.auto.operator_239c9a') }}</label>
                        <span>{{ workOrderInfo.operator }}</span>
                      </div>
                      <div class="info-row">
                        <label>{{ $t('wms.auto.inspector_a19589') }}</label>
                        <span>{{ workOrderInfo.inspector }}</span>
                      </div>
                    </div>
                    <div class="qr-section">
                      <div class="qr-info">
                        <p>{{ workOrderInfo.sfcContent }}</p>
                      </div>
                      <canvas ref="qrcodeCanvas"></canvas>
                    </div>
                  </div>
                </div>
              </div>
              <hr class="bottom-hr" />
            </div>

            <!-- 生产入库单模板97*84-2 -->
            <div v-if="currentTemplate === 'receiptOrderTemplate2'" :class="['size9784-2']" ref="printContent">
              <div class="receipt-header">
                <div class="company-name-container">
                  <!-- <span class="company-name">{{ workOrderInfo.companyName }}</span>-->
                  <span class="company-name">{{ $t('wms.common.semiFinishedAndFinishedGoodsReceipt') }}</span>
                  <span>{{ $t('wms.auto.no_dae828') }}{{ workOrderInfo.sequence || 1 }}{{ $t('wms.auto.sheetsTotal_b091dd') }}{{ workOrderInfo.printTotal || 1 }}{{ $t('common.label.sheets') }}</span>
                </div>
              </div>
              <hr class="top-hr" />
              <div class="receipt-body">
                <div class="content-section">
                  <!-- 工单号码 -->
                  <div class="info-row">
                    <label>{{ $t('common.fields.workOrderNumberField') }}</label>
                    <span class="work-order-content">
                      <span class="work-order-main">
                        <span class="work-order-no">{{ workOrderInfo.workOrderNo }}</span>
                        <span class="sfc-content">{{ workOrderInfo.sfcContent }}</span>
                      </span>
                      <span class="version-text">V{{ workOrderInfo.version }}</span>
                    </span>
                  </div>
                  <div class="info-row-container">
                    <div class="info-column">
                      <!-- 客户订单-->
                      <div class="info-row">
                        <label>{{ $t('common.label.customerOrder') }}</label>
                        <span>{{ workOrderInfo.salesOrderNo }}</span>
                      </div>
                      <!-- 订单交货日期-->
                      <div class="info-row">
                        <label>{{ $t('wms.auto.deliveryDate_bdccff') }}</label>
                        <span>{{ parseTime(workOrderInfo.soDeliveryDate, '{y}-{m}-{d}') }}</span>
                      </div>
                      <!-- 工单数量-->
                      <div class="info-row">
                        <label>{{ $t('common.label.orderQuantity') }}</label>
                        <span>{{ Number(workOrderInfo.plannedQty) }}&nbsp;{{ workOrderInfo.unit }}</span>
                      </div>
                      <!-- 产品品号 -->
                      <div class="info-row">
                        <label>{{ $t('common.label.productNumber') }}</label>
                        <span>{{ workOrderInfo.material }}</span>
                      </div>
                    </div>
                    <div class="info-column">
                      <div class="qr-section horizontal-qr">
                        <div class="qr-content-wrapper">
                          <canvas ref="qrcodeCanvas" v-if="workOrderInfo.sfcContent"></canvas>
                          <div v-else style="width: 80px"></div>
                        </div>
                        <!-- 本卡数量等信息 -->
                        <div class="qr-info border-qty">
                          <div style="display: flex; flex-direction: column; justify-content: center; height: 100%">
                            <p style="margin: 0; padding: 0">{{ $t('wms.auto.numberOfCards_8d5a89') }}</p>
                            <p style="margin: 20px 0 0 0; padding: 0">{{ workOrderInfo.qty }} {{ inboundUnitDisplay }}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="info-row product-description">
                    <label>{{ $t('common.fields.productDescription') }}</label>
                    <span>{{ workOrderInfo.materialDesc }}</span>
                  </div>
                  <hr class="split-line" />
                  <!-- 产能信息 -->
                  <div class="info-row-container">
                    <div class="info-column">
                      <div class="info-row">
                        <label>{{ $t('wms.auto.currentProcess_ad3641') }}</label>
                        <span class="span-content-hidden">{{ workOrderInfo.curProcess }}</span>
                      </div>
                      <div class="info-row">
                        <label>{{ $t('wms.common.productionLine') }}</label>
                        <span>{{ workOrderInfo.productLine }}</span>
                      </div>
                      <div class="info-row">
                        <label>{{ $t('common.label.plannedStart') }}</label>
                        <span>{{ parseTime(workOrderInfo.plannedStartDate) }}</span>
                      </div>
                      <div class="info-row">
                        <label>{{ $t('common.label.plannedFinish') }}</label>
                        <span>{{ parseTime(workOrderInfo.plannedEndDate) }}</span>
                      </div>
                    </div>
                    <div class="info-column">
                      <div class="info-row">
                        <label>{{ $t('common.fields.standardCapacity') }}</label>
                        <span class="standard-capacity-main">
                          <span class="standard-capacity">{{ workOrderInfo.standardPersonCapacity ? Number(workOrderInfo.standardPersonCapacity) : '' }}PCS/H</span>
                          <span class="standard-person">{{ workOrderInfo.standardPersonNumber ? Number(workOrderInfo.standardPersonNumber) : '' }}{{ $t('wms.common.people') }}</span>
                        </span>
                      </div>
                      <div class="info-row">
                        <label>{{ $t('common.label.actualCapacity') }}</label>
                        <span>{{ workOrderInfo.actualCapacity }}</span>
                      </div>
                      <div class="info-row">
                        <label>{{ $t('common.label.actualStart') }}</label>
                        <span>{{ workOrderInfo.actualStartTime }}</span>
                      </div>
                      <div class="info-row">
                        <label>{{ $t('common.label.actualFinish') }}</label>
                        <span>{{ workOrderInfo.actualEndTime }}</span>
                      </div>
                    </div>
                  </div>
                  <hr class="split-line" />
                  <!-- 制程信息 -->
                  <div class="info-row-container">
                    <div class="info-column">
                      <div class="info-row">
                        <label style="font-size: 12px">{{ $t('wms.auto.previousProcess_3d7941') }}</label>
                        <span>{{ formatPreviousOrderNo(workOrderInfo.previousOrderNo) }} {{ workOrderInfo.previousWorkCenter }}</span>
                      </div>
                      <div class="info-row">
                        <label style="font-size: 12px">{{ $t('common.label.nextProcess') }}</label>
                        <span>{{ formatPreviousOrderNo(workOrderInfo.nextOrderNo) }} {{ workOrderInfo.nextWorkCenter }}</span>
                      </div>
                    </div>
                    <div class="info-column">
                      <div class="info-row">
                        <label style="font-size: 12px">{{ $t('common.fields.completionTime') }}</label>
                        <span>{{ workOrderInfo.previousEndDate }}</span>
                      </div>
                      <div class="info-row">
                        <label style="font-size: 12px">{{ $t('common.label.plannedStart') }}</label>
                        <span>{{ parseTime(workOrderInfo.nextPlannedStartDate) }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <hr class="bottom-hr" />
              <!-- 卡片底部内容 -->
              <div class="receipt-bottom">
                <div class="bottom-info-row">
                  <div class="bottom-item operator-item">
                    <span class="bottom-label">{{ $t('wms.common.operatorLabel') }}</span>
                    <span class="bottom-value">{{ workOrderInfo.operator }}</span>
                  </div>
                  <div class="bottom-item inspector-item">
                    <span class="bottom-label">{{ $t('wms.common.inspector') }}</span>
                    <span class="bottom-value">{{ workOrderInfo.inspector }}</span>
                  </div>
                  <div class="bottom-item date-item">
                    <span class="bottom-label">{{ $t('wms.common.reportDate') }}</span>
                    <span class="bottom-value">{{ workOrderInfo.makeDate }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- 生产入库单模板97*84-3 -->
            <div v-if="currentTemplate === 'receiptOrderTemplate3'" :class="['size9784-3']" ref="printContent">
              <div class="receipt-header">
                <div class="company-name-container">
                  <!-- <span class="company-name">{{ workOrderInfo.companyName }}</span>-->
                  <span class="company-name">{{ $t('wms.common.semiFinishedAndFinishedGoodsReceipt') }}</span>
                </div>
              </div>
              <hr class="top-hr" />
              <div class="receipt-body">
                <div class="content-section">
                  <!-- 工单号码占一行 -->
                  <div class="info-row full-row">
                    <label>{{ $t('common.fields.workOrderNumberField') }}</label>
                    <span class="work-order-content">
                      <span>{{ workOrderInfo.workOrderNo }}</span>
                      <span class="version-text">V{{ workOrderInfo.version }}</span>
                    </span>
                  </div>
                  <div class="info-row-container">
                    <div class="info-column">
                      <!-- 客户订单-->
                      <div class="info-row">
                        <label>{{ $t('common.label.customerOrder') }}</label>
                        <span>{{ workOrderInfo.salesOrderNo }}</span>
                      </div>
                      <!-- 订单交货日期-->
                      <div class="info-row">
                        <label>{{ $t('wms.auto.deliveryDate_bdccff') }}</label>
                        <span>{{ parseTime(workOrderInfo.soDeliveryDate, '{y}-{m}-{d}') }}</span>
                      </div>

                      <!-- 产品品号 -->
                      <div class="info-row">
                        <label>{{ $t('common.label.productNumber') }}</label>
                        <span>{{ workOrderInfo.material }}</span>
                      </div>
                    </div>

                    <div class="info-column">
                      <div class="info-row">
                        <!-- 印章效果的集字和尾字 -->
                        <div class="seal-stamp-container">
                          <div class="seal-stamp seal-intensive" v-if="workOrderInfo.intensiveProductionFlag">{{ $t('wms.auto.set_2e5f0b') }}</div>
                          <div class="seal-stamp seal-mantissa" v-if="workOrderInfo.mantissaOrderFlag">{{ $t('wms.auto.end_06303b') }}</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div class="info-row product-description">
                    <label>{{ $t('common.fields.productDescription') }}</label>
                    <span>{{ workOrderInfo.materialDesc }}</span>
                  </div>
                  <!-- 其他字段与二维码同行 -->
                  <div class="info-row-container">
                    <div class="info-column">
                      <!-- 工单数量-->
                      <div class="info-row">
                        <label>{{ $t('common.label.orderQuantity') }}</label>
                        <span>{{ Number(workOrderInfo.plannedQty) }}&nbsp;{{ workOrderInfo.unit }}</span>
                      </div>
                      <div class="info-row">
                        <label>{{ $t('common.fields.inboundQuantity') }}</label>
                        <span>{{ workOrderInfo.qty }} {{ inboundUnitDisplay }}</span>
                        <span>{{ workOrderInfo.remark }}</span>
                      </div>
                      <div class="info-row">
                        <label>{{ $t('common.fields.productionDate') }}</label>
                        <span>{{ workOrderInfo.productDate }}</span>
                      </div>
                      <div class="info-row">
                        <label>{{ $t('wms.common.productionLine') }}</label>
                        <span>{{ workOrderInfo.productLine }}</span>
                      </div>
                      <div class="info-row">
                        <label>{{ $t('wms.auto.batchNumber_32b122') }}</label>
                        <span></span>
                      </div>
                    </div>
                    <div class="qr-section">
                      <div class="qr-info">
                        <span>{{ workOrderInfo.sfcContent }}</span>
                      </div>
                      <canvas ref="qrcodeCanvas" v-if="workOrderInfo.sfcContent"></canvas>
                      <div v-else style="width: 80px"></div>
                    </div>
                  </div>
                  <hr class="split-line" />

                  <!-- 制程信息 -->
                  <div class="info-row-container">
                    <div class="info-column">
                      <div class="info-row">
                        <label style="font-size: 12px">{{ $t('common.label.nextProcess') }}</label>
                        <span style="font-size: 12px">{{ formatPreviousOrderNo(workOrderInfo.nextOrderNo) }} {{ workOrderInfo.nextWorkCenter }}</span>
                      </div>
                    </div>
                    <div class="info-column">
                      <div class="info-row">
                        <label style="font-size: 12px">{{ $t('common.label.plannedStart') }}</label>
                        <span style="font-size: 12px">{{ parseTime(workOrderInfo.nextPlannedStartDate) }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <hr class="bottom-hr" />
              <!-- 卡片底部内容 -->
              <div class="receipt-bottom">
                <div class="bottom-info-row">
                  <div class="bottom-item operator-item">
                    <span class="bottom-label">{{ $t('wms.common.operatorLabel') }}</span>
                    <span class="bottom-value">{{ workOrderInfo.operator }}</span>
                  </div>
                  <div class="bottom-item inspector-item">
                    <span class="bottom-label">{{ $t('wms.common.inspector') }}</span>
                    <span class="bottom-value">{{ workOrderInfo.inspector }}</span>
                  </div>
                  <div class="bottom-item date-item">
                    <span class="bottom-label">{{ $t('wms.common.reportDate') }}</span>
                    <span class="bottom-value">{{ workOrderInfo.makeDate }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- 工业二维码(80×60mm)模板 -->
            <div v-else-if="currentTemplate === 'qr8060'" class="qr-template qr8060" ref="printContent">
              <div class="qr-container">
                <canvas ref="qrCanvas8060"></canvas>
                <div class="qr-info">
                  <p>{{ workOrderInfo.workOrderNo }}</p>
                  <p>{{ workOrderInfo.material }}</p>
                  <p>{{ workOrderInfo.qty }} {{ inboundUnitDisplay }}</p>
                </div>
              </div>
            </div>
          </div>

          <div class="action-buttons">
            <!--            <el-button type="primary" @click="generateSerialNumber" :icon="Printer">演示效果图</el-button>-->
            <!--            <el-button type="primary" @click="generateSerialNumbers" :icon="Printer">查询工单已下达条码</el-button>-->
            <el-button v-hasPermi="['wms:workOrderSn:add']" :loading="printLoading" :disabled="printLoading" @click="handlePrint" color="#626aef" :icon="Printer">{{ $t('wms.print.releaseAndPrint') }}</el-button>
            <!--            <el-button type="primary" @click="handlePrintCurrent" :icon="Printer">立即打印</el-button>-->
            <el-button @click="handleExportImage" :icon="Picture">{{ $t('wms.print.exportImage') }}</el-button>

            <!--            <el-button @click="handleExportExcel" :icon="Document" v-if="printType === 'excel'">导出Excel</el-button>-->
          </div>
        </div>
      </el-main>
    </el-container>
    <!-- 工单选择对话框 -->
    <work-order-dialog ref="workOrderDialogRef" @workOrderCallBack="workOrderCallBack" />
    <!-- 所有料号选择 -->
    <ItemDialog ref="itemDialogRef" @item-select-call-back="itemSelectCallBack" />
    <!-- BOM料号选择 -->
    <el-dialog v-model="bomDialogVisible" :title="`${$t('wms.auto.selectBomItem_c770d4')} ${workOrderInfo.workOrderNo || ''}`" width="860px" destroy-on-close append-to-body>
      <el-input v-model="bomKeyword" :placeholder="$t('wms.common.filterByMaterialCodeOrDescription')" clearable class="bom-filter" style="margin-bottom: 12px" />
      <el-table v-loading="bomLoading" :data="filteredBomList" border stripe max-height="420" highlight-current-row @current-change="onBomRowChange" @row-dblclick="confirmBomSelect">
        <el-table-column width="55" align="center">
          <template #default="scope">
            <el-radio v-model="bomDialogSelectedId" :label="scope.row.id" class="radio-no-label">
              <span class="el-radio__label"></span>
            </el-radio>
          </template>
        </el-table-column>
        <el-table-column prop="componentMaterial" :label="$t('common.fields.materialCode')" min-width="130" />
        <el-table-column prop="componentDesc" :label="$t('common.fields.materialDescription')" min-width="160" show-overflow-tooltip />
        <el-table-column prop="reserveNo" :label="$t('wms.common.reservationNo')" min-width="120" show-overflow-tooltip />
        <el-table-column prop="reserveItemNo" :label="$t('wms.auto.reservedItemNumber_157fe6')" width="90" align="center" />
        <el-table-column prop="componentQty" :label="$t('wms.common.bomQuantity')" width="100" align="right" />
        <el-table-column prop="issuedQty" :label="$t('wms.common.materialsIssued')" width="90" align="right" />
        <el-table-column prop="unit" :label="$t('common.fields.unit')" width="70" align="center" />
      </el-table>
      <template #footer>
        <el-button @click="bomDialogVisible = false">{{ $t('common.action.cancel') }}</el-button>
        <el-button type="primary" :disabled="bomDialogSelectedId === ''" @click="confirmBomSelect">{{ $t('common.action.confirm') }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts" name="print">
import { requiredFieldMessage, translateMessage, validationMessage } from '@/utils/i18n';
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { Picture, Printer } from '@element-plus/icons-vue';
import QRCode from 'qrcode';
import html2canvas from 'html2canvas';
import { ElMessage } from 'element-plus';
import { generateWorkOrderSn } from '@/api/wms/workOrderSn';
import { listWorkOrder } from '@/api/wms/workOrder';
import { listWorkOrderBom } from '@/api/wms/workOrderBom';
import type { WorkOrderBomVO } from '@/api/wms/workOrderBom/types';
import { listItem } from '@/api/wms/item';
import type { ItemVO, ItemQuery } from '@/api/wms/item/types';
import { WorkOrderSnForm, WorkOrderSnQuery } from '@/api/wms/workOrderSn/types';
import { getUserProfile } from '@/api/system/user';
import { parseTime } from '@/utils/ruoyi';
import WorkOrderDialog from '@/views/wms/print/components/workOrderDialog.vue';
import ItemDialog from '@/views/wms/item/components/itemDialog.vue';

const workOrderDialogRef = ref<InstanceType<typeof WorkOrderDialog>>();
const itemDialogRef = ref<InstanceType<typeof ItemDialog>>();
const queryFormRef = ref<ElFormInstance>();
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const { wms_company_name } = toRefs<any>(proxy?.useDict('wms_company_name'));

/** 打印页物料来源，对齐特殊入库可配置工单类型规则 */
type MaterialSource = 'workOrder' | 'bom' | 'all';

interface PrintRule {
  /**
   * 是否允许在「工单无成品料号」时不限制打印数量。
   * 有成品料号时仍按计划数量限制。
   */
  unlimitedPrintQtyWhenNoItem: boolean;
  /** 是否展示料号选择（特殊工单） */
  showMaterialSelect: boolean;
  defaultSource: MaterialSource;
  sources: MaterialSource[];
  /** 选中工单后是否默认带出工单成品料号 */
  useWorkOrderItemAsDefault: boolean;
}

const MATERIAL_SOURCE_LABELS: Record<MaterialSource, string> = {
  workOrder: '工单料号',
  bom: 'BOM料号',
  all: '所有料号'
};

const DEFAULT_PRINT_RULE: PrintRule = {
  unlimitedPrintQtyWhenNoItem: false,
  showMaterialSelect: false,
  defaultSource: 'workOrder',
  sources: ['workOrder'],
  useWorkOrderItemAsDefault: true
};

/**
 * 按工单类型配置打印规则
 * ZP92：BOM / 所有料号；ZP93：工单成品料号 / BOM；ZP94：工单成品料号 / BOM / 所有料号
 * 特殊工单入库数量不校验最大值
 */
const WORK_ORDER_PRINT_RULES: Record<string, PrintRule> = {
  ZP92: {
    unlimitedPrintQtyWhenNoItem: true,
    showMaterialSelect: true,
    defaultSource: 'bom',
    sources: ['bom','all'],
    useWorkOrderItemAsDefault: false
  },
  ZP93: {
    unlimitedPrintQtyWhenNoItem: true,
    showMaterialSelect: true,
    defaultSource: 'bom',
    sources: ['bom'],
    useWorkOrderItemAsDefault: true
  },
  ZP94: {
    unlimitedPrintQtyWhenNoItem: true,
    showMaterialSelect: true,
    defaultSource: 'bom',
    sources: ['bom'],
    useWorkOrderItemAsDefault: true
  }
};

const initFormData: WorkOrderSnForm = {
  id: undefined,
  workOrderNo: undefined,
  sn: undefined,
  qty: undefined,
  remark: undefined
};
const data = reactive<PageData<WorkOrderSnForm, WorkOrderSnQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    workOrderNo: undefined,
    sn: undefined,
    qty: undefined,
    params: {}
  },
  rules: {
    workOrderNo: [{ required: true, message: requiredFieldMessage('workOrderNumber'), trigger: 'blur' }],
    qty: [{ required: true, message: requiredFieldMessage('inboundQuantity'), trigger: 'blur' }],
    productDate: [{ required: true, message: requiredFieldMessage('productionDate'), trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);
const materialRequiredRule = [{ required: true, message: validationMessage('common.validation.selectProductNumber'), trigger: 'change' }];
const activeTab = ref('content');
const currentTemplate = ref('receiptOrderTemplate3'); // 默认选中生产入库单模板
const selectedExcelTemplate = ref('qrExcel');

const paperSize = ref('9784'); // 默认纸张大小设置为97×84mm
// 打印份数
const copies = ref(1);
// 添加序列号列表状态
const serialNumbers = ref<string[]>([]);
const isBatchPrinting = ref(false);
const printLoading = ref(false);
const PRINT_RECEIVED_MESSAGE = 'WMS_PRINT_RECEIVED';
let printWaitCleanup: (() => void) | null = null;
const printTemplates = ref([
  // { value: 'A4', label: 'A4 (210×297mm)' },
  // { value: 'A5', label: 'A5 (148×210mm)' },
  // { value: '3040', label: '30×40mm' },
  // { value: '5060', label: '50×60mm' },
  // { value: '8060', label: '80×60mm' },
  { value: '9784', label: '97×84mm' }
]);

// 工单信息
const workOrderInfo = ref({
  companyName: '溢泰（南京）环保科技有限公司',
  workOrderNo: '',
  workOrderType: '',
  item: '',
  itemDesc: '',
  salesOrderNo: '',
  soDeliveryDate: '',
  curProcess: '',
  plannedStartDate: '',
  plannedEndDate: '',
  previousOrderNo: '',
  previousWorkCenter: '',
  nextOrderNo: '',
  nextWorkCenter: '',
  nextPlannedStartDate: '',
  standardPersonCapacity: '',
  standardPersonNumber: '',
  actualCapacity: '',
  actualStartTime: '',
  actualEndTime: '',
  previousEndDate: '',
  sfcContent: '',
  material: '',
  materialDesc: '',
  qty: null as number | null,
  plannedQty: null as number | null,
  unit: 'PCS',
  inboundUnit: 'PCS',
  productDate: '',
  makeDate: '',
  productLine: '',
  operator: '',
  inspector: '',
  version: 1,
  remark: '',
  intensiveProductionFlag: false,
  mantissaOrderFlag: false,
  sequence: undefined as number | undefined,
  printTotal: undefined as number | undefined,
  reserveNo: '',
  reserveItemNo: ''
});

const clearReserveFields = () => {
  workOrderInfo.value.reserveNo = '';
  workOrderInfo.value.reserveItemNo = '';
};

const applyReserveFromBom = (bom: WorkOrderBomVO) => {
  workOrderInfo.value.reserveNo = String(bom.reserveNo ?? '').trim();
  workOrderInfo.value.reserveItemNo = String(bom.reserveItemNo ?? '').trim();
};

const materialSource = ref<MaterialSource>('workOrder');
const bomList = ref<WorkOrderBomVO[]>([]);
const bomLoading = ref(false);
const bomDialogVisible = ref(false);
const bomKeyword = ref('');
const bomDialogSelectedId = ref<string | number | ''>('');
const selectedBomDisplay = ref('');
const loadedWorkOrderNo = ref('');

/** 工单号被修改或查询失败时，清除上一次查询带出的资料。 */
const clearWorkOrderDetails = (workOrderNo = workOrderInfo.value.workOrderNo) => {
  Object.assign(workOrderInfo.value, {
    workOrderNo,
    workOrderType: '',
    item: '',
    itemDesc: '',
    salesOrderNo: '',
    soDeliveryDate: '',
    curProcess: '',
    plannedStartDate: '',
    plannedEndDate: '',
    previousOrderNo: '',
    previousWorkCenter: '',
    nextOrderNo: '',
    nextWorkCenter: '',
    nextPlannedStartDate: '',
    standardPersonCapacity: '',
    standardPersonNumber: '',
    actualCapacity: '',
    actualStartTime: '',
    actualEndTime: '',
    previousEndDate: '',
    sfcContent: '',
    material: '',
    materialDesc: '',
    qty: null,
    plannedQty: null,
    unit: 'PCS',
    inboundUnit: 'PCS',
    productLine: '',
    inspector: '',
    version: 1,
    remark: '',
    intensiveProductionFlag: false,
    mantissaOrderFlag: false,
    sequence: undefined,
    printTotal: undefined,
    reserveNo: '',
    reserveItemNo: ''
  });
  selectedBomDisplay.value = '';
  bomDialogSelectedId.value = '';
  bomList.value = [];
  bomDialogVisible.value = false;
  materialSource.value = DEFAULT_PRINT_RULE.defaultSource;
  copies.value = 1;
};

watch(
  () => workOrderInfo.value.workOrderNo,
  (value) => {
    const currentWorkOrderNo = String(value || '').trim();
    if (loadedWorkOrderNo.value && currentWorkOrderNo !== loadedWorkOrderNo.value) {
      loadedWorkOrderNo.value = '';
      clearWorkOrderDetails(value);
    }
  }
);

const findBomRowByCurrentMaterial = (): WorkOrderBomVO | undefined => {
  const code = String(workOrderInfo.value.material || '').trim();
  if (!code) return undefined;
  const reserveNo = String(workOrderInfo.value.reserveNo || '').trim();
  const reserveItemNo = String(workOrderInfo.value.reserveItemNo || '').trim();
  if (reserveNo && reserveItemNo) {
    return bomList.value.find(
      (b) =>
        String(b.componentMaterial || '').trim() === code &&
        String(b.reserveNo ?? '').trim() === reserveNo &&
        String(b.reserveItemNo ?? '').trim() === reserveItemNo
    );
  }
  return bomList.value.find((b) => String(b.componentMaterial || '').trim() === code);
};

const currentPrintRule = computed(() => {
  const type = String(workOrderInfo.value.workOrderType || '')
    .trim()
    .toUpperCase();
  return WORK_ORDER_PRINT_RULES[type] || DEFAULT_PRINT_RULE;
});

const isUnlimitedPrintQty = computed(() => {
  // 特殊工单（需选料）不限制入库数量最大值
  if (currentPrintRule.value.showMaterialSelect) {
    return true;
  }
  if (!currentPrintRule.value.unlimitedPrintQtyWhenNoItem) {
    return false;
  }
  // 有成品料号仍限制；工单表无料号才不限制
  return !String(workOrderInfo.value.item || '').trim();
});
const showMaterialSelect = computed(() => currentPrintRule.value.showMaterialSelect);
const shouldPreloadBom = computed(
  () => showMaterialSelect.value && currentPrintRule.value.sources.includes('bom')
);

const materialSourceOptions = computed(() =>
  currentPrintRule.value.sources.map((value) => ({
    value,
    label: MATERIAL_SOURCE_LABELS[value]
  }))
);

const workOrderItemDisplay = computed(() => {
  const code = workOrderInfo.value.item || '';
  if (!code) return '';
  const desc = workOrderInfo.value.itemDesc || '';
  return desc ? `${code} - ${desc}` : code;
});

/** 入库单位：单独选料时用物料单位，否则用工单单位 */
const inboundUnitDisplay = computed(() => workOrderInfo.value.inboundUnit || workOrderInfo.value.unit || '');

const setInboundUnit = (unit?: string | null) => {
  const next = String(unit || '').trim();
  workOrderInfo.value.inboundUnit = next || workOrderInfo.value.unit || '';
};

const filteredBomList = computed(() => {
  const keyword = bomKeyword.value.trim().toUpperCase();
  if (!keyword) return bomList.value;
  return bomList.value.filter((row) => {
    const code = String(row.componentMaterial || '').toUpperCase();
    const desc = String(row.componentDesc || '').toUpperCase();
    return code.includes(keyword) || desc.includes(keyword);
  });
});

/** 普通工单按计划数量限制张数；特殊类型不限制 */
const copiesMax = computed(() => {
  if (isUnlimitedPrintQty.value) return 9999;
  const planned = Number(workOrderInfo.value.plannedQty) || 0;
  const qty = Number(workOrderInfo.value.qty) || 0;
  if (planned > 0 && qty > 0) {
    return Math.max(1, Math.ceil(planned / qty));
  }
  return planned > 0 ? planned : 9999;
});

const applyWorkOrderItemMaterial = () => {
  workOrderInfo.value.material = workOrderInfo.value.item || '';
  workOrderInfo.value.materialDesc = workOrderInfo.value.itemDesc || '';
  setInboundUnit(workOrderInfo.value.unit);
  clearReserveFields();
};

const applyWorkOrderBase = (workOrderNoInfo: any) => {
  workOrderInfo.value = { ...workOrderInfo.value, ...workOrderNoInfo };
  workOrderInfo.value.workOrderNo = String(workOrderNoInfo.workOrderNo || '').trim();
  workOrderInfo.value.workOrderType = workOrderNoInfo.workOrderType || '';
  workOrderInfo.value.item = workOrderNoInfo.item || '';
  workOrderInfo.value.itemDesc = workOrderNoInfo.itemDesc || '';
  workOrderInfo.value.productLine = workOrderNoInfo.productLine;
  workOrderInfo.value.plannedQty = Number(workOrderNoInfo.plannedQty);
  workOrderInfo.value.unit = workOrderNoInfo.unit;
  workOrderInfo.value.inboundUnit = workOrderNoInfo.unit;
  workOrderInfo.value.previousOrderNo = workOrderNoInfo.previousOrderNo;
  workOrderInfo.value.previousWorkCenter = workOrderNoInfo.previousWorkCenter;
  workOrderInfo.value.nextOrderNo = workOrderNoInfo.nextOrderNo;
  workOrderInfo.value.nextWorkCenter = workOrderNoInfo.nextWorkCenter;
  workOrderInfo.value.nextPlannedStartDate = workOrderNoInfo.nextPlannedStartDate;
  workOrderInfo.value.remark = '';
  loadedWorkOrderNo.value = workOrderInfo.value.workOrderNo;
  clearReserveFields();
};

const resetMaterialSelection = () => {
  selectedBomDisplay.value = '';
  bomDialogSelectedId.value = '';
  bomList.value = [];
  materialSource.value = currentPrintRule.value.defaultSource;
  if (currentPrintRule.value.useWorkOrderItemAsDefault && materialSource.value === 'workOrder') {
    applyWorkOrderItemMaterial();
  } else if (showMaterialSelect.value) {
    workOrderInfo.value.material = '';
    workOrderInfo.value.materialDesc = '';
    setInboundUnit(workOrderInfo.value.unit);
  } else {
    applyWorkOrderItemMaterial();
  }
};

const fillDefaultMaterialFromWorkOrder = () => {
  if (!showMaterialSelect.value) {
    applyWorkOrderItemMaterial();
    return;
  }
  resetMaterialSelection();
};

const loadBomList = async (workOrderNo: string) => {
  if (!workOrderNo) {
    bomList.value = [];
    return;
  }
  bomLoading.value = true;
  try {
    const res = await listWorkOrderBom({ workOrderNo, pageNum: 1, pageSize: 2000 } as any);
    if (loadedWorkOrderNo.value === workOrderNo && workOrderInfo.value.workOrderNo.trim() === workOrderNo) {
      bomList.value = res.rows || [];
    }
  } catch {
    bomList.value = [];
  } finally {
    bomLoading.value = false;
  }
};

const onMaterialSourceChange = () => {
  if (!currentPrintRule.value.sources.includes(materialSource.value)) {
    materialSource.value = currentPrintRule.value.defaultSource;
  }
  selectedBomDisplay.value = '';
  bomDialogSelectedId.value = '';
  if (materialSource.value === 'workOrder') {
    applyWorkOrderItemMaterial();
  } else {
    workOrderInfo.value.material = '';
    workOrderInfo.value.materialDesc = '';
    setInboundUnit(workOrderInfo.value.unit);
    clearReserveFields();
  }
};

const openBomDialog = async () => {
  if (!workOrderInfo.value.workOrderNo) {
    ElMessage.warning(translateMessage('wms.common.selectAWorkOrderFirst'));
    return;
  }
  bomKeyword.value = '';
  if (!bomList.value.length) {
    await loadBomList(workOrderInfo.value.workOrderNo);
  }
  const matched = findBomRowByCurrentMaterial();
  bomDialogSelectedId.value = matched?.id ?? '';
  bomDialogVisible.value = true;
};

const onBomRowChange = (row: WorkOrderBomVO | null) => {
  bomDialogSelectedId.value = row?.id ?? '';
};

const confirmBomSelect = () => {
  if (bomDialogSelectedId.value === '') {
    ElMessage.warning(translateMessage('wms.common.selectBomMaterial'));
    return;
  }
  const bom = bomList.value.find((b) => b.id === bomDialogSelectedId.value);
  if (!bom) {
    ElMessage.warning(translateMessage('wms.common.selectedBomMaterialNotFound'));
    return;
  }
  workOrderInfo.value.material = bom.componentMaterial;
  workOrderInfo.value.materialDesc = bom.componentDesc || '';
  setInboundUnit(bom.unit);
  applyReserveFromBom(bom);
  selectedBomDisplay.value = `${bom.componentMaterial}${bom.componentDesc ? ` - ${bom.componentDesc}` : ''}`;
  bomDialogVisible.value = false;
};

const showItemDialog = async () => {
  itemDialogRef.value?.openDialog();
  itemDialogRef.value?.handleQuery();
};

const itemSelectCallBack = (record: any) => {
  const code = record.item || '';
  workOrderInfo.value.material = code;
  workOrderInfo.value.materialDesc = record.itemDesc || '';
  setInboundUnit(record.unit);
  clearReserveFields();
};

async function resolveMaterial(code: string): Promise<ItemVO | null> {
  const res = await listItem({ item: code, pageNum: 1, pageSize: 50 } as ItemQuery);
  if (res.code !== 200) return null;
  const rows = (res.rows || []) as ItemVO[];
  const normalized = code.trim().toUpperCase();
  return (
    rows.find(
      (r) =>
        String(r.item || '')
          .trim()
          .toUpperCase() === normalized
    ) || null
  );
}

const resolveManualMaterial = async () => {
  const code = (workOrderInfo.value.material || '').trim();
  if (!code) return;
  const item = await resolveMaterial(code);
  if (!item) {
    ElMessage.error(`${translateMessage('common.entity.material')} ${code} ${translateMessage('wms.auto.doesNotExist_0d864b')}`);
    workOrderInfo.value.materialDesc = '';
    return;
  }
  workOrderInfo.value.material = item.item;
  workOrderInfo.value.materialDesc = item.itemDesc || '';
  setInboundUnit(item.unit);
  clearReserveFields();
};

/** 查询工单信息列表 */
const workOrderInputRef = ref<HTMLInputElement | null>(null);
const qtyInputRef = ref<HTMLInputElement | null>(null);
const keyDownTab = async () => {
  workOrderInfo.value.workOrderNo = workOrderInfo.value.workOrderNo.trim();
  const requestedWorkOrderNo = workOrderInfo.value.workOrderNo;
  if (!requestedWorkOrderNo) {
    loadedWorkOrderNo.value = '';
    clearWorkOrderDetails('');
    return;
  }
  await nextTick(() => {
    if (workOrderInputRef.value) {
      workOrderInputRef.value.focus();
      workOrderInputRef.value.select();
    }
  });
  const res = await listWorkOrder({
    pageNum: 1,
    pageSize: 10,
    workOrderNo: requestedWorkOrderNo
  });

  // 查询期间再次修改了工单号，不允许旧响应覆盖当前输入。
  if (workOrderInfo.value.workOrderNo.trim() !== requestedWorkOrderNo) return;

  if ((res.rows || []).length == 1) {
    const workOrderNoInfo = res.rows[0] || { workOrderNo: '', item: '', itemDesc: '', productLine: '', workOrderType: '' };
    applyWorkOrderBase(workOrderNoInfo);
    fillDefaultMaterialFromWorkOrder();
    if (shouldPreloadBom.value) {
      await loadBomList(workOrderInfo.value.workOrderNo);
    }
    nextTick(() => {
      qtyInputRef.value?.focus();
    });
  } else if ((res.rows || []).length == 0) {
    loadedWorkOrderNo.value = '';
    clearWorkOrderDetails(requestedWorkOrderNo);
    proxy?.$modal.msgError(translateMessage('wms.print.workOrderRecordNotFound'));
  } else if ((res.rows || []).length > 1) {
    loadedWorkOrderNo.value = '';
    clearWorkOrderDetails(requestedWorkOrderNo);
    proxy?.$modal.msgError(translateMessage('wms.print.multipleWorkOrderRecordsFound'));
  }
};

// 显示工单选择对话框
const showWorkOrderDialog = () => {
  workOrderDialogRef.value.openDialog();
};

const workOrderCallBack = async (workOrderNoInfo: any) => {
  applyWorkOrderBase(workOrderNoInfo);
  fillDefaultMaterialFromWorkOrder();
  if (shouldPreloadBom.value) {
    await loadBomList(workOrderInfo.value.workOrderNo);
  }
};

// 格式化前一工序单号，如果前三位是"000"则去掉
const formatPreviousOrderNo = (orderNo) => {
  if (orderNo && orderNo.length >= 3 && orderNo.substring(0, 3) === '000') {
    return orderNo.substring(3);
  }
  return orderNo;
};

// 禁用未来的时间
const disabledFutureDate = (time: Date) => {
  // 获取当前时间，并将毫秒设为0以确保精确到秒
  const now = new Date();
  // 加上指定秒数（默认3秒）
  now.setSeconds(now.getSeconds() + 3);
  now.setMilliseconds(0);

  // 禁止选择当前时间之后的日期
  return time.getTime() > now.getTime();
};
// DOM引用
const qrcodeCanvas = ref<HTMLCanvasElement | null>(null);
const qrCanvas5060 = ref<HTMLCanvasElement | null>(null);
const qrCanvas8060 = ref<HTMLCanvasElement | null>(null);
const printContent = ref<HTMLElement | null>(null);

// 根据选择的纸张大小返回对应的CSS类名
const getPaperSizeClass = () => {
  switch (paperSize.value) {
    case '9784':
      return 'size9784';
    case '5060':
      return 'size5060';
    case '3040':
      return 'size3040';
    case '8060':
      return 'size8060';
    case 'A4':
    case 'A5':
    default:
      return 'thermal-size';
  }
};

// 处理纸张大小变化
const handlePaperSizeChange = () => {
  nextTick(() => {
    void generateQRCode();
  });
};

// 生成二维码
const generateQRCode = async () => {
  const content = workOrderInfo.value.sfcContent;
  if (!content) return;
  const tasks: Promise<void>[] = [];
  if (qrcodeCanvas.value) {
    // 根据纸张大小调整二维码尺寸
    let qrSize = 120;
    if (paperSize.value === '5060') qrSize = 150;
    if (paperSize.value === '8060') qrSize = 180;
    if (paperSize.value === '9784') qrSize = 80;
    if (paperSize.value === '9784-2') qrSize = 80;
    if (paperSize.value === '9784-3') qrSize = 80;
    if (currentTemplate.value === 'receiptOrderTemplate' && paperSize.value === '9784') qrSize = 100;

    tasks.push(
      QRCode.toCanvas(qrcodeCanvas.value, content, {
        width: qrSize,
        margin: 1,
        color: { dark: '#000', light: '#fff' }
      })
    );
  }

  if (qrCanvas5060.value) {
    tasks.push(
      QRCode.toCanvas(qrCanvas5060.value, content, {
        width: 150,
        margin: 1,
        color: { dark: '#000', light: '#fff' }
      })
    );
  }

  if (qrCanvas8060.value) {
    tasks.push(
      QRCode.toCanvas(qrCanvas8060.value, content, {
        width: 180,
        margin: 1,
        color: { dark: '#000', light: '#fff' }
      })
    );
  }
  await Promise.all(tasks);
};
const buildGenerateWorkOrderSnPayload = (): WorkOrderSnForm => {
  const payload: WorkOrderSnForm = {
    companyName: workOrderInfo.value.companyName,
    productLine: workOrderInfo.value.productLine,
    productDate: workOrderInfo.value.productDate + ' 00:00:00',
    workOrderNo: workOrderInfo.value.workOrderNo,
    materialCode: workOrderInfo.value.material,
    materialName: workOrderInfo.value.materialDesc,
    qty: workOrderInfo.value.qty,
    continuousQty: copies.value,
    unit: inboundUnitDisplay.value,
    remark: workOrderInfo.value.remark
  };
  const reserveNo = String(workOrderInfo.value.reserveNo || '').trim();
  const reserveItemNo = String(workOrderInfo.value.reserveItemNo || '').trim();
  if (reserveNo) {
    payload.reserveNo = reserveNo;
  }
  if (reserveItemNo) {
    payload.reserveItemNo = reserveItemNo;
  }
  return payload;
};

// 生成序列号列表
const generateSerialNumbers = async () => {
  const res: any = await generateWorkOrderSn(buildGenerateWorkOrderSnPayload());
  return res.data || [];
};


// 打印当前预览内容
const handlePrintCurrent = async () => {
  if (!printContent.value) return;

  try {
    // 生成当前内容的截图
    const canvas = await html2canvas(printContent.value, {
      scale: 2,
      logging: false,
      useCORS: true,
      scrollX: 0,
      scrollY: 0
    });

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      // 根据纸张大小设置打印页面尺寸
      let printStyles = '';
      switch (paperSize.value) {
        case '9784-2':
        case '9784-3':
        case '9784':
          printStyles = `
            @page {
              size: 97mm 84mm;
              margin: 0;
            }
            body {
              width: 97mm;
              height: 84mm;
              margin: 0;
              padding: 0;
            }
          `;
          break;
        case '8060':
          printStyles = `
            @page {
              size: 80mm 60mm;
              margin: 0;
            }
            body {
              width: 80mm;
              height: 60mm;
              margin: 0;
              padding: 0;
            }
          `;
          break;
        case '5060':
          printStyles = `
            @page {
              size: 50mm 60mm;
              margin: 0;
            }
            body {
              width: 50mm;
              height: 60mm;
              margin: 0;
              padding: 0;
            }
          `;
          break;
        case '3040':
          printStyles = `
            @page {
              size: 30mm 40mm;
              margin: 0;
            }
            body {
              width: 30mm;
              height: 40mm;
              margin: 0;
              padding: 0;
            }
          `;
          break;
        default:
          printStyles = `
            @page {
              margin: 0;
            }
            body {
              margin: 0;
              padding: 0;
            }
          `;
      }

      printWindow.document.write(`
        <html>
          <head>
            <title>打印预览</title>
            <style>
              ${printStyles}
              @media print {
                img {
                  width: 100%;
                  height: 100%;
                  max-width: 100%;
                  max-height: 100%;
                }
              }
            </style>
          </head>
          <body onload="window.print(); setTimeout(() => window.close(), 500);">
            <img src="${canvas.toDataURL('image/png')}" style="width:100%; height:100%;"  alt=""/>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  } catch (error) {
    console.error('打印失败:', error);
  }
};
const immediatelyPrint = async () => {
  if (!printContent.value) return;
  queryFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      try {
        // 生成序列号列表
        const snList = [workOrderInfo.value.sfcContent];

        let printContentHTML = '';

        // 为每个序列号生成一个打印页面
        for (let i = 0; i < snList.length; i++) {
          // 临时更新二维码内容
          // const originalSfcContent = workOrderInfo.value.sfcContent;
          workOrderInfo.value.sfcContent = snList[i];

          // 重新生成二维码
          await nextTick();
          await generateQRCode();

          // 生成截图
          const canvas = await html2canvas(printContent.value, {
            scale: 2,
            logging: false,
            useCORS: true,
            scrollX: 0,
            scrollY: 0
          });

          printContentHTML += `        <div style="page-break-after: ${i < snList.length - 1 ? 'always' : 'auto'};"><img src="${canvas.toDataURL('image/png')}" style="width:100%; height:100%;" /></div>`;

          // 恢复原始内容
          // workOrderInfo.value.sfcContent = originalSfcContent;
        }

        // 重新生成原始二维码
        await nextTick();
        await generateQRCode();

        const printWindow = window.open('', '_blank');
        if (printWindow) {
          // 根据纸张大小设置打印页面尺寸
          let printStyles = '';
          switch (paperSize.value) {
            case '9784-2':
            case '9784-3':
            case '9784':
              printStyles = `
              @page {
                size: 97mm 84mm;
                margin: 0;
              }
              body {
                width: 97mm;
                height: 84mm;
                margin: 0;
                padding: 0;
              }
            `;
              break;
            case '8060':
              printStyles = `
              @page {
                size: 80mm 60mm;
                margin: 0;
              }
              body {
                width: 80mm;
                height: 60mm;
                margin: 0;
                padding: 0;
              }
            `;
              break;
            case '5060':
              printStyles = `
              @page {
                size: 50mm 60mm;
                margin: 0;
              }
              body {
                width: 50mm;
                height: 60mm;
                margin: 0;
                padding: 0;
              }
            `;
              break;
            case '3040':
              printStyles = `
              @page {
                size: 30mm 40mm;
                margin: 0;
              }
              body {
                width: 30mm;
                height: 40mm;
                margin: 0;
                padding: 0;
              }
            `;
              break;
            default:
              printStyles = `
              @page {
                margin: 0;
              }
              body {
                margin: 0;
                padding: 0;
              }
            `;
          }

          printWindow.document.write(`
        <html>
          <head>
            <title>批量打印预览</title>
            <style>
              ${printStyles}
              @media print {
                img {
                  width: 100%;
                  height: 100%;
                  max-width: 100%;
                  max-height: 100%;
                }
              }
            </style>
          </head>
          <body onload="window.print(); setTimeout(() => window.close(), 500);">
            ${printContentHTML}
          </body>
        </html>
      `);
          printWindow.document.close();
        }
      } catch (error) {
        console.error('打印失败:', error);
      }
    }
  });
};
const startPrintLoading = (text = '正在下达打印，请稍候...') => {
  printLoading.value = true;
  proxy?.$modal.loading(text);
};

const stopPrintLoading = () => {
  printLoading.value = false;
  proxy?.$modal.closeLoading();
  if (printWaitCleanup) {
    printWaitCleanup();
    printWaitCleanup = null;
  }
};

/** 等待打印窗口完成打印接收（afterprint / 关闭窗口）后再结束 loading */
const waitPrintReceived = (printWindow: Window) =>
  new Promise<void>((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.removeEventListener('message', onMessage);
      window.clearInterval(closeTimer);
      window.clearTimeout(fallbackTimer);
      if (printWaitCleanup === finish) {
        printWaitCleanup = null;
      }
      resolve();
    };
    const onMessage = (event: MessageEvent) => {
      if (event.source === printWindow && event.data?.type === PRINT_RECEIVED_MESSAGE) {
        finish();
      }
    };
    window.addEventListener('message', onMessage);
    const closeTimer = window.setInterval(() => {
      if (printWindow.closed) {
        finish();
      }
    }, 300);
    const fallbackTimer = window.setTimeout(finish, 120000);
    printWaitCleanup = finish;
  });

const buildPrintWindowScript = () => `
  window.onload = function () {
    var notified = false;
    function notifyParent() {
      if (notified) return;
      notified = true;
      try {
        if (window.opener) {
          window.opener.postMessage({ type: '${PRINT_RECEIVED_MESSAGE}' }, '*');
        }
      } catch (e) {}
    }
    window.onafterprint = function () {
      notifyParent();
      setTimeout(function () { window.close(); }, 100);
    };
    window.addEventListener('beforeunload', notifyParent);
    window.focus();
    window.print();
  };
`;

/** 复制当前标签 DOM，并把 Canvas 二维码转换为可在打印窗口显示的图片。 */
const serializePrintContent = () => {
  if (!printContent.value) return '';
  const source = printContent.value;
  const clone = source.cloneNode(true) as HTMLElement;
  const sourceCanvases = source.querySelectorAll('canvas');
  const clonedCanvases = clone.querySelectorAll('canvas');

  sourceCanvases.forEach((canvas, index) => {
    const clonedCanvas = clonedCanvases[index];
    if (!clonedCanvas) return;
    const image = document.createElement('img');
    Array.from(clonedCanvas.attributes).forEach((attribute) => image.setAttribute(attribute.name, attribute.value));
    const rect = canvas.getBoundingClientRect();
    image.src = canvas.toDataURL('image/png');
    image.alt = '';
    image.width = canvas.width;
    image.height = canvas.height;
    image.style.width = `${rect.width || canvas.width}px`;
    image.style.height = `${rect.height || canvas.height}px`;
    image.style.objectFit = 'contain';
    clonedCanvas.replaceWith(image);
  });

  return clone.outerHTML;
};

/** 复用当前页面已经加载的样式，保留 scoped 样式生成的属性选择器。 */
const collectPrintStyleResources = () =>
  Array.from(document.head.querySelectorAll<HTMLStyleElement | HTMLLinkElement>('style, link[rel="stylesheet"]'))
    .map((element) => {
      if (element instanceof HTMLLinkElement) {
        const clone = element.cloneNode(true) as HTMLLinkElement;
        clone.href = element.href;
        return clone.outerHTML;
      }
      return element.outerHTML;
    })
    .join('');

const buildPrintPageStyles = () => {
  let pageSize = '';
  let pageWidth = '';
  let pageHeight = '';
  let printableHeight = '';
  switch (paperSize.value) {
    case '9784-2':
    case '9784-3':
    case '9784':
      pageSize = '97mm 84mm';
      pageWidth = '97mm';
      pageHeight = '84mm';
      printableHeight = '83mm';
      break;
    case '8060':
      pageSize = '80mm 60mm';
      pageWidth = '80mm';
      pageHeight = '60mm';
      printableHeight = '59mm';
      break;
    case '5060':
      pageSize = '50mm 60mm';
      pageWidth = '50mm';
      pageHeight = '60mm';
      printableHeight = '59mm';
      break;
    case '3040':
      pageSize = '30mm 40mm';
      pageWidth = '30mm';
      pageHeight = '40mm';
      printableHeight = '39mm';
      break;
  }

  return `
    @page {
      ${pageSize ? `size: ${pageSize};` : ''}
      margin: 0;
    }
    html, body {
      margin: 0;
      padding: 0;
      background: #fff;
    }
    .print-page {
      ${pageWidth ? `width: ${pageWidth};` : ''}
      ${printableHeight ? `height: ${printableHeight};` : pageHeight ? `height: ${pageHeight};` : ''}
      margin: 0;
      padding: 0;
      box-sizing: border-box;
      overflow: hidden;
      break-inside: avoid;
      page-break-inside: avoid;
      break-after: auto;
      page-break-after: auto;
    }
    .print-page > * {
      width: 100% !important;
      height: 100% !important;
      max-width: 100% !important;
      max-height: 100% !important;
      margin-left: 0 !important;
      margin-right: 0 !important;
      box-sizing: border-box !important;
      overflow: hidden !important;
    }
    /*
     * 兼容 Win7 Chrome 109/标签打印驱动：不要在满页元素后强制分页，
     * 否则纸张尺寸取整后容易多生成一张空白页。从第二张开始前分页。
     */
    .print-page + .print-page {
      break-before: page;
      page-break-before: always;
    }
    .print-page,
    .print-page * {
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    /*
     * 标签模板原先使用 background 绘制横线。浏览器或标签打印机关闭
     * “背景图形”时会把它省略，打印页改用实体边框，确保预览和实物都有线。
     */
    .print-page .top-hr,
    .print-page .bottom-hr {
      height: 0 !important;
      border: 0 !important;
      border-top: 2px solid #000 !important;
      background: transparent !important;
      opacity: 1 !important;
    }
    .print-page .split-line {
      height: 0 !important;
      border: 0 !important;
      border-top: 1px solid #000 !important;
      background: transparent !important;
      opacity: 1 !important;
    }
  `;
};

// 打印处理支持连续打印不同二维码
const handlePrint = async () => {
  if (!printContent.value || printLoading.value) return;
  queryFormRef.value?.validate(async (valid: boolean) => {
    if (!valid) return;
    if (!loadedWorkOrderNo.value || workOrderInfo.value.workOrderNo.trim() !== loadedWorkOrderNo.value) {
      ElMessage.warning(translateMessage('wms.print.findAndConfirmAValidWorkOrder'));
      return;
    }
    if (showMaterialSelect.value && !String(workOrderInfo.value.material || '').trim()) {
      ElMessage.warning(translateMessage('wms.print.selectAProductNumber'));
      return;
    }
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      ElMessage.error(translateMessage('wms.common.printWindowBlockedAllowPopUpsAndRetry'));
      return;
    }
    printWindow.document.write('<!doctype html><html><head><title>正在准备打印</title></head><body>正在准备打印数据，请稍候...</body></html>');
    printWindow.document.close();

    startPrintLoading('正在下达打印，请稍候...');
    let printDispatched = false;
    const originalPreview = {
      sfcContent: workOrderInfo.value.sfcContent,
      sequence: workOrderInfo.value.sequence,
      printTotal: workOrderInfo.value.printTotal
    };
    try {
      const snList = await generateSerialNumbers();
      if (!snList.length) {
        throw new Error(translateMessage('wms.auto.theInterfaceDidNot_0813b5'));
      }

      let printContentHTML = '';
      isBatchPrinting.value = true;
      try {
        for (const snInfo of snList) {
          workOrderInfo.value.sfcContent = snInfo.sn;
          workOrderInfo.value.sequence = snInfo.sequence;
          workOrderInfo.value.printTotal = snInfo.printTotal;

          await nextTick();
          await generateQRCode();
          printContentHTML += `<div class="print-page">${serializePrintContent()}</div>`;
        }
      } finally {
        Object.assign(workOrderInfo.value, originalPreview);
        await nextTick();
        await generateQRCode();
        isBatchPrinting.value = false;
      }

      if (printWindow.closed) {
        throw new Error(translateMessage('wms.auto.printWindowClosed_ff234b'));
      }

      printWindow.document.open();
      printWindow.document.write(`
            <!doctype html>
            <html>
              <head>
                <title>批量打印预览</title>
                ${collectPrintStyleResources()}
                <style>
                  ${buildPrintPageStyles()}
                </style>
              </head>
              <body>
                ${printContentHTML}
                <script>
                  ${buildPrintWindowScript()}
                <\/script>
              </body>
            </html>
      `);
      printWindow.document.close();
      printDispatched = true;
      proxy?.$modal.closeLoading();
      await waitPrintReceived(printWindow);
    } catch (error) {
      console.error('打印失败:', error);
      ElMessage.error(error instanceof Error ? error.message : translateMessage('wms.auto.printFailed_453e73'));
    } finally {
      isBatchPrinting.value = false;
      if (!printDispatched && !printWindow.closed) {
        printWindow.close();
      }
      stopPrintLoading();
    }
  });
};

// 导出图片
const handleExportImage = async () => {
  if (!printContent.value) return;

  try {
    const canvas = await html2canvas(printContent.value, {
      scale: 2,
      logging: false,
      useCORS: true
    });

    const link = document.createElement('a');
    link.download = `入库单_${workOrderInfo.value.workOrderNo}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  } catch (error) {
    console.error('导出图片失败:', error);
    ElMessage.error(translateMessage('wms.print.imageExportFailed'));
  }
};

// 监听模板变化
watch(currentTemplate, () => {
  nextTick(() => {
    void generateQRCode();
  });
});

// 监听纸张大小变化
watch(paperSize, () => {
  nextTick(() => {
    void generateQRCode();
  });
});

// 普通工单张数上限变化时回落
watch(copiesMax, (max) => {
  if (copies.value > max) {
    copies.value = max;
  }
});

// 监听工单信息变化
watch(
  workOrderInfo,
  () => {
    if (isBatchPrinting.value) return;
    nextTick(() => {
      void generateQRCode();
    });
  },
  { deep: true }
);
const getUser = async () => {
  const res = await getUserProfile();
  workOrderInfo.value.operator = res.data.user.nickName;
};
// 初始化
onMounted(() => {
  workOrderInfo.value.productDate = parseTime(new Date(), '{y}-{m}-{d}');
  workOrderInfo.value.makeDate = parseTime(new Date(), '{y}-{m}-{d}');
  getUser();
  void generateQRCode();
  const tenantId = localStorage.getItem('tenantId');
  if (tenantId === '000001') {
    workOrderInfo.value.companyName = '亿泰精密工业（南京）有限公司';
  }
});
</script>

<style scoped>
.print-container {
  height: calc(100vh - 84px);
  min-height: 0;
  display: flex;
  flex-direction: column;
  background-color: #f5f7fa;
}

.qty-with-unit {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
}

.qty-unit-text {
  color: var(--el-text-color-secondary);
  white-space: nowrap;
  flex-shrink: 0;
}

.el-container {
  height: 100%;
  min-height: 0;
}

.sidebar {
  background-color: #fff;
  border-right: 1px solid #e6e6e6;
  padding: 16px;
  overflow-y: auto;
  height: 100%;
}

.menu-section {
  margin-bottom: 24px;
}

.template-list {
  display: flex;
  flex-direction: column;
  width: 100%;
}

.template-list .el-radio {
  margin-bottom: 8px;
  width: 100%;
}
/* 为最后一个 el-radio 元素添加左边距 */
.template-list .el-radio:last-child {
  margin-left: -30px;
}
.preview-area {
  padding: 16px;
  background-color: #f5f7fa;
  height: 100%;
  min-height: 0;
  box-sizing: border-box;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.preview-container {
  background-color: #fff;
  border-radius: 4px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
  flex: 1;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #e6e6e6;
  flex-shrink: 0;
}

.preview-header h3 {
  font-size: 16px;
  font-weight: 500;
  margin: 0;
}

.preview-controls {
  display: flex;
  align-items: center;
  gap: 12px;
}

.paper-size-select {
  width: 180px;
}

.copies-input {
  width: 120px;
}

.preview-content {
  flex: 1;
  min-height: 0;
  padding: 16px;
  overflow: auto;
  display: flex;
  justify-content: center;
  align-items: flex-start;
}

/* 生产入库单模板 */
.production-receipt {
  width: 100%;
  padding: 5px;
  box-sizing: border-box;
  background-color: #fff;
  display: flex;
  flex-direction: column;
  /* 添加以下样式使内容居中 */
  justify-content: center;
}

/* 产品描述最多显示3行 */
.product-description span {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 默认热敏纸尺寸 */
.thermal-size {
  width: 80mm;
  height: 60mm;
  font-size: 10px;
}

/* 不同纸张尺寸 */
.size5060 {
  width: 50mm;
  height: 60mm;
  font-size: 10px;
}

.size3040 {
  width: 30mm;
  height: 40mm;
  font-size: 8px;
}

.size8060 {
  width: 80mm;
  height: 60mm;
  font-size: 10px;
}

.size9784 {
  width: 97mm;
  height: 84mm;
  font-size: 12px;
  /* 添加以下属性来确保内容不会超出容器 */
  overflow: hidden;
  box-sizing: border-box;
}
.size9784-2 {
  width: 97mm;
  height: 84mm;
  font-size: 13px;
}

.size9784-3 {
  width: 97mm;
  height: 84mm;
  font-size: 13px;
}

/* 适配97×84mm尺寸的内容样式 */
.size9784 {
  .receipt-header {
    margin: 0 3mm;
  }

  .receipt-body {
    margin: 0 3mm;
  }

  .company-name {
    font-size: 18px;
    font-weight: bold;
  }

  .info-row label {
    font-size: 13px;
    margin-right: 1mm;
  }

  .info-row span {
    font-size: 13px;
    line-height: 1.5;
  }

  .qr-section canvas {
    max-width: 90%;
    max-height: 90%;
  }

  .top-hr,
  .bottom-hr {
    margin: 6px 3mm 6px 3mm;
    height: 2px;
  }

  .receipt-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 5px;
  }

  /* 公司名称容器 */
  .company-name-container {
    text-align: center;
    width: 100%;
  }

  .company-name {
    font-size: 14px; /* 增大公司名称字体 */
    font-weight: bold;
    display: block;
  }

  .receipt-body {
    display: flex;
    flex-direction: row;
    margin: 0 3mm;
  }

  .content-section {
    flex: 3;
  }

  /* 调整二维码和工单号的整体布局 */
  .qr-section {
    flex: 1.3;
    padding-left: 5px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-start;
  }

  .qr-section canvas {
    width: 100%;
    height: auto;
    max-width: 100%;
    max-height: 100%;
  }
}

.info-row-container {
  display: flex;
  flex-direction: row;
}

.info-column {
  flex: 2;
}

.work-order-content {
  flex: 1;
  position: relative;
  font-size: 12px;
}

.info-row {
  display: flex;
  margin-bottom: 5px;
  label {
    width: 18mm;
    font-weight: bold;
    flex-shrink: 0;
    font-size: 12px;
    margin-right: 1mm;
  }

  span {
    flex: 1;
    word-break: break-all;
    font-size: 12px;
    line-height: 1.4;
  }

  .full-row {
    display: flex;
    align-items: center;
    position: relative;
  }

  .full-row label {
    width: auto;
    display: inline-block;
    margin-right: 20px;
    flex-shrink: 0;
  }

  .full-row span {
    display: inline-block;
  }
}

/* 横线样式 */
.top-hr,
.bottom-hr {
  margin: 5px 0;
  border: none;
  height: 2px;
  background-color: #000;
  width: calc(100% - 6mm);
}

.version-text {
  position: absolute;
  right: 0;
  font-weight: bold;
  white-space: nowrap;
}

/* 二维码模板样式 - 80×60mm */
.qr-template.qr8060 {
  width: 80mm;
  height: 60mm;
  padding: 5mm;
  box-sizing: border-box;
  background-color: #fff;
  display: flex;
  justify-content: center;
  align-items: center;
}

.qr-template.qr8060 .qr-container {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.qr-template.qr8060 .qr-container canvas {
  border: 1px solid #eee;
  padding: 2px;
  background: white;
}

.qr-template.qr8060 .qr-info {
  margin-top: 5px;
  text-align: center;
  font-size: 10px;
}

.qr-template.qr8060 .qr-info p {
  margin: 2px 0;
}

.action-buttons {
  padding: 16px;
  border-top: 1px solid #e6e6e6;
  flex-shrink: 0;
  display: flex;
  justify-content: center;
  gap: 12px;
}

/* 适配97×84-2尺寸的内容样式 */
.size9784-2 {
  width: 97mm;
  height: 84mm;
  font-size: 13px;
  padding: 10px 5px;
  /* 添加以下属性来确保内容不会超出容器 */
  overflow: hidden;
  box-sizing: border-box;
  .top-hr,
  .bottom-hr {
    margin: 2px 0;
    border: none;
    height: 2px;
    background-color: #000;
    width: 100%;
  }

  .split-line {
    margin: 2px 0;
    border: none;
    height: 1px;
    background-color: #000;
    width: 100%;
  }
  .receipt-header {
    margin: 0 3mm;
  }

  .receipt-body {
    margin: 0 3mm;
  }

  .receipt-bottom {
    margin: 0 3mm;
    line-height: 15px;
    .bottom-info-row {
      display: flex;
      flex-direction: row;
      justify-content: center;
      align-items: center;
      width: 100%;
    }

    .bottom-item {
      display: flex;
      flex-direction: row;
      align-items: center;
    }

    .operator-item {
      flex: 2;
    }

    .inspector-item {
      flex: 2;
    }

    .date-item {
      flex: 2.5;
    }

    .bottom-label {
      font-weight: bold;
      margin-right: 5px;
      white-space: nowrap;
    }

    .bottom-value {
      flex: 1;
      text-align: center;
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 1;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }
  .company-name-container {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
  }

  .company-name {
    font-size: 17px;
    font-weight: bold;
  }
  .info-row {
    line-height: 15px;
  }
  .info-row label {
    width: 13mm;
    text-align-last: justify;
    font-weight: bold;
    flex-shrink: 0;
    font-size: 12px;
    margin-right: 1mm;
  }
  .span-content-hidden {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 1;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .info-row span {
    font-size: 12px;
    line-height: 15px;
  }
  .qr-section canvas {
    max-width: 100%;
    max-height: 100%;
  }

  .horizontal-qr {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-around;
    min-height: 80px;
    margin: 0 -4px;
  }

  .horizontal-qr .qr-info {
    margin-bottom: 0;
    margin-left: 10px;
  }

  .border-qty {
    border: 1px solid #000;
    height: 80px;
    width: 80px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    text-align: center;
    border-radius: 10px;
  }

  .info-row {
    display: flex;
    margin-bottom: 1px;
  }
  .work-order-content {
    flex: 1;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 12px;
  }

  .work-order-main {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .work-order-no {
    font-weight: normal;
    flex: 1;
  }

  .sfc-content {
    font-weight: normal;
    flex: 2;
  }
  .standard-capacity-main {
    display: flex;
    gap: 5px;
  }
  .standard-capacity {
    flex: 2;
  }
  .standard-person {
    flex: 1;
  }
  .version-text {
    font-weight: bold;
    white-space: nowrap;
    flex-shrink: 0;
  }
}

/* 适配97×84-3尺寸的内容样式 */
.size9784-3 {
  width: 97mm;
  height: 84mm;
  font-size: 13px;
  padding: 10px 5px;
  .receipt-header {
    margin: 0 3mm;
  }

  .receipt-body {
    margin: 0 3mm;
    display: flex;
    flex-direction: row;
  }
  .content-section {
    flex: 3;
  }
  .receipt-bottom {
    margin: 0 3mm;
    line-height: 15px;
    .bottom-info-row {
      display: flex;
      flex-direction: row;
      justify-content: center;
      align-items: center;
      width: 100%;
    }

    .bottom-item {
      display: flex;
      flex-direction: row;
      align-items: center;
    }

    .operator-item {
      flex: 2;
    }

    .inspector-item {
      flex: 2;
    }

    .date-item {
      flex: 2.5;
    }

    .bottom-label {
      font-weight: bold;
      margin-right: 5px;
      white-space: nowrap;
    }

    .bottom-value {
      flex: 1;
      text-align: center;
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 1;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }
  .qr-section canvas {
    max-width: 90%;
    max-height: 90%;
  }

  .top-hr,
  .bottom-hr {
    margin: 4px 3mm 4px 3mm;
    height: 2px;
  }

  .receipt-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 2px;
  }

  /* 公司名称容器 */
  .company-name-container {
    text-align: center;
    width: 100%;
  }

  .company-name {
    font-size: 14px;
    font-weight: bold;
    display: block;
  }

  /* 调整二维码和工单号的整体布局 */
  .qr-section {
    flex: 1.5;
    padding-left: 5px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-start;
  }

  .qr-section canvas {
    width: 100%;
    height: auto;
    max-width: 100%;
    max-height: 100%;
  }

  .info-row {
    line-height: 15px;
    margin-bottom: 2px;
  }

  .info-row label {
    width: 13mm;
    text-align-last: justify;
    font-weight: bold;
    flex-shrink: 0;
    font-size: 12px;
    margin-right: 1mm;
  }

  .span-content-hidden {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 1;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .info-row span {
    font-size: 12px;
    line-height: 15px;
  }
  .qr-section canvas {
    max-width: 100%;
    max-height: 100%;
  }
  .split-line {
    margin: 5px 0;
    border: none;
    height: 1px;
    background-color: #000;
    width: 100%;
  }
}

/* 印章效果样式 */
.seal-stamp-container {
  position: relative;
  width: 120px;
  height: 30px;
  display: flex;
  align-items: center;
}

.seal-stamp {
  position: absolute;
  font-size: 30px;
  font-weight: bold;
  color: #c00000;
  text-align: center;
  line-height: 1;
  transform: rotate(0deg);
  text-shadow: 2px 2px 2px rgba(0, 0, 0, 0.3);

  background-color: transparent;
  border: 3px solid #c00000;
  border-radius: 50%;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}
/*
.seal-intensive {
  margin-right: 60px;
}
*/

.seal-mantissa {
  margin-left: 60px;
}

/* 响应式调整 */
@media screen and (max-width: 992px) {
  .el-container {
    flex-direction: column;
    height: auto;
  }

  .el-aside {
    width: 100% !important;
    height: auto;
    border-right: none;
    border-bottom: 1px solid #e6e6e6;
  }

  .preview-content {
    padding: 10px;
  }
}

.radio-no-label {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: -12px;
}
.radio-no-label :deep(.el-radio__label) {
  display: none;
}
.bom-filter {
  width: 100%;
}
</style>
