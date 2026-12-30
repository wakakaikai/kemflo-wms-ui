<template>
  <div class="p-2 point-page">
    <transition :enter-active-class="proxy?.animate.searchAnimate.enter" :leave-active-class="proxy?.animate.searchAnimate.leave">
      <div v-show="showSearch" class="mb-[10px]">
        <el-card shadow="hover" class="search-card">
          <el-form ref="queryFormRef" :model="queryParams" :inline="true">
            <el-form-item v-if="!routeDeviceId" :label="$t('common.fields.device')" prop="deviceId">
              <el-select v-model="queryParams.deviceId" clearable filterable :placeholder="$t('iot.point.allDevices')" style="width: 200px" @change="handleQuery">
                <el-option v-for="item in deviceOptions" :key="toIdStr(item.id)" :label="item.deviceName" :value="toIdStr(item.id)" />
              </el-select>
            </el-form-item>
            <el-form-item :label="$t('common.fields.pointCode')" prop="pointCode">
              <el-input v-model="queryParams.pointCode" :placeholder="$t('common.fields.pointCode')" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item :label="$t('common.fields.pointName')" prop="pointName">
              <el-input v-model="queryParams.pointName" :placeholder="$t('common.fields.pointName')" clearable @keyup.enter="handleQuery" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleQuery">{{ $t('common.action.search') }}</el-button>
              <el-button icon="Refresh" @click="resetQuery">{{ $t('common.action.reset') }}</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </div>
    </transition>

    <el-card shadow="hover" class="list-card">
      <template #header>
        <div class="list-header">
          <div class="list-header__left">
            <el-button v-if="routeDeviceId" class="back-btn" type="primary" link icon="ArrowLeft" @click="router.push('/iot/device')"> {{ $t('iot.common.backToDevices') }} </el-button>
            <div class="list-title">
              <el-icon class="list-title__icon"><Coin /></el-icon>
              <span>{{ isTcpClientDevice ? $t('iot.point.dataParsing') : $t('iot.auto.collectionPoint_5811d7') }}</span>
            </div>
            <el-tag v-if="headerDeviceName" type="primary" effect="plain" round class="device-chip">
              {{ headerDeviceName }}
            </el-tag>
            <el-tag v-if="protocolLabel" effect="plain" round>
              {{ protocolLabel }}
            </el-tag>
            <div class="stat-chips">
              <span class="stat-chip">{{ $t('common.label.total') }} {{ total }} {{ $t('common.label.items') }}</span>
              <span class="stat-chip good">{{ $t('iot.auto.good_9d2c3d') }} {{ qualityStats.good }}</span>
              <span class="stat-chip warn">{{ $t('iot.auto.notSure_aa253a') }} {{ qualityStats.uncertain }}</span>
              <span class="stat-chip bad">{{ $t('iot.auto.bad_fb3284') }} {{ qualityStats.bad }}</span>
            </div>
          </div>
          <div class="list-header__right">
            <el-tooltip :disabled="!!currentDeviceId" :content="$t('iot.point.selectADeviceBeforeReadingData')" placement="top" effect="dark">
              <span>
                <el-button v-hasPermi="['iot:device:query']" type="success" plain icon="DataLine" :loading="reading" :disabled="!currentDeviceId" @click="handleRead"> {{ $t('iot.common.readData') }} </el-button>
              </span>
            </el-tooltip>
            <el-button v-hasPermi="['iot:point:add']" type="primary" plain icon="Plus" @click="handleAdd">{{ $t('common.action.add') }}</el-button>
            <el-tooltip :disabled="!!currentDeviceId" :content="$t('iot.point.selectDeviceFirst')" placement="top" effect="dark">
              <span>
                <el-button v-hasPermi="['iot:point:edit']" type="warning" plain icon="Setting" :disabled="!currentDeviceId" @click="openDisplayConfig">{{ $t('iot.point.collectionViewSettings') }}</el-button>
              </span>
            </el-tooltip>
            <el-button v-hasPermi="['iot:point:remove']" type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()"> {{ $t('common.action.delete') }}</el-button>
            <right-toolbar v-model:show-search="showSearch" @query-table="getList" />
          </div>
        </div>
      </template>

      <el-table v-loading="loading" :data="pointList" border stripe class="point-table" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="50" align="center" />
        <el-table-column v-if="!routeDeviceId" :label="$t('common.fields.device')" min-width="140" show-overflow-tooltip>
          <template #default="scope">
            {{ resolveDeviceName(scope.row) }}
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.pointCode')" prop="pointCode" min-width="130">
          <template #default="scope">
            <code class="code-text">{{ scope.row.pointCode }}</code>
          </template>
        </el-table-column>
        <el-table-column :label="isTcpClientDevice ? $t('common.fields.description') : $t('common.fields.pointName')" prop="pointName" min-width="120" show-overflow-tooltip />
        <el-table-column :label="isTcpClientDevice ? $t('common.label.dataAddress') : $t('common.fields.pointAddress')" prop="tagAddress" min-width="200" show-overflow-tooltip>
          <template #default="scope">
            <code class="addr-text">{{ scope.row.tagAddress }}</code>
          </template>
        </el-table-column>
        <el-table-column v-if="isTcpClientDevice" :label="$t('common.fields.type')" prop="dataType" width="100" align="center" />
        <el-table-column v-if="isTcpClientDevice" :label="$t('iot.point.factor')" prop="scaleFactor" width="90" align="center" />
        <el-table-column v-if="isModbusDeviceList" :label="$t('iot.point.functionCodeLabel')" min-width="200" show-overflow-tooltip>
          <template #default="scope">
            <span class="poll-fc-label" :title="modbusFunctionHintFromTag(scope.row.tagAddress)">
              {{ modbusFunctionLabelFromTag(scope.row.tagAddress) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column v-if="isModbusDeviceList" :label="$t('iot.point.dataFormat')" width="130" show-overflow-tooltip>
          <template #default="scope">
            {{ plcFormatLabel(scope.row.displayFormat, scope.row.byteOrder, scope.row.dataType) }}
          </template>
        </el-table-column>
        <el-table-column :label="$t('iot.point.readWrite')" align="center" width="88">
          <template #default="scope">
            <el-tag size="small" effect="light" :type="rwModeTag(scope.row.rwMode)" round>
              {{ rwModeLabel(scope.row.rwMode) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column :label="$t('iot.point.currentValue')" min-width="130">
          <template #default="scope">
            <div class="value-cell">
              <span class="value-text" :class="{ empty: isEmptyValue(scope.row.currentValue) }">
                {{ formatPointValue(scope.row) }}
              </span>
              <span v-if="scope.row.unit" class="unit-text">{{ scope.row.unit }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column :label="$t('iot.point.quality')" align="center" width="100">
          <template #default="scope">
            <el-tag size="small" effect="light" round :type="qualityTag(scope.row.quality)">
              {{ qualityLabel(scope.row.quality) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column :label="$t('iot.point.collectionTime')" align="center" width="170">
          <template #default="scope">
            <span class="time-text">{{ proxy?.parseTime(scope.row.collectTime) || '—' }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.label.operations')" fixed="right" width="150" align="center">
          <template #default="scope">
            <div class="point-ops">
              <el-button v-hasPermi="['iot:point:edit']" link type="primary" icon="Edit" @click="handleUpdate(scope.row)">{{ $t('common.fields.edit') }}</el-button>
              <el-button v-hasPermi="['iot:point:remove']" link type="danger" icon="Delete" @click="handleDelete(scope.row)">{{ $t('common.action.delete') }}</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </el-card>

    <IotReadCollectDialog v-if="!isTcpClientDevice" v-model:visible="readDialog.visible" :title="readDialog.title" :rows="readDialog.rows" :refreshing="reading" :empty-text="$t('iot.common.configureDataPointsFirst')" @refresh="handleRead" />
    <TcpCollectDialog v-else v-model:visible="tcpReadDialog.visible" :title="tcpReadDialog.title" :raw-payload="tcpReadDialog.rawPayload" :messages="tcpReadDialog.messages" :points="tcpReadDialog.points" :refreshing="reading" @refresh="handleRead" />

    <el-dialog v-model="displayConfigDialog.visible" :title="displayConfigDialog.title" width="980px" destroy-on-close append-to-body class="display-config-dialog">
      <el-table v-loading="displayConfigLoading" :data="displayConfigRows" border stripe max-height="560">
        <el-table-column :label="$t('common.fields.pointCode')" prop="pointCode" min-width="130">
          <template #default="scope">
            <code class="code-text">{{ scope.row.pointCode }}</code>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.pointName')" prop="pointName" min-width="130" show-overflow-tooltip />
        <el-table-column :label="$t('common.label.show')" width="90" align="center">
          <template #default="scope">
            <el-switch v-model="scope.row.displayEnabled" active-value="1" inactive-value="0" />
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.displayName')" min-width="150">
          <template #default="scope">
            <el-input v-model="scope.row.displayName" :placeholder="$t('iot.point.defaultPointName')" />
          </template>
        </el-table-column>
        <el-table-column :label="$t('iot.point.mode')" width="150">
          <template #default="scope">
            <el-select v-model="scope.row.displayMode" clearable :placeholder="$t('iot.point.automatic')" style="width: 100%">
              <el-option v-for="item in IOT_POINT_DISPLAY_MODE_OPTIONS" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.label.category')" min-width="130">
          <template #default="scope">
            <el-input v-model="scope.row.displayCategory" :placeholder="$t('iot.point.eGStatusTemperature')" />
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.fields.type')" width="150">
          <template #default="scope">
            <el-select v-model="scope.row.displayType" clearable :placeholder="$t('iot.point.automatic')" style="width: 100%">
              <el-option v-for="item in IOT_POINT_DISPLAY_TYPE_OPTIONS" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column :label="$t('common.label.sortOrder')" width="110">
          <template #default="scope">
            <el-input-number v-model="scope.row.displayOrder" :min="0" controls-position="right" style="width: 100%" />
          </template>
        </el-table-column>
      </el-table>
      <template #footer>
        <el-button type="primary" :loading="displayConfigSaving" @click="saveDisplayConfig">{{ $t('common.action.save') }}</el-button>
        <el-button @click="displayConfigDialog.visible = false">{{ $t('common.action.cancel') }}</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="dialog.visible" :title="dialog.title" width="760px" destroy-on-close append-to-body class="point-dialog">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <div class="form-section">
          <div class="form-section__title">{{ $t('common.label.generalInformation') }}</div>
          <el-row :gutter="16">
            <el-col v-if="!routeDeviceId" :span="24">
              <el-form-item :label="$t('common.fields.device')" prop="deviceId">
                <el-select v-model="form.deviceId" filterable :placeholder="$t('common.message.choose', { field: $t('common.fields.device') })" style="width: 100%" @change="onDeviceChange">
                  <el-option v-for="item in deviceOptions" :key="toIdStr(item.id)" :label="item.deviceName" :value="toIdStr(item.id)" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="isTcpClientDevice ? $t('common.fields.name') : $t('common.fields.pointCode')" prop="pointCode">
                <el-input v-model="form.pointCode" :placeholder="isTcpClientDevice ? $t('iot.auto.suchAsResultGr_e38562') : $t('iot.auto.suchAsTemperature_edcc56')" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="isTcpClientDevice ? $t('common.fields.description') : $t('common.fields.pointName')" prop="pointName">
                <el-input v-model="form.pointName" :placeholder="isTcpClientDevice ? $t('iot.auto.suchAsGroundResistance_f17f15') : $t('common.fields.pointName')" />
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <!-- TCP 数据解析 -->
        <div v-if="isTcpClientDevice" class="form-section">
          <div class="form-section__title">{{ $t('iot.point.dataParsing') }}</div>
          <el-row :gutter="16">
            <el-col :span="24">
              <el-form-item :label="$t('common.label.dataAddress')" prop="tagAddress">
                <el-input v-model="form.tagAddress" :placeholder="$t('iot.point.vGetdataTestStatusOrVGetdataGbValue')" />
<!--                <div class="form-tip">快捷：</div>
                <div class="tcp-expr-chips">
                  <el-button v-for="item in tcpExprPresets" :key="item" size="small" plain @click="form.tagAddress = `V.GetData(${item})`">{{ item }}</el-button>
                </div>-->
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('common.label.dataType')" prop="dataType">
                <el-select v-model="form.dataType" style="width: 100%">
                  <el-option v-for="item in IOT_DATA_TYPE_OPTIONS" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('iot.point.readWrite')" prop="rwMode">
                <el-select v-model="form.rwMode" style="width: 100%">
                  <el-option v-for="item in IOT_READ_WRITE_OPTIONS" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <!-- Modbus 读写定义 -->
        <div v-if="protocolGroup === 'modbus'" class="form-section poll-section">
          <div class="form-section__title">{{ $t('iot.point.accessMode') }}</div>
          <div class="poll-rw-grid">
            <div class="poll-rw-row">
              <label class="poll-rw-label">{{ $t('iot.point.functionCode') }}</label>
              <el-select v-model="modbusFunction" class="poll-rw-control poll-fc-select" @change="onModbusFunctionChange">
                <el-option v-for="item in IOT_MODBUS_FUNCTION_OPTIONS" :key="item.value" :label="item.label" :value="item.value">
                  <div class="poll-fc-option">
                    <span class="poll-fc-option__en">{{ item.label }}</span>
                    <span class="poll-fc-option__zh">{{ item.hint }}</span>
                  </div>
                </el-option>
              </el-select>
              <span class="poll-rw-hint">{{ modbusFunctionHintText }}</span>
            </div>
            <div class="poll-rw-row">
              <label class="poll-rw-label">{{ $t('iot.point.address') }}</label>
              <el-input-number v-model="addrBuilder.address" class="poll-rw-control poll-rw-number" :min="0" :max="65535" :step="1" controls-position="right" @change="syncModbusAddress" />
              <span class="poll-rw-hint">{{ $t('iot.auto.startingFrom_1732fd') }}{{ modbusHumanAddrHint }}{{ $t('iot.auto.floatOccupiesConsecutiveRegisters_8d4111') }}</span>
            </div>
            <div class="poll-rw-row">
              <label class="poll-rw-label">{{ $t('common.label.quantity') }}</label>
              <el-input-number v-model="modbusQuantity" class="poll-rw-control poll-rw-number" :min="1" :max="form.dataType === 'STRING' ? 254 : 999" :step="1" :disabled="!quantityEditable" controls-position="right" @change="onModbusQuantityChange" />
              <span class="poll-rw-hint">{{ registerQuantityHint }}</span>
            </div>
          </div>
          <div class="poll-addr-preview">
            {{ $t('iot.point.pointAddress') }}<code>{{ form.tagAddress || generatedAddress || '—' }}</code>
          </div>
        </div>

        <!-- 数据格式（Format 与数据类型合并，选项英文） -->
        <div v-if="!isTcpClientDevice" class="form-section poll-section">
          <div class="form-section__title">{{ $t('iot.point.dataFormat') }}</div>
          <el-row :gutter="16">
            <el-col v-if="showPlcFormat" :span="16">
              <el-form-item :label="$t('common.label.dataType')" prop="plcFormat">
                <el-select v-model="plcFormat" class="poll-format-select" style="width: 100%" placeholder="Float CD AB" @change="onPlcFormatChange">
                  <el-option-group v-for="(group, gi) in pollUnifiedFormatGroups" :key="gi" :label="group.label" class="poll-format-group">
                    <el-option v-for="item in group.options" :key="item.value" :label="item.label" :value="item.value" />
                  </el-option-group>
                </el-select>
                <div v-if="protocolGroup === 'mc'" class="form-tip">{{ $t('iot.point.mcUsesLittleEndianDecodingByteOrderIsShownForCompatibilityTheDataTypeDeterminesDecoding') }}</div>
              </el-form-item>
            </el-col>
            <el-col :span="showPlcFormat ? 8 : 24">
              <el-form-item :label="$t('iot.point.readWrite')" prop="rwMode">
                <el-select v-model="form.rwMode" style="width: 100%">
                  <el-option v-for="item in IOT_READ_WRITE_OPTIONS" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <!-- S7 / 三菱 MC 地址 -->
        <div v-if="protocolGroup !== 'modbus' && protocolGroup !== 'other' && !isTcpClientDevice" class="form-section">
          <div class="form-section__title">{{ $t('iot.point.addressSettings') }}</div>
          <el-row :gutter="16">
            <el-col :span="24">
              <el-form-item :label="$t('iot.point.addressGeneration')">
                <div class="addr-builder">
                  <div class="addr-builder__toolbar">
                    <el-tag size="small" effect="plain" type="info">{{ protocolLabel }}</el-tag>
                    <el-switch v-model="addrAutoGenerate" inline-prompt :active-text="$t('iot.point.automatic')" :inactive-text="$t('iot.point.manual')" />
                    <el-button size="small" type="primary" plain icon="MagicStick" @click="applyGeneratedAddress">{{ $t('iot.point.generateAddress') }}</el-button>
                  </div>

                  <el-row :gutter="12">
                    <el-col :span="10">
                      <div class="addr-field">
                        <span class="addr-field__label">{{ $t('iot.point.areaType') }}</span>
                        <el-select v-model="addrBuilder.area" style="width: 100%" :disabled="!addrAutoGenerate" @change="syncGeneratedAddress">
                          <el-option v-for="item in addressAreaOptions" :key="item.value" :label="item.label" :value="item.value" />
                        </el-select>
                      </div>
                    </el-col>
                    <el-col v-if="protocolGroup === 's7' && addrBuilder.area === 'DB'" :span="7">
                      <div class="addr-field">
                        <span class="addr-field__label">{{ $t('iot.point.dbNumber') }}</span>
                        <el-input-number v-model="addrBuilder.dbNumber" :min="1" :step="1" controls-position="right" style="width: 100%" :disabled="!addrAutoGenerate" @change="syncGeneratedAddress" />
                      </div>
                    </el-col>
                    <el-col v-if="protocolGroup === 's7'" :span="7">
                      <div class="addr-field">
                        <span class="addr-field__label">{{ $t('iot.point.byteOffset') }}</span>
                        <el-input-number v-model="addrBuilder.byteOffset" :min="0" :step="1" controls-position="right" style="width: 100%" :disabled="!addrAutoGenerate" @change="syncGeneratedAddress" />
                      </div>
                    </el-col>
                    <el-col v-if="protocolGroup === 's7' && form.dataType === 'BOOL'" :span="7">
                      <div class="addr-field">
                        <span class="addr-field__label">{{ $t('iot.point.bitOffset') }}</span>
                        <el-input-number v-model="addrBuilder.bitOffset" :min="0" :max="7" :step="1" controls-position="right" style="width: 100%" :disabled="!addrAutoGenerate" @change="syncGeneratedAddress" />
                      </div>
                    </el-col>
                    <el-col v-if="form.dataType === 'STRING'" :span="7">
                      <div class="addr-field">
                        <span class="addr-field__label">{{ $t('iot.point.stringLength') }}</span>
                        <el-input-number v-model="addrBuilder.stringLength" :min="1" :max="254" :step="1" controls-position="right" style="width: 100%" :disabled="!addrAutoGenerate" @change="syncGeneratedAddress" />
                      </div>
                    </el-col>
                  </el-row>

                  <div class="addr-preview">
                    {{ $t('iot.point.previewLabel') }}<code>{{ generatedAddress || $t('iot.auto.pleaseCompleteTheAddress_861c6c') }}</code>
                  </div>
                  <div v-if="protocolGroup === 'mc' && ['X', 'Y', 'W', 'B'].includes(addrBuilder.area)" class="form-tip">{{ $t('iot.point.xYWBUseHexadecimalNumbersForAFUseManualInputEgX1fOrW2aUint') }}</div>
                </div>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item :label="$t('common.fields.pointAddress')" prop="tagAddress">
                <el-input v-model="form.tagAddress" :placeholder="addressPlaceholder" :readonly="addrAutoGenerate" @input="onTagAddressManualInput" />
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <div v-if="protocolGroup === 'other'" class="form-section">
          <div class="form-section__title">{{ $t('common.fields.pointAddress') }}</div>
          <el-form-item :label="$t('common.fields.address')" prop="tagAddress">
            <el-input v-model="form.tagAddress" :placeholder="$t('iot.point.enterThePointAddressForTheProtocol')" />
          </el-form-item>
        </div>

        <div class="form-section">
          <div class="form-section__title">{{ $t('iot.point.conversionAndDisplay') }}</div>
          <el-row :gutter="16">
            <el-col v-if="isNumericPoint" :span="12">
              <el-form-item :label="$t('iot.point.factor')" prop="scaleFactor">
                <el-input-number v-model="form.scaleFactor" :step="0.1" controls-position="right" style="width: 100%" />
                <div class="form-tip">{{ $t('iot.point.numericValuesRawValueFactor') }}</div>
              </el-form-item>
            </el-col>
            <el-col v-if="isNumericPoint" :span="12">
              <el-form-item :label="$t('iot.point.offset')" prop="offsetValue">
                <el-input-number v-model="form.offsetValue" :step="0.1" controls-position="right" style="width: 100%" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('common.fields.unit')" prop="unit">
                <el-input v-model="form.unit" :placeholder="$t('iot.point.eGKpa')" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('common.label.sortOrder')" prop="sortOrder">
                <el-input-number v-model="form.sortOrder" :min="0" controls-position="right" style="width: 100%" />
              </el-form-item>
            </el-col>
          </el-row>
        </div>
        <div class="form-section">
          <div class="form-section__title">{{ $t('iot.point.dashboardDisplay') }}</div>
          <el-row :gutter="16">
            <el-col :span="12">
              <el-form-item :label="$t('iot.point.visible')" prop="displayEnabled">
                <el-switch v-model="form.displayEnabled" active-value="1" inactive-value="0" :active-text="$t('common.label.show')" :inactive-text="$t('common.label.hide')" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('common.fields.displayName')" prop="displayName">
                <el-input v-model="form.displayName" :placeholder="$t('iot.point.leaveBlankToUseThePointName')" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('iot.point.displayMode')" prop="displayMode">
                <el-select v-model="form.displayMode" clearable :placeholder="$t('iot.point.autoDetectWhenUnset')" style="width: 100%">
                  <el-option v-for="item in IOT_POINT_DISPLAY_MODE_OPTIONS" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('iot.point.displayCategory')" prop="displayCategory">
                <el-input v-model="form.displayCategory" :placeholder="$t('iot.point.eGStatusClampingInjectionTemperature')" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('common.label.displayType')" prop="displayType">
                <el-select v-model="form.displayType" clearable :placeholder="$t('iot.point.autoDetectWhenUnset')" style="width: 100%">
                  <el-option v-for="item in IOT_POINT_DISPLAY_TYPE_OPTIONS" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('common.fields.displayOrderField')" prop="displayOrder">
                <el-input-number v-model="form.displayOrder" :min="0" controls-position="right" style="width: 100%" />
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </el-form>
      <template #footer>
        <el-button type="primary" @click="submitForm">{{ $t('common.action.confirm') }}</el-button>
        <el-button @click="dialog.visible = false">{{ $t('common.action.cancel') }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="IotPoint" lang="ts">
import { requiredFieldMessage, translateMessage } from '@/utils/i18n';
import { getCurrentInstance, ComponentInternalInstance, reactive, ref, toRefs, computed, onMounted, onActivated, onBeforeUnmount, onDeactivated, watch } from 'vue';
import type { ElFormInstance } from 'element-plus';
import { Coin } from '@element-plus/icons-vue';
import { useRoute, useRouter } from 'vue-router';
import { getToken } from '@/utils/auth';
import { randomUUID } from '@/utils/randomUUID';
import { createManagedEventSource } from '@/utils/managedEventSource';
import { listPoint, getPoint, addPoint, updatePoint, getPointDisplayConfig, savePointDisplayConfig, delPoint } from '@/api/iot/point';
import { PointDisplayConfigForm, PointForm, PointQuery, PointVO } from '@/api/iot/point/types';
import { listDevice, getDevice, readDevicePoints, readDeviceTcpPoints, PointReadItem, TcpMessageItem } from '@/api/iot/device';
import { TcpMessageEvent } from '@/api/iot/device/types';
import { DeviceVO } from '@/api/iot/device/types';
import IotReadCollectDialog from '@/views/iot/components/IotReadCollectDialog.vue';
import TcpCollectDialog from '@/views/iot/components/TcpCollectDialog.vue';

// ===== iot-options (inlined) =====
/** IoT 工业协议选项 */

interface IotOption {
  label: string;
  value: string;
  elTagType?: string;
}

const IOT_PROTOCOL_OPTIONS: IotOption[] = [
  { label: 'Mitsubishi MC', value: 'mc' },
  { label: 'Modbus TCP', value: 'modbus-tcp' },
  { label: 'Modbus RTU', value: 'modbus-rtu' },
  { label: 'Siemens S7', value: 's7' },
  { label: 'OPC UA', value: 'opcua' },
  { label: 'EtherNet/IP', value: 'eip' },
  { label: 'Beckhoff ADS', value: 'ads' },
  { label: 'TCP Client', value: 'tcp-client' }
];

/** 传输链路协议（iot_device.transport_code） */
const IOT_TRANSPORT_OPTIONS: IotOption[] = [
  { label: translateMessage('iot.auto.tcpClient_e5e19d'), value: 'TCP_CLIENT' },
  { label: translateMessage('iot.auto.rs232SerialPort_6b34e9'), value: 'SERIAL_RS232' },
  { label: translateMessage('iot.auto.rs485SerialPort_1ca2bb'), value: 'SERIAL_RS485' }
];

/** 历史传输编码兼容映射 */
const TRANSPORT_ALIAS_MAP: Record<string, string> = {
  tcp: 'TCP_CLIENT',
  'tcp-client': 'TCP_CLIENT',
  tcpclient: 'TCP_CLIENT',
  tcp_client: 'TCP_CLIENT',
  TCP_CLIENT: 'TCP_CLIENT',
  udp: 'udp',
  serial: 'SERIAL_RS232',
  rs232: 'SERIAL_RS232',
  'serial-rs232': 'SERIAL_RS232',
  serial_rs232: 'SERIAL_RS232',
  SERIAL_RS232: 'SERIAL_RS232',
  rs485: 'SERIAL_RS485',
  'serial-rs485': 'SERIAL_RS485',
  serial_rs485: 'SERIAL_RS485',
  SERIAL_RS485: 'SERIAL_RS485'
};

function normalizeTransportValue(value?: string): string {
  if (!value) return '';
  const raw = value.trim();
  const key = raw.toLowerCase().replace(/[\s]+/g, '-').replace(/_/g, '-');
  const compact = key.replace(/-/g, '');
  return (
    TRANSPORT_ALIAS_MAP[raw] ||
    TRANSPORT_ALIAS_MAP[key] ||
    TRANSPORT_ALIAS_MAP[compact] ||
    TRANSPORT_ALIAS_MAP[raw.toUpperCase()] ||
    raw
  );
}

function isTcpTransport(value?: string): boolean {
  return normalizeTransportValue(value) === 'TCP_CLIENT';
}

function isSerialTransport(value?: string): boolean {
  const v = normalizeTransportValue(value);
  return v === 'SERIAL_RS232' || v === 'SERIAL_RS485';
}

const IOT_ONLINE_STATUS_OPTIONS: IotOption[] = [
  { label: translateMessage('iot.auto.offline_211357'), value: '0', elTagType: 'info' },
  { label: translateMessage('common.label.onlineSessions'), value: '1', elTagType: 'success' }
];

const IOT_DATA_TYPE_OPTIONS: IotOption[] = [
  { label: translateMessage('iot.auto.intBitSigned_28b8b6'), value: 'INT' },
  { label: translateMessage('iot.auto.uintBitUnsigned_58fe22'), value: 'UINT' },
  { label: translateMessage('iot.auto.dintBitSigned_1a5930'), value: 'DINT' },
  { label: translateMessage('iot.auto.udintBitUnsigned_aeb2a1'), value: 'UDINT' },
  { label: translateMessage('iot.auto.floatRealBitFloating_b5a2d3'), value: 'FLOAT' },
  { label: translateMessage('iot.auto.doubleLrealBitFloating_ae5ec9'), value: 'DOUBLE' },
  { label: translateMessage('iot.auto.boolean_a091ff'), value: 'BOOL' },
  { label: translateMessage('iot.auto.string_4dc962'), value: 'STRING' }
];

/** 数值类型（可乘系数换算） */
function isNumericDataType(dataType?: string): boolean {
  const type = (dataType || '').toUpperCase();
  return type === 'INT' || type === 'UINT' || type === 'DINT' || type === 'UDINT' || type === 'FLOAT' || type === 'REAL' || type === 'DOUBLE' || type === 'LREAL' || type === 'WORD' || type === 'DWORD' || type === 'LONG';
}

function resolveScaleFactor(scaleFactor?: number | null): number {
  const n = Number(scaleFactor);
  return Number.isFinite(n) ? n : 1;
}

/** 数值类型：展示/采集值 = 原始值 × 系数；BOOL/STRING 原样返回 */
function applyNumericScale(raw: unknown, dataType?: string, scaleFactor?: number | null): unknown {
  if (raw == null || raw === '') return raw;
  if (!isNumericDataType(dataType)) return raw;
  const scale = resolveScaleFactor(scaleFactor);
  if (scale === 1) return raw;
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw * scale;
  if (typeof raw === 'string') {
    const text = raw.trim();
    if (!/^-?\d+(\.\d+)?([eE][+-]?\d+)?$/.test(text)) return raw;
    const num = Number(text);
    if (!Number.isFinite(num)) return raw;
    return num * scale;
  }
  return raw;
}

/** 显示格式（对齐 Modbus Poll） */
const IOT_DISPLAY_FORMAT_OPTIONS: IotOption[] = [
  { label: translateMessage('iot.auto.signed_c636ba'), value: 'SIGNED' },
  { label: translateMessage('iot.auto.unsigned_6ad22a'), value: 'UNSIGNED' },
  { label: translateMessage('iot.auto.hexadecimal_8e35f2'), value: 'HEX' },
  { label: 'ASCII - Hex', value: 'ASCII_HEX' },
  { label: translateMessage('iot.auto.binary_78ff74'), value: 'BINARY' }
];

/** Modbus Poll Format（数据类型 + 格式 + 字节序合一，选项英文） */
const IOT_POINT_DISPLAY_MODE_OPTIONS: IotOption[] = [
  { label: translateMessage('iot.auto.statusDisplayValueParameter_4eec4c'), value: 'current' },
  { label: translateMessage('iot.auto.setValueParameter_58a949'), value: 'setting' }
];

const IOT_POINT_DISPLAY_TYPE_OPTIONS: IotOption[] = [
  { label: translateMessage('iot.auto.valueCard_a2253e'), value: 'metric' },
  { label: translateMessage('iot.auto.statusIndication_c223ff'), value: 'indicator' }
];

interface IotPlcFormatOption {
  label: string;
  value: string;
  dataType: string;
  displayFormat: string;
  byteOrder: string;
}

interface IotPlcFormatGroup {
  label: string;
  options: IotPlcFormatOption[];
}

function plcFmt(
  label: string,
  value: string,
  dataType: string,
  displayFormat: string,
  byteOrder: string
): IotPlcFormatOption {
  return { label, value, dataType, displayFormat, byteOrder };
}

const POLL_FMT_INT_OPTIONS: IotPlcFormatOption[] = [
  plcFmt('Signed', 'SIGNED', 'INT', 'SIGNED', 'ABCD'),
  plcFmt('Unsigned', 'UNSIGNED', 'UINT', 'UNSIGNED', 'ABCD'),
  plcFmt('Hex', 'HEX', 'INT', 'HEX', 'ABCD'),
  plcFmt('ASCII - Hex', 'ASCII_HEX', 'INT', 'ASCII_HEX', 'ABCD'),
  plcFmt('Binary', 'BINARY', 'INT', 'BINARY', 'ABCD')
];

const POLL_FMT_LONG_OPTIONS: IotPlcFormatOption[] = [
  plcFmt('32-bit Signed (AB CD)', 'LONG_ABCD', 'DINT', 'SIGNED', 'ABCD'),
  plcFmt('32-bit Signed (CD AB)', 'LONG_CDAB', 'DINT', 'SIGNED', 'CDAB'),
  plcFmt('32-bit Signed (BA DC)', 'LONG_BADC', 'DINT', 'SIGNED', 'BADC'),
  plcFmt('32-bit Signed (DC BA)', 'LONG_DCBA', 'DINT', 'SIGNED', 'DCBA')
];

const POLL_FMT_ULONG_OPTIONS: IotPlcFormatOption[] = [
  plcFmt('32-bit Unsigned (AB CD)', 'ULONG_ABCD', 'UDINT', 'UNSIGNED', 'ABCD'),
  plcFmt('32-bit Unsigned (CD AB)', 'ULONG_CDAB', 'UDINT', 'UNSIGNED', 'CDAB'),
  plcFmt('32-bit Unsigned (BA DC)', 'ULONG_BADC', 'UDINT', 'UNSIGNED', 'BADC'),
  plcFmt('32-bit Unsigned (DC BA)', 'ULONG_DCBA', 'UDINT', 'UNSIGNED', 'DCBA')
];

const POLL_FMT_FLOAT_OPTIONS: IotPlcFormatOption[] = [
  plcFmt('32-bit Float (AB CD)', 'FLOAT_ABCD', 'FLOAT', 'SIGNED', 'ABCD'),
  plcFmt('32-bit Float (CD AB)', 'FLOAT_CDAB', 'FLOAT', 'SIGNED', 'CDAB'),
  plcFmt('32-bit Float (BA DC)', 'FLOAT_BADC', 'FLOAT', 'SIGNED', 'BADC'),
  plcFmt('32-bit Float (DC BA)', 'FLOAT_DCBA', 'FLOAT', 'SIGNED', 'DCBA')
];

const POLL_FMT_LINT_OPTIONS: IotPlcFormatOption[] = [
  plcFmt('64-bit Signed (AB CD EF GH)', 'LINT_ABCDEFGH', 'LINT', 'SIGNED', 'ABCDEFGH'),
  plcFmt('64-bit Signed (GH EF CD AB)', 'LINT_GHEFCDAB', 'LINT', 'SIGNED', 'GHEFCDAB'),
  plcFmt('64-bit Signed (BA DC FE HG)', 'LINT_BADCFEHG', 'LINT', 'SIGNED', 'BADCFEHG'),
  plcFmt('64-bit Signed (HG FE DC BA)', 'LINT_HGFEDCBA', 'LINT', 'SIGNED', 'HGFEDCBA')
];

const POLL_FMT_ULINT_OPTIONS: IotPlcFormatOption[] = [
  plcFmt('64-bit Unsigned (AB CD EF GH)', 'ULINT_ABCDEFGH', 'ULINT', 'UNSIGNED', 'ABCDEFGH'),
  plcFmt('64-bit Unsigned (GH EF CD AB)', 'ULINT_GHEFCDAB', 'ULINT', 'UNSIGNED', 'GHEFCDAB'),
  plcFmt('64-bit Unsigned (BA DC FE HG)', 'ULINT_BADCFEHG', 'ULINT', 'UNSIGNED', 'BADCFEHG'),
  plcFmt('64-bit Unsigned (HG FE DC BA)', 'ULINT_HGFEDCBA', 'ULINT', 'UNSIGNED', 'HGFEDCBA')
];

const POLL_FMT_DOUBLE_OPTIONS: IotPlcFormatOption[] = [
  plcFmt('64-bit Double (AB CD EF GH)', 'DOUBLE_ABCDEFGH', 'DOUBLE', 'SIGNED', 'ABCDEFGH'),
  plcFmt('64-bit Double (GH EF CD AB)', 'DOUBLE_GHEFCDAB', 'DOUBLE', 'SIGNED', 'GHEFCDAB'),
  plcFmt('64-bit Double (BA DC FE HG)', 'DOUBLE_BADCFEHG', 'DOUBLE', 'SIGNED', 'BADCFEHG'),
  plcFmt('64-bit Double (HG FE DC BA)', 'DOUBLE_HGFEDCBA', 'DOUBLE', 'SIGNED', 'HGFEDCBA')
];

const POLL_FMT_STRING_OPTIONS: IotPlcFormatOption[] = [
  plcFmt('String AB CD', 'STR_ABCD', 'STRING', 'SIGNED', 'ABCD'),
  plcFmt('String CD AB', 'STR_CDAB', 'STRING', 'SIGNED', 'CDAB')
];

const POLL_UNIFIED_FORMAT_OPTIONS: IotPlcFormatOption[] = [
  ...POLL_FMT_INT_OPTIONS,
  ...POLL_FMT_LONG_OPTIONS,
  ...POLL_FMT_ULONG_OPTIONS,
  ...POLL_FMT_FLOAT_OPTIONS,
  ...POLL_FMT_LINT_OPTIONS,
  ...POLL_FMT_ULINT_OPTIONS,
  ...POLL_FMT_DOUBLE_OPTIONS,
  ...POLL_FMT_STRING_OPTIONS
];

/** Poll 完整 Format 分组（选项英文，与 Modbus Poll 菜单一致） */
function resolvePollUnifiedFormatGroups(): IotPlcFormatGroup[] {
  return [
    { label: translateMessage('iot.auto.bitRegister_04d344'), options: POLL_FMT_INT_OPTIONS },
    { label: translateMessage('iot.auto.bitSigned_8902da'), options: POLL_FMT_LONG_OPTIONS },
    { label: translateMessage('iot.auto.bitUnsigned_d34d34'), options: POLL_FMT_ULONG_OPTIONS },
    { label: translateMessage('iot.auto.bitFloatingPoint_d08dde'), options: POLL_FMT_FLOAT_OPTIONS },
    { label: translateMessage('iot.auto.bitSigned_d43d07'), options: POLL_FMT_LINT_OPTIONS },
    { label: translateMessage('iot.auto.bitUnsigned_cc21d5'), options: POLL_FMT_ULINT_OPTIONS },
    { label: translateMessage('iot.auto.bitDoublePrecision_9cf221'), options: POLL_FMT_DOUBLE_OPTIONS },
    { label: translateMessage('iot.auto.string_137ee7'), options: POLL_FMT_STRING_OPTIONS }
  ];
}

function flattenPlcFormatOptions(_dataType?: string): IotPlcFormatOption[] {
  return POLL_UNIFIED_FORMAT_OPTIONS;
}

function normalizePlcDataType(dataType?: string): string {
  const type = (dataType || '').toUpperCase();
  if (type === 'REAL') return 'FLOAT';
  if (type === 'LREAL') return 'DOUBLE';
  if (type === 'LONG') return 'DINT';
  if (type === 'DWORD') return 'UDINT';
  if (type === 'CHAR') return 'STRING';
  return type;
}

/** 反查 Poll Format 值 */
function encodePlcFormat(displayFormat?: string, byteOrder?: string, dataType?: string): string {
  const type = normalizePlcDataType(dataType);
  const display = (displayFormat || 'SIGNED').toUpperCase();
  const order = (byteOrder || defaultByteOrder(dataType)).toUpperCase();

  const exact = POLL_UNIFIED_FORMAT_OPTIONS.find(
    (o) =>
      normalizePlcDataType(o.dataType) === type &&
      o.displayFormat.toUpperCase() === display &&
      o.byteOrder.toUpperCase() === order
  );
  if (exact) return exact.value;

  if (type === 'FLOAT') {
    return POLL_FMT_FLOAT_OPTIONS.find((o) => o.byteOrder === order)?.value || 'FLOAT_CDAB';
  }
  if (type === 'DOUBLE') {
    return POLL_FMT_DOUBLE_OPTIONS.find((o) => o.byteOrder === order)?.value || 'DOUBLE_GHEFCDAB';
  }
  if (type === 'DINT' || type === 'LONG') {
    if (display === 'SIGNED') {
      return POLL_FMT_LONG_OPTIONS.find((o) => o.byteOrder === order)?.value || 'LONG_CDAB';
    }
  }
  if (type === 'UDINT' || type === 'DWORD') {
    return POLL_FMT_ULONG_OPTIONS.find((o) => o.byteOrder === order)?.value || 'ULONG_CDAB';
  }
  if (type === 'LINT') {
    return POLL_FMT_LINT_OPTIONS.find((o) => o.byteOrder === order)?.value || 'LINT_GHEFCDAB';
  }
  if (type === 'ULINT') {
    return POLL_FMT_ULINT_OPTIONS.find((o) => o.byteOrder === order)?.value || 'ULINT_GHEFCDAB';
  }
  if (type === 'STRING') {
    return order === 'CDAB' ? 'STR_CDAB' : 'STR_ABCD';
  }
  return POLL_FMT_INT_OPTIONS.find((o) => o.displayFormat === display)?.value || 'SIGNED';
}

/** Poll Format 值 → 数据类型 + displayFormat + byteOrder */
function decodePlcFormat(
  formatValue: string,
  _dataType?: string,
  current?: { dataType?: string; displayFormat?: string; byteOrder?: string }
): { dataType: string; displayFormat: string; byteOrder: string } {
  const option = POLL_UNIFIED_FORMAT_OPTIONS.find((o) => o.value === formatValue);
  if (!option) {
    return {
      dataType: current?.dataType || 'INT',
      displayFormat: current?.displayFormat || 'SIGNED',
      byteOrder: current?.byteOrder || defaultByteOrder(current?.dataType)
    };
  }
  return {
    dataType: option.dataType,
    displayFormat: option.displayFormat,
    byteOrder: option.byteOrder
  };
}

function defaultPlcFormat(_dataType?: string): string {
  return 'FLOAT_CDAB';
}

function plcFormatFieldTip(protocol?: string, dataType?: string): string {
  const type = normalizePlcDataType(dataType);
  if (isModbusProtocol(protocol) && type === 'FLOAT') {
    return '选项与 Modbus Poll Format 菜单一致；Float CD AB 占连续 2 个寄存器。';
  }
  if (isModbusProtocol(protocol) && type === 'DOUBLE') {
    return 'Double GH EF CD AB 为 64 位字交换（常用）。';
  }
  if (type === 'STRING') {
    return '字符串乱码时可试 String CD AB。';
  }
  return 'Signed/Unsigned/Hex/Binary 为 16 位；Long/Float/Double 为 32/64 位。';
}

/** 16/32 位字节序 */
const IOT_BYTE_ORDER_32_OPTIONS: IotOption[] = [
  { label: 'Long AB CD / Float AB CD', value: 'ABCD' },
  { label: 'Long CD AB / Float CD AB', value: 'CDAB' },
  { label: 'Long BA DC / Float BA DC', value: 'BADC' },
  { label: 'Long DC BA / Float DC BA', value: 'DCBA' }
];

/** 16 位寄存器字节序 */
const IOT_BYTE_ORDER_16_OPTIONS: IotOption[] = [
  { label: translateMessage('iot.auto.abDefault_314ad6'), value: 'ABCD' },
  { label: translateMessage('iot.auto.baByteExchange_18977e'), value: 'BA' }
];

/** 64 位双精度字节序 */
const IOT_BYTE_ORDER_64_OPTIONS: IotOption[] = [
  { label: 'Double AB CD EF GH', value: 'ABCDEFGH' },
  { label: 'Double GH EF CD AB', value: 'GHEFCDAB' },
  { label: 'Double BA DC FE HG', value: 'BADCFEHG' },
  { label: 'Double HG FE DC BA', value: 'HGFEDCBA' }
];

function resolveByteOrderOptions(dataType?: string): IotOption[] {
  const type = (dataType || '').toUpperCase();
  if (type === 'DOUBLE' || type === 'LREAL') return IOT_BYTE_ORDER_64_OPTIONS;
  if (type === 'FLOAT' || type === 'REAL' || type === 'DINT' || type === 'UDINT' || type === 'LONG' || type === 'DWORD') {
    return IOT_BYTE_ORDER_32_OPTIONS;
  }
  if (type === 'STRING' || type === 'CHAR') return IOT_BYTE_ORDER_32_OPTIONS;
  if (type === 'INT' || type === 'UINT' || type === 'WORD' || type === 'SHORT') return IOT_BYTE_ORDER_16_OPTIONS;
  return IOT_BYTE_ORDER_32_OPTIONS;
}

function defaultByteOrder(dataType?: string): string {
  const type = (dataType || '').toUpperCase();
  if (type === 'FLOAT' || type === 'REAL') {
    return 'CDAB';
  }
  if (type === 'DINT' || type === 'UDINT' || type === 'STRING' || type === 'CHAR') {
    return 'CDAB';
  }
  if (type === 'DOUBLE' || type === 'LREAL') return 'GHEFCDAB';
  return 'ABCD';
}

const IOT_READ_WRITE_OPTIONS: IotOption[] = [
  { label: translateMessage('iot.auto.readOnly_ffc1d0'), value: 'R' },
  { label: translateMessage('iot.auto.writeOnly_203f66'), value: 'W' },
  { label: translateMessage('iot.point.readWrite'), value: 'RW' }
];

const IOT_QUALITY_OPTIONS: IotOption[] = [
  { label: translateMessage('iot.auto.good_9d2c3d'), value: 'GOOD', elTagType: 'success' },
  { label: translateMessage('iot.auto.notSure_aa253a'), value: 'UNCERTAIN', elTagType: 'warning' },
  { label: translateMessage('iot.auto.bad_fb3284'), value: 'BAD', elTagType: 'danger' }
];

/** Modbus 功能码（Poll 英文 + 中文说明） */
interface IotModbusFunctionOption {
  /** Poll 英文标签 */
  label: string;
  /** 中文说明 */
  hint: string;
  value: string;
}

const IOT_MODBUS_FUNCTION_OPTIONS: IotModbusFunctionOption[] = [
  { label: '01 Read Coils (0x)', hint: translateMessage('iot.auto.readCoilBitAddress_62013e'), value: 'coil' },
  { label: '02 Read Discrete Inputs (1x)', hint: translateMessage('iot.auto.readDiscreteInputBit_cc5f67'), value: 'discrete-input' },
  { label: '03 Read Holding Registers (4x)', hint: translateMessage('iot.auto.readHoldingRegisterZone_c16ca4'), value: 'holding-register' },
  { label: '04 Read Input Registers (3x)', hint: translateMessage('iot.auto.readInputRegisterArea_086627'), value: 'input-register' }
];

function modbusFunctionHint(value?: string): string {
  const hit = IOT_MODBUS_FUNCTION_OPTIONS.find((o) => o.value === (value || '').toLowerCase());
  return hit?.hint || '';
}

function modbusAreaToFunction(area?: string): string {
  const hit = IOT_MODBUS_FUNCTION_OPTIONS.find((o) => o.value === (area || '').toLowerCase());
  return hit?.value || 'holding-register';
}

function modbusFunctionToArea(func?: string): string {
  const hit = IOT_MODBUS_FUNCTION_OPTIONS.find((o) => o.value === func);
  return hit?.value || 'holding-register';
}

function parseModbusAreaFromTag(tagAddress?: string): string {
  const match = (tagAddress || '').trim().match(/^(holding-register|input-register|coil|discrete-input)/i);
  return match ? match[1].toLowerCase() : 'holding-register';
}

function modbusFunctionLabelFromTag(tagAddress?: string): string {
  const area = parseModbusAreaFromTag(tagAddress);
  return IOT_MODBUS_FUNCTION_OPTIONS.find((o) => o.value === area)?.label || area;
}

function modbusFunctionHintFromTag(tagAddress?: string): string {
  const area = parseModbusAreaFromTag(tagAddress);
  return modbusFunctionHint(area);
}

/** Poll Quantity：本点位占用的寄存器/线圈数量 */
function resolveModbusRegisterQuantity(dataType?: string, stringLength = 10): number {
  const type = (dataType || '').toUpperCase();
  if (type === 'BOOL') return 1;
  if (type === 'INT' || type === 'UINT' || type === 'WORD') return 1;
  if (type === 'FLOAT' || type === 'REAL' || type === 'DINT' || type === 'UDINT' || type === 'LONG' || type === 'DWORD') return 2;
  if (type === 'DOUBLE' || type === 'LREAL' || type === 'LINT' || type === 'ULINT') return 4;
  if (type === 'STRING' || type === 'CHAR') return Math.max(1, Number(stringLength) || 1);
  return 1;
}

/** 人类可读 Format 标签（列表/预览） */
function plcFormatLabel(displayFormat?: string, byteOrder?: string, dataType?: string): string {
  const key = encodePlcFormat(displayFormat, byteOrder, dataType);
  const hit = flattenPlcFormatOptions(dataType).find((o) => o.value === key);
  return hit?.label || key;
}

/** 协议地址 ↔ PLC 4x/3x 人类地址（均从 1 起算） */
function modbusHumanAddress(protocolAddress: number): string {
  const addr = Math.max(0, Number(protocolAddress) || 0);
  return `4x ${40001 + addr} / 3x ${30001 + addr}`;
}

/** Modbus 地址区类型 */
const IOT_MODBUS_AREA_OPTIONS: IotOption[] = [
  { label: translateMessage('iot.auto.holdingRegisters4x_98f3f6'), value: 'holding-register' },
  { label: translateMessage('iot.auto.inputRegister3x_92fed8'), value: 'input-register' },
  { label: translateMessage('iot.auto.coil0x_d1d7f5'), value: 'coil' },
  { label: translateMessage('iot.auto.discreteInput1x_79ab98'), value: 'discrete-input' }
];

/** Siemens S7 地址区类型 */
const IOT_S7_AREA_OPTIONS: IotOption[] = [
  { label: translateMessage('iot.auto.dataBlockDb_fe529c'), value: 'DB' },
  { label: translateMessage('iot.auto.enterI_d9d312'), value: 'I' },
  { label: translateMessage('iot.auto.outputQ_4341c2'), value: 'Q' },
  { label: translateMessage('iot.auto.flagM_3ee509'), value: 'M' }
];

/** 三菱 MELSEC 软元件区（常用） */
const IOT_MC_AREA_OPTIONS: IotOption[] = [
  { label: translateMessage('iot.auto.dataRegisterDDecimal_758c5a'), value: 'D' },
  { label: translateMessage('iot.auto.internalRelayMDecimal_320ed2'), value: 'M' },
  { label: translateMessage('iot.auto.fileRegisterRDecimal_a9001d'), value: 'R' },
  { label: translateMessage('iot.auto.enterXHex_69f48d'), value: 'X' },
  { label: translateMessage('iot.auto.outputYHex_692a90'), value: 'Y' },
  { label: translateMessage('iot.auto.linkRegisterWHex_7578c2'), value: 'W' },
  { label: translateMessage('iot.auto.linkRelayBHex_eeae9f'), value: 'B' }
];

type IotAddressProtocolGroup = 'modbus' | 's7' | 'mc' | 'tcp' | 'other';

interface IotAddressBuilder {
  area: string;
  /** 协议地址（0 起） */
  address: number;
  dbNumber: number;
  byteOffset: number;
  bitOffset: number;
  stringLength: number;
  /** TCP Client 请求报文 */
  tcpRequest: string;
}

function normalizeProtocolValue(value?: string): string {
  if (!value) return '';
  const key = value.trim().toLowerCase().replace(/[\s_]+/g, '-');
  const compact = key.replace(/-/g, '');
  const map: Record<string, string> = {
    'modbus-tcp': 'modbus-tcp',
    modbustcp: 'modbus-tcp',
    modbus: 'modbus-tcp',
    'modbus-rtu': 'modbus-rtu',
    modbusrtu: 'modbus-rtu',
    mc: 'mc',
    melsec: 'mc',
    slmp: 'mc',
    'mc-protocol': 'mc',
    mcprotocol: 'mc',
    'mitsubishi-mc': 'mc',
    mitsubishimc: 'mc',
    s7: 's7',
    opcua: 'opcua',
    'opc-ua': 'opcua',
    eip: 'eip',
    ads: 'ads',
    'tcp-client': 'tcp-client',
    tcpclient: 'tcp-client',
    tcp: 'tcp-client'
  };
  return map[key] || map[compact] || key;
}

function getProtocolGroup(protocol?: string): IotAddressProtocolGroup {
  const value = normalizeProtocolValue(protocol);
  if (value.startsWith('modbus')) return 'modbus';
  if (value === 's7') return 's7';
  if (value === 'mc') return 'mc';
  if (value === 'tcp-client') return 'tcp';
  return 'other';
}

function createDefaultAddressBuilder(protocol?: string, dataType?: string): IotAddressBuilder {
  const group = getProtocolGroup(protocol);
  if (group === 'modbus') {
    return {
      area: dataType === 'BOOL' ? 'coil' : 'holding-register',
      address: 0,
      dbNumber: 1,
      byteOffset: 0,
      bitOffset: 0,
      stringLength: 10,
      tcpRequest: ''
    };
  }
  if (group === 's7') {
    return {
      area: 'DB',
      address: 1,
      dbNumber: 1,
      byteOffset: 0,
      bitOffset: 0,
      stringLength: 10,
      tcpRequest: ''
    };
  }
  if (group === 'mc') {
    return {
      area: dataType === 'BOOL' ? 'M' : 'D',
      address: 100,
      dbNumber: 1,
      byteOffset: 0,
      bitOffset: 0,
      stringLength: 16,
      tcpRequest: ''
    };
  }
  if (group === 'tcp') {
    return {
      area: '',
      address: 1,
      dbNumber: 1,
      byteOffset: 0,
      bitOffset: 0,
      stringLength: 10,
      tcpRequest: 'text:STATUS?'
    };
  }
  return {
    area: '',
    address: 1,
    dbNumber: 1,
    byteOffset: 0,
    bitOffset: 0,
    stringLength: 10,
    tcpRequest: ''
  };
}

function toModbusDataType(dataType?: string): string {
  switch ((dataType || '').toUpperCase()) {
    case 'BOOL':
      return 'BOOL';
    case 'FLOAT':
    case 'REAL':
      return 'REAL';
    case 'DOUBLE':
    case 'LREAL':
      return 'LREAL';
    case 'STRING':
    case 'CHAR':
      return 'CHAR';
    case 'UINT':
    case 'WORD':
      return 'UINT';
    case 'DINT':
    case 'LONG':
      return 'DINT';
    case 'UDINT':
    case 'DWORD':
      return 'UDINT';
    case 'INT':
    default:
      return 'INT';
  }
}

function toS7Access(dataType?: string): { access: string; plcType: string } {
  switch ((dataType || '').toUpperCase()) {
    case 'BOOL':
      return { access: 'DBX', plcType: 'BOOL' };
    case 'FLOAT':
    case 'REAL':
      return { access: 'DBD', plcType: 'REAL' };
    case 'DOUBLE':
    case 'LREAL':
      return { access: 'DBD', plcType: 'LREAL' };
    case 'STRING':
      return { access: 'DBB', plcType: 'STRING' };
    case 'DINT':
    case 'UDINT':
    case 'LONG':
      return { access: 'DBD', plcType: 'DINT' };
    case 'UINT':
      return { access: 'DBW', plcType: 'UINT' };
    case 'INT':
    default:
      return { access: 'DBW', plcType: 'INT' };
  }
}

function toS7SimpleAccess(area: 'I' | 'Q' | 'M', dataType?: string): { prefix: string; plcType: string } {
  switch ((dataType || '').toUpperCase()) {
    case 'BOOL':
      return { prefix: area, plcType: 'BOOL' };
    case 'FLOAT':
    case 'REAL':
      return { prefix: `${area}D`, plcType: 'REAL' };
    case 'DOUBLE':
    case 'LREAL':
      return { prefix: `${area}D`, plcType: 'LREAL' };
    case 'STRING':
      return { prefix: `${area}B`, plcType: 'STRING' };
    case 'DINT':
    case 'UDINT':
    case 'LONG':
      return { prefix: `${area}D`, plcType: 'DINT' };
    case 'INT':
    default:
      return { prefix: `${area}W`, plcType: 'INT' };
  }
}

/** 根据协议/区类型/数据类型生成点位地址 */
function buildPlcTagAddress(protocol: string | undefined, dataType: string | undefined, builder: IotAddressBuilder): string {
  const group = getProtocolGroup(protocol);
  const address = Math.max(0, Number(builder.address) || 0);
  const dbNumber = Math.max(1, Number(builder.dbNumber) || 1);
  const byteOffset = Math.max(0, Number(builder.byteOffset) || 0);
  const bitOffset = Math.min(7, Math.max(0, Number(builder.bitOffset) || 0));
  const stringLength = Math.max(1, Number(builder.stringLength) || 10);

  if (group === 'tcp') {
    return (builder.tcpRequest || '').trim();
  }

  if (group === 'modbus') {
    const area = builder.area || (dataType === 'BOOL' ? 'coil' : 'holding-register');
    const type = toModbusDataType(dataType);
    if (area === 'coil' || area === 'discrete-input') {
      return `${area}:${address}`;
    }
    if (type === 'CHAR') {
      return `${area}:${address}:CHAR[${stringLength}]`;
    }
    if (type === 'BOOL') {
      return `${area}:${address}`;
    }
    return `${area}:${address}:${type}`;
  }

  if (group === 'mc') {
    const area = (builder.area || (dataType === 'BOOL' ? 'M' : 'D')).toUpperCase();
    const type = (dataType || 'UINT').toUpperCase();
    const baseAddress = `${area}${address}`;
    if (type === 'BOOL' || type === 'BOOLEAN' || type === 'BIT') {
      return baseAddress;
    }
    if (type === 'STRING' || type === 'CHAR') {
      return `${baseAddress}:STRING(${stringLength})`;
    }
    return `${baseAddress}:${type}`;
  }

  if (group === 's7') {
    const area = builder.area || 'DB';
    if (area === 'DB') {
      const { access, plcType } = toS7Access(dataType);
      if (plcType === 'BOOL') {
        return `%DB${dbNumber}.${access}${byteOffset}.${bitOffset}:${plcType}`;
      }
      if (plcType === 'STRING') {
        return `%DB${dbNumber}.${access}${byteOffset}:CHAR[${stringLength}]`;
      }
      return `%DB${dbNumber}.${access}${byteOffset}:${plcType}`;
    }

    const { prefix, plcType } = toS7SimpleAccess(area as 'I' | 'Q' | 'M', dataType);
    if (plcType === 'BOOL') {
      return `%${prefix}${byteOffset}.${bitOffset}:${plcType}`;
    }
    if (plcType === 'STRING') {
      return `%${prefix}${byteOffset}:CHAR[${stringLength}]`;
    }
    return `%${prefix}${byteOffset}:${plcType}`;
  }

  return '';
}

/** 尝试从已有地址反解析构建器（失败则返回默认） */
function parsePlcTagAddress(protocol: string | undefined, tagAddress?: string, dataType?: string): IotAddressBuilder {
  const defaults = createDefaultAddressBuilder(protocol, dataType);
  if (!tagAddress) return defaults;
  const group = getProtocolGroup(protocol);
  const text = tagAddress.trim();

  if (group === 'tcp') {
    return {
      ...defaults,
      tcpRequest: text
    };
  }

  if (group === 'modbus') {
    const baseMatch = text.match(/^(holding-register|input-register|coil|discrete-input):(\d+)/i);
    if (baseMatch) {
      const strMatch = text.match(/CHAR\[(\d+)]/i) || text.match(/STRING\((\d+)\)/i);
      return {
        ...defaults,
        area: baseMatch[1].toLowerCase(),
        address: Number(baseMatch[2]),
        stringLength: Number(strMatch?.[1] || defaults.stringLength)
      };
    }
  }

  if (group === 'mc') {
    const mcMatch = text.match(/^([A-Z]+)([0-9]+)(?::[A-Z0-9_]+(?:\((\d+)\)|\[(\d+)])?)?$/i);
    if (mcMatch) {
      return {
        ...defaults,
        area: mcMatch[1].toUpperCase(),
        address: Number(mcMatch[2]),
        stringLength: Number(mcMatch[3] || mcMatch[4] || defaults.stringLength)
      };
    }
  }

  if (group === 's7') {
    const dbMatch = text.match(/^%?DB(\d+)\.DB([XWDBxbwd])(\d+)(?:\.(\d+))?/i);
    if (dbMatch) {
      return {
        ...defaults,
        area: 'DB',
        dbNumber: Number(dbMatch[1]),
        byteOffset: Number(dbMatch[3]),
        bitOffset: dbMatch[4] != null ? Number(dbMatch[4]) : 0
      };
    }
    const simpleMatch = text.match(/^%([IQM])([WDB]?)(\d+)(?:\.(\d+))?/i);
    if (simpleMatch) {
      return {
        ...defaults,
        area: simpleMatch[1].toUpperCase(),
        byteOffset: Number(simpleMatch[3]),
        bitOffset: simpleMatch[4] != null ? Number(simpleMatch[4]) : 0
      };
    }
  }

  return defaults;
}

/** Modbus 地址编号（对齐 Poll Display） */
const IOT_MODBUS_ADDRESS_BASE_OPTIONS: IotOption[] = [
  { label: translateMessage('iot.auto.plcAddressStartingFrom_eeccb1'), value: '1' },
  { label: translateMessage('iot.auto.protocolAddressStartingFrom_c9838f'), value: '0' }
];

function parseModbusAddressBase(json?: string): string {
  const params = parseConnectionParamsJson(json);
  const raw = params.addressBase ?? params.modbusAddressBase ?? params.pollAddressBase;
  if (raw === 0 || raw === '0' || String(raw).toLowerCase() === 'protocol' || String(raw).toLowerCase() === 'base0') {
    return '0';
  }
  return '1';
}

function mergeModbusAddressBase(json: string | undefined, addressBase: string): string {
  const params = parseConnectionParamsJson(json);
  delete params.addressOffset;
  delete params.modbusAddressBase;
  delete params.pollAddressBase;
  params.addressBase = Number(addressBase) === 0 ? 0 : 1;
  return JSON.stringify(params, null, 2);
}

/** Modbus TCP 设备连接参数示例（站号 + 地址编号） */
const IOT_MODBUS_TCP_PARAMS_EXAMPLE = `{
  "unit-identifier": 1,
  "addressBase": 1
}`;

/** TCP Client 设备连接参数示例（帧参数；保活在设备表单单独配置） */
const IOT_TCP_CLIENT_PARAMS_EXAMPLE = `{
  "encoding": "UTF-8",
  "frameMode": "json",
  "soTimeout": 5000,
  "maxFrameBytes": 65536,
  "responseAsHex": false
}`;

/** TCP Client 保活表单（写入 connectionParamsJson） */
interface TcpClientHeartbeatForm {
  heartbeatEnable: boolean;
  heartbeat: string;
  heartbeatInterval: number;
  heartbeatWaitReply: boolean;
}

function createDefaultTcpHeartbeat(): TcpClientHeartbeatForm {
  return {
    heartbeatEnable: false,
    heartbeat: '',
    heartbeatInterval: 30000,
    heartbeatWaitReply: false
  };
}

/** 是否 TCP Client 原始帧采集（仅协议决定，传输链路 TCP_CLIENT 也用于 Modbus TCP） */
function isTcpClientProtocol(protocol?: string, _transportCode?: string): boolean {
  return normalizeProtocolValue(protocol) === 'tcp-client';
}

function isModbusProtocol(protocol?: string): boolean {
  return getProtocolGroup(protocol) === 'modbus';
}

function isModbusFloatDataType(dataType?: string): boolean {
  const type = (dataType || '').toUpperCase();
  return type === 'FLOAT' || type === 'REAL' || type === 'DOUBLE' || type === 'LREAL';
}

/** 字节序表单项提示（对齐 Modbus Poll Float 字节序选项） */
function byteOrderFieldTip(protocol?: string, dataType?: string): string {
  if (isModbusProtocol(protocol) && isModbusFloatDataType(dataType)) {
    return 'Modbus REAL 占连续 2 个寄存器；默认 Float CD AB。值异常时先核对 Poll 原始寄存器与设备「地址编号」。';
  }
  if (isModbusProtocol(protocol) && ((dataType || '').toUpperCase() === 'STRING' || (dataType || '').toUpperCase() === 'CHAR')) {
    return '字符串乱序（如 42A7 显示为 247A）时尝试 CD AB。';
  }
  return '正数变负/数值异常时优先尝试 CD AB（32 位浮点/DINT）。';
}

function parseConnectionParamsJson(json?: string): Record<string, any> {
  if (!json || !String(json).trim()) return {};
  try {
    const obj = JSON.parse(json);
    return obj && typeof obj === 'object' && !Array.isArray(obj) ? obj : {};
  } catch {
    return {};
  }
}

/** 从连接参数 JSON 解析保活字段 */
function parseTcpHeartbeat(json?: string): TcpClientHeartbeatForm {
  const params = parseConnectionParamsJson(json);
  const heartbeat = typeof params.heartbeat === 'string' ? params.heartbeat : '';
  const enable =
    typeof params.heartbeatEnable === 'boolean'
      ? params.heartbeatEnable
      : !!heartbeat;
  return {
    heartbeatEnable: enable,
    heartbeat,
    heartbeatInterval: Number(params.heartbeatInterval) > 0 ? Number(params.heartbeatInterval) : 30000,
    heartbeatWaitReply: !!params.heartbeatWaitReply
  };
}

/** 把保活字段写回连接参数 JSON（保留其它帧参数） */
function mergeTcpHeartbeat(json: string | undefined, heartbeat: TcpClientHeartbeatForm): string {
  const params = parseConnectionParamsJson(json);
  if (heartbeat.heartbeatEnable && heartbeat.heartbeat?.trim()) {
    params.heartbeatEnable = true;
    params.heartbeat = heartbeat.heartbeat.trim();
    params.heartbeatInterval = heartbeat.heartbeatInterval > 0 ? heartbeat.heartbeatInterval : 30000;
    params.heartbeatWaitReply = !!heartbeat.heartbeatWaitReply;
  } else {
    delete params.heartbeatEnable;
    delete params.heartbeat;
    delete params.heartbeatInterval;
    delete params.heartbeatWaitReply;
  }
  return JSON.stringify(params, null, 2);
}

/** 串口链路连接参数示例 */
const IOT_SERIAL_PARAMS_EXAMPLE = `{
  "baudRate": 9600,
  "dataBits": 8,
  "stopBits": 1,
  "parity": "NONE",
  "rs485": false
}`;
// ===== end iot-options =====

const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const route = useRoute();
const router = useRouter();

const routeDeviceId = computed(() => route.query.deviceId as string | undefined);
const headerDeviceName = computed(() => (route.query.deviceName as string) || '');

const pointList = ref<PointVO[]>([]);
const deviceOptions = ref<DeviceVO[]>([]);
const loading = ref(true);
const reading = ref(false);
const displayConfigLoading = ref(false);
const displayConfigSaving = ref(false);
const displayConfigRows = ref<PointVO[]>([]);
const showSearch = ref(true);
const total = ref(0);
const ids = ref<Array<string | number>>([]);
const multiple = ref(true);
const selectedProtocol = ref('');
const currentDevice = ref<DeviceVO | null>(null);
const modbusFunction = ref('holding-register');
const addrAutoGenerate = ref(true);
const addrBuilder = reactive<IotAddressBuilder>(createDefaultAddressBuilder('modbus-tcp', 'FLOAT'));

const dialog = reactive<DialogOption>({ visible: false, title: '' });
const displayConfigDialog = reactive<DialogOption>({ visible: false, title: translateMessage('iot.point.collectionViewSettings') });
const readDialog = reactive({
  visible: false,
  title: translateMessage('iot.auto.collectionResults_c356b6'),
  rows: [] as PointReadItem[]
});
const tcpReadDialog = reactive({
  visible: false,
  title: translateMessage('iot.auto.tcpCollectionResults_56124e'),
  rawPayload: undefined as unknown,
  messages: [] as TcpMessageItem[],
  points: [] as PointReadItem[]
});
let tcpCollectRefreshVersion = 0;
const tcpExprPresets = ['BARCODE', 'TEST_STATUS', 'WORKCENTER_CODE', 'Group_Code', 'GB_VALUE', 'GB_STATUS', 'ACW_VALUE', 'ACW_STATUS', 'IR_VALUE', 'IR_STATUS'];
const queryFormRef = ref<ElFormInstance>();
const formRef = ref<ElFormInstance>();
let cleanupTcpMessageSse: (() => void) | undefined;

const protocolGroup = computed(() => getProtocolGroup(selectedProtocol.value));
const isModbusDeviceList = computed(() => protocolGroup.value === 'modbus');
const isTcpClientDevice = computed(() => protocolGroup.value === 'tcp');
const protocolLabel = computed(() => IOT_PROTOCOL_OPTIONS.find((item) => item.value === normalizeProtocolValue(selectedProtocol.value))?.label || selectedProtocol.value || '未知协议');
const addressAreaOptions = computed(() => {
  if (protocolGroup.value === 's7') return IOT_S7_AREA_OPTIONS;
  if (protocolGroup.value === 'mc') return IOT_MC_AREA_OPTIONS;
  return IOT_MODBUS_AREA_OPTIONS;
});
const addressPlaceholder = computed(() => {
  if (protocolGroup.value === 'modbus') return '例如 holding-register:1740:REAL（占 1740-1741 两寄存器）或 holding-register:1:CHAR[10]';
  if (protocolGroup.value === 's7') return '例如 %DB1.DBD0:REAL';
  if (protocolGroup.value === 'mc') return '例如 D100:UINT、D200:FLOAT、M100、D300:STRING(20)';
  if (protocolGroup.value === 'tcp') return 'V.GetData(TEST_STATUS) 或 V.GetData(GB_VALUE)';
  return '请输入协议对应点位地址';
});

/** 设备 ID 统一按字符串处理，避免雪花 ID 被 Number 精度丢失 */
const toIdStr = (id?: string | number | null | (string | null)[]) => {
  if (id == null || id === '') return '';
  const raw = Array.isArray(id) ? id[0] : id;
  if (raw == null || raw === '') return '';
  return String(raw);
};

const initForm: PointForm = {
  deviceId: toIdStr(route.query.deviceId as string) || undefined,
  pointCode: undefined,
  pointName: undefined,
  tagAddress: undefined,
  dataType: 'FLOAT',
  displayFormat: 'SIGNED',
  byteOrder: 'CDAB',
  unit: undefined,
  displayEnabled: '1',
  displayMode: undefined,
  displayCategory: undefined,
  displayType: undefined,
  displayName: undefined,
  displayOrder: undefined,
  rwMode: 'R',
  scaleFactor: 1,
  offsetValue: 0,
  sortOrder: 0,
  status: '0'
};

const data = reactive<PageData<PointForm, PointQuery>>({
  form: { ...initForm },
  queryParams: {
    pageNum: 1,
    pageSize: 50,
    deviceId: toIdStr(route.query.deviceId as string) || undefined,
    pointCode: undefined,
    pointName: undefined
  },
  rules: {
    deviceId: [{ required: true, message: requiredFieldMessage('device'), trigger: 'change' }],
    pointCode: [{ required: true, message: requiredFieldMessage('pointCode'), trigger: 'blur' }],
    pointName: [{ required: true, message: requiredFieldMessage('pointName'), trigger: 'blur' }],
    tagAddress: [
      {
        validator: (_r: any, value: string, cb: (e?: Error) => void) => {
          if (isTcpClientDevice.value) {
            if (!value || !String(value).trim()) cb(new Error(translateMessage('iot.auto.dataAddressCannotBe_96d5cc')));
            else cb();
            return;
          }
          if (!value || !String(value).trim()) cb(new Error(translateMessage('iot.auto.pointAddressCannotBe_14714f')));
          else cb();
        },
        trigger: 'blur'
      }
    ]
  }
});
const { queryParams, form, rules } = toRefs(data);
const currentDeviceId = computed(() => toIdStr(routeDeviceId.value) || toIdStr(queryParams.value.deviceId) || undefined);
const generatedAddress = computed(() => buildPlcTagAddress(selectedProtocol.value, form.value.dataType, addrBuilder));

const pollUnifiedFormatGroups = resolvePollUnifiedFormatGroups();
const showPlcFormat = computed(() => {
  const type = (form.value.dataType || '').toUpperCase();
  return !!type && type !== 'BOOL';
});
const isNumericPoint = computed(() => isNumericDataType(form.value.dataType));
const isModbusBitArea = computed(() => {
  const area = (addrBuilder.area || '').toLowerCase();
  return area === 'coil' || area === 'discrete-input';
});
const quantityEditable = computed(() => !isModbusBitArea.value && form.value.dataType !== 'BOOL');
const registerQuantityHint = computed(() => {
  const q = modbusQuantity.value;
  const auto = resolveModbusRegisterQuantity(form.value.dataType, addrBuilder.stringLength);
  if (form.value.dataType === 'STRING') {
    return quantityDirty.value ? `字符串占 ${q} 个寄存器（已手动调整）` : `随 Format 联动；字符串占 ${q} 个寄存器，可手动调整`;
  }
  if (form.value.dataType === 'BOOL') return '线圈/离散点固定为 1';
  if (quantityDirty.value) return `已手动设为 ${q}（Format 默认 ${auto}）`;
  if (q === 1) return '随 Format 默认：1 个寄存器（16 位），可手动调整';
  if (q === 2) return '随 Format 默认：2 个连续寄存器（32 位），可手动调整';
  if (q === 4) return '随 Format 默认：4 个连续寄存器（64 位），可手动调整';
  return `随 Format 默认：${q} 个寄存器，可手动调整`;
});
const modbusHumanAddrHint = computed(() => modbusHumanAddress(addrBuilder.address));
const modbusFunctionHintText = computed(() => modbusFunctionHint(modbusFunction.value));

const modbusQuantity = ref(2);
const quantityDirty = ref(false);
const plcFormat = ref('FLOAT_CDAB');

function syncModbusQuantityFromFormat() {
  modbusQuantity.value = resolveModbusRegisterQuantity(form.value.dataType, addrBuilder.stringLength);
}

function onModbusQuantityChange(val: number | undefined) {
  if (val == null) return;
  quantityDirty.value = true;
  if (form.value.dataType === 'STRING') {
    addrBuilder.stringLength = val;
    syncModbusAddress();
  }
}

watch(
  () => [form.value.dataType, addrBuilder.stringLength, plcFormat.value, isModbusBitArea.value] as const,
  () => {
    if (!quantityDirty.value) {
      syncModbusQuantityFromFormat();
    }
  },
  { immediate: true }
);

const syncPlcFormatFromForm = () => {
  plcFormat.value = encodePlcFormat(form.value.displayFormat, form.value.byteOrder, form.value.dataType);
};

const onPlcFormatChange = (value: string) => {
  const next = decodePlcFormat(value, undefined, {
    dataType: form.value.dataType,
    displayFormat: form.value.displayFormat,
    byteOrder: form.value.byteOrder
  });
  form.value.dataType = next.dataType;
  form.value.displayFormat = next.displayFormat;
  form.value.byteOrder = next.byteOrder;
  quantityDirty.value = false;
  syncModbusQuantityFromFormat();
  if (protocolGroup.value === 'modbus') {
    syncModbusAddress();
  } else {
    syncGeneratedAddress();
  }
};

const qualityStats = computed(() => {
  const rows = pointList.value;
  return {
    good: rows.filter((r) => r.quality === 'GOOD').length,
    uncertain: rows.filter((r) => r.quality === 'UNCERTAIN').length,
    bad: rows.filter((r) => r.quality === 'BAD').length
  };
});

const optionLabel = (options: { label: string; value: string }[], value?: string) => options.find((o) => o.value === value)?.label || value || '—';

const rwModeLabel = (value?: string) => optionLabel(IOT_READ_WRITE_OPTIONS, value);
const qualityLabel = (value?: string) => optionLabel(IOT_QUALITY_OPTIONS, value);

const rwModeTag = (value?: string): '' | 'success' | 'warning' | 'info' | 'danger' => {
  const map: Record<string, '' | 'success' | 'warning' | 'info' | 'danger'> = {
    R: 'info',
    W: 'warning',
    RW: 'success'
  };
  return map[value || ''] || 'info';
};

const qualityTag = (value?: string): '' | 'success' | 'warning' | 'info' | 'danger' => {
  const map: Record<string, '' | 'success' | 'warning' | 'info' | 'danger'> = {
    GOOD: 'success',
    UNCERTAIN: 'warning',
    BAD: 'danger'
  };
  return map[value || ''] || 'info';
};

const isEmptyValue = (value?: string) => value == null || value === '';
const formatValue = (value?: unknown) => {
  if (value == null || value === '') return '—';
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return String(value);
    const abs = Math.abs(value);
    if (abs > 0 && (abs < 1e-4 || abs >= 1e8)) return value.toPrecision(6);
    return value.toLocaleString('en-US', { useGrouping: false, maximumFractionDigits: 6 });
  }
  const text = String(value).trim();
  if (!text) return '—';
  if (!/^-?\d+(\.\d+)?([eE][+-]?\d+)?$/.test(text)) return text;
  const num = Number(text);
  if (!Number.isFinite(num)) return text;
  const abs = Math.abs(num);
  if (abs > 0 && (abs < 1e-4 || abs >= 1e8)) {
    return num.toPrecision(6);
  }
  return num.toLocaleString('en-US', { useGrouping: false, maximumFractionDigits: 6 });
};
/** 数值类型当前值 = 原始值 × 系数；STRING 原样显示不做格式化 */
const formatPointValue = (row: PointVO) => {
  if (isEmptyValue(row.currentValue)) return '—';
  const dataType = (row.dataType || '').toUpperCase();
  if (dataType === 'STRING' || dataType === 'CHAR') {
    return String(row.currentValue);
  }
  const scaled = applyNumericScale(row.currentValue, row.dataType, row.scaleFactor);
  return formatValue(scaled);
};

const attachPointScaleMeta = async (deviceId: string | number | undefined, rows: PointReadItem[]): Promise<PointReadItem[]> => {
  let points = pointList.value;
  if (deviceId) {
    try {
      const pointRes = await listPoint({ deviceId, pageNum: 1, pageSize: 500 });
      points = ((pointRes as any).rows ?? []) as PointVO[];
    } catch {
      /* 回退当前列表 */
    }
  }
  const byCode = new Map(points.map((p) => [p.pointCode, p]));
  return (rows || []).map((row) => {
    const point = byCode.get(row.pointCode);
    if (!point) return row;
    return {
      ...row,
      dataType: point.dataType ?? row.dataType,
      scaleFactor: point.scaleFactor ?? row.scaleFactor
    };
  });
};

const resolveDeviceName = (row: PointVO) => {
  if (row.deviceName) return row.deviceName;
  const matched = deviceOptions.value.find((item) => toIdStr(item.id) === toIdStr(row.deviceId));
  return matched?.deviceName || toIdStr(row.deviceId) || '—';
};

/** 同一设备详情请求去重，避免 bootstrap / 弹窗重复打 getDevice */
let resolveDeviceProtocolTask: { id: string; promise: Promise<void> } | undefined;

const resolveDeviceProtocol = async (deviceId?: string | number, force = false) => {
  const id = toIdStr(deviceId);
  if (!id) {
    selectedProtocol.value = '';
    currentDevice.value = null;
    return;
  }
  const cached = deviceOptions.value.find((item) => toIdStr(item.id) === id);
  // 列表已加载到设备时优先用缓存，避免 /iot/device/{id} 重复请求
  if (!force && cached?.protocol) {
    selectedProtocol.value = normalizeProtocolValue(cached.protocol);
    currentDevice.value = cached;
    return;
  }
  if (!force && resolveDeviceProtocolTask?.id === id) {
    await resolveDeviceProtocolTask.promise;
    return;
  }
  const promise = (async () => {
    try {
      const res = await getDevice(id);
      selectedProtocol.value = normalizeProtocolValue(res.data?.protocol);
      currentDevice.value = res.data || null;
      if (res.data) {
        const idx = deviceOptions.value.findIndex((item) => toIdStr(item.id) === id);
        if (idx >= 0) {
          deviceOptions.value[idx] = { ...deviceOptions.value[idx], ...res.data };
        } else {
          deviceOptions.value.push(res.data);
        }
      }
    } catch {
      if (!cached?.protocol) selectedProtocol.value = '';
      currentDevice.value = cached || null;
    } finally {
      if (resolveDeviceProtocolTask?.id === id) {
        resolveDeviceProtocolTask = undefined;
      }
    }
  })();
  resolveDeviceProtocolTask = { id, promise };
  await promise;
};

const syncModbusAddress = () => {
  if (protocolGroup.value !== 'modbus') return;
  const address = generatedAddress.value;
  if (address) form.value.tagAddress = address;
};

const onModbusFunctionChange = () => {
  addrBuilder.area = modbusFunction.value;
  if (isModbusBitArea.value) {
    form.value.dataType = 'BOOL';
    quantityDirty.value = false;
    syncModbusQuantityFromFormat();
  } else if (form.value.dataType === 'BOOL') {
    plcFormat.value = 'FLOAT_CDAB';
    onPlcFormatChange('FLOAT_CDAB');
    return;
  }
  syncModbusAddress();
};

const resetAddressBuilder = (tagAddress?: string) => {
  const next = parsePlcTagAddress(selectedProtocol.value, tagAddress, form.value.dataType);
  Object.assign(addrBuilder, next);
  if (protocolGroup.value === 'modbus') {
    modbusFunction.value = modbusAreaToFunction(addrBuilder.area);
  }
};

const syncGeneratedAddress = () => {
  if (!addrAutoGenerate.value || protocolGroup.value === 'other') return;
  const address = generatedAddress.value;
  if (address) form.value.tagAddress = address;
};

const applyGeneratedAddress = () => {
  const address = generatedAddress.value;
  if (!address) {
    proxy?.$modal.msgWarning(translateMessage('iot.point.automaticGenerationUnsupportedEnterAddressManually'));
    return;
  }
  form.value.tagAddress = address;
  addrAutoGenerate.value = true;
};

const onDeviceChange = async () => {
  await resolveDeviceProtocol(form.value.deviceId);
  resetAddressBuilder();
  if (addrAutoGenerate.value) syncGeneratedAddress();
};

const onTagAddressManualInput = () => {
  if (addrAutoGenerate.value) addrAutoGenerate.value = false;
};

watch(addrAutoGenerate, (enabled) => {
  if (enabled) syncGeneratedAddress();
});

const loadDevices = async () => {
  const res = await listDevice({ pageNum: 1, pageSize: 200 });
  deviceOptions.value = (res as any).rows ?? [];
};

/** 路由带 deviceId 时强制按设备过滤，避免 keep-alive / 未同步导致查出全部点位 */
const syncDeviceIdFromRoute = () => {
  const id = toIdStr(routeDeviceId.value);
  if (id) {
    queryParams.value.deviceId = id;
  }
};

const getList = async () => {
  syncDeviceIdFromRoute();
  loading.value = true;
  try {
    const params = {
      ...queryParams.value,
      deviceId: toIdStr(queryParams.value.deviceId) || undefined
    };
    const res = await listPoint(params);
    pointList.value = (res as any).rows ?? [];
    total.value = (res as any).total ?? 0;
  } finally {
    loading.value = false;
  }
};

const handleSelectionChange = (selection: PointVO[]) => {
  ids.value = selection.map((i) => i.id);
  multiple.value = !selection.length;
};

const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
};

const resetQuery = () => {
  queryFormRef.value?.resetFields();
  syncDeviceIdFromRoute();
  handleQuery();
};

const reset = async () => {
  form.value = {
    ...initForm,
    deviceId: toIdStr(routeDeviceId.value) || toIdStr(queryParams.value.deviceId) || undefined
  };
  formRef.value?.resetFields();
  addrAutoGenerate.value = true;
  quantityDirty.value = false;
  await resolveDeviceProtocol(form.value.deviceId);
  resetAddressBuilder();
  syncGeneratedAddress();
  plcFormat.value = defaultPlcFormat(form.value.dataType);
  if (protocolGroup.value === 'modbus') {
    modbusFunction.value = modbusAreaToFunction(addrBuilder.area);
    syncModbusAddress();
  }
};

const handleAdd = async () => {
  await reset();
  dialog.visible = true;
  dialog.title = isTcpClientDevice.value ? '新增数据解析' : '新增点位';
};

const handleUpdate = async (row: PointVO) => {
  await reset();
  const prevDeviceId = toIdStr(form.value.deviceId);
  const res = await getPoint(row.id);
  form.value = {
    ...res.data,
    deviceId: toIdStr(res.data?.deviceId) || undefined,
    displayFormat: res.data?.displayFormat || 'SIGNED',
    displayEnabled: res.data?.displayEnabled || '1',
    byteOrder: res.data?.byteOrder || defaultByteOrder(res.data?.dataType)
  };
  // reset() 已解析过设备；仅当点位所属设备不同时再解析
  if (toIdStr(form.value.deviceId) !== prevDeviceId) {
    await resolveDeviceProtocol(form.value.deviceId);
  }
  resetAddressBuilder(form.value.tagAddress);
  addrAutoGenerate.value = false;
  syncPlcFormatFromForm();
  quantityDirty.value = false;
  syncModbusQuantityFromFormat();
  syncModbusAddress();
  dialog.visible = true;
  dialog.title = isTcpClientDevice.value ? '修改数据解析' : '修改点位';
};

const syncFormFromPlcFormat = () => {
  const next = decodePlcFormat(plcFormat.value, undefined, {
    dataType: form.value.dataType,
    displayFormat: form.value.displayFormat,
    byteOrder: form.value.byteOrder
  });
  form.value.dataType = next.dataType;
  form.value.displayFormat = next.displayFormat;
  form.value.byteOrder = next.byteOrder;
};

const submitForm = () => {
  if (protocolGroup.value === 'modbus') {
    syncFormFromPlcFormat();
    syncModbusAddress();
    if (generatedAddress.value) {
      form.value.tagAddress = generatedAddress.value;
    }
  }
  formRef.value?.validate(async (valid: boolean) => {
    if (!valid) return;
    if (!form.value.deviceId) {
      form.value.deviceId = toIdStr(routeDeviceId.value) || toIdStr(queryParams.value.deviceId) || undefined;
    } else {
      form.value.deviceId = toIdStr(form.value.deviceId);
    }
    form.value.id ? await updatePoint(form.value) : await addPoint(form.value);
    proxy?.$modal.msgSuccess(translateMessage('common.message.success'));
    dialog.visible = false;
    await getList();
  });
};

const handleDelete = async (row?: PointVO) => {
  const _ids = row?.id || ids.value;
  await proxy?.$modal.confirm(translateMessage('iot.point.deleteSelectedPoints'));
  await delPoint(_ids);
  proxy?.$modal.msgSuccess(translateMessage('common.message.deleted'));
  await getList();
};

const openDisplayConfig = async () => {
  if (!currentDeviceId.value) {
    proxy?.$modal.msgWarning(translateMessage('iot.point.selectDeviceFirst'));
    return;
  }
  displayConfigDialog.visible = true;
  displayConfigDialog.title = `采集视图配置${headerDeviceName.value ? ` - ${headerDeviceName.value}` : ''}`;
  displayConfigLoading.value = true;
  try {
    const res = await getPointDisplayConfig(currentDeviceId.value);
    displayConfigRows.value = ((res.data || []) as PointVO[]).map((row) => ({
      ...row,
      displayEnabled: row.displayEnabled || '1'
    }));
  } finally {
    displayConfigLoading.value = false;
  }
};

const saveDisplayConfig = async () => {
  if (!currentDeviceId.value) return;
  const payload: PointDisplayConfigForm[] = displayConfigRows.value.map((row) => ({
    id: row.id,
    displayEnabled: row.displayEnabled,
    displayMode: row.displayMode,
    displayCategory: row.displayCategory,
    displayType: row.displayType,
    displayName: row.displayName,
    displayOrder: row.displayOrder
  }));
  displayConfigSaving.value = true;
  try {
    await savePointDisplayConfig(currentDeviceId.value, payload);
    proxy?.$modal.msgSuccess(translateMessage('common.message.saved'));
    displayConfigDialog.visible = false;
    await getList();
  } finally {
    displayConfigSaving.value = false;
  }
};

const handleRead = async () => {
  if (!currentDeviceId.value) {
    proxy?.$modal.msgWarning(translateMessage('iot.point.selectDeviceFirst'));
    return;
  }
  reading.value = true;
  try {
    if (isTcpClientDevice.value) {
      const refreshVersion = ++tcpCollectRefreshVersion;
      const res = await readDeviceTcpPoints(currentDeviceId.value);
      if (refreshVersion !== tcpCollectRefreshVersion) return;
      tcpReadDialog.rawPayload = res.data?.rawPayload;
      tcpReadDialog.messages = (res.data?.messages || []) as TcpMessageItem[];
      tcpReadDialog.points = (res.data?.points || []) as PointReadItem[];
      tcpReadDialog.title = `TCP 采集${headerDeviceName.value ? ` - ${headerDeviceName.value}` : ''}`;
      tcpReadDialog.visible = true;
    } else {
      const res = await readDevicePoints(currentDeviceId.value);
      readDialog.rows = await attachPointScaleMeta(currentDeviceId.value, (res.data || []) as PointReadItem[]);
      readDialog.title = `采集结果${headerDeviceName.value ? ` - ${headerDeviceName.value}` : ''}`;
      readDialog.visible = true;
    }
    await getList();
  } finally {
    reading.value = false;
  }
};

let listBootstrapped = false;
let skipNextActivate = true;
/** bootstrap 去重，避免 mount/activate/路由监听并发重复请求 */
let bootstrapPointListTask: Promise<void> | undefined;

const bootstrapPointList = async () => {
  if (bootstrapPointListTask) return bootstrapPointListTask;
  bootstrapPointListTask = (async () => {
    if (!listBootstrapped) {
      await loadDevices();
      listBootstrapped = true;
    }
    syncDeviceIdFromRoute();
    const routeId = toIdStr(routeDeviceId.value);
    // 当前设备已解析过则跳过，避免激活/路由监听重复打 getDevice
    if (routeId && toIdStr(currentDevice.value?.id) !== routeId) {
      await resolveDeviceProtocol(routeId);
    }
    await getList();
  })().finally(() => {
    bootstrapPointListTask = undefined;
  });
  return bootstrapPointListTask;
};

const appendTcpMessage = (message: TcpMessageEvent) => {
  const deviceId = currentDeviceId.value;
  if (!deviceId || !tcpReadDialog.visible || String(message.deviceId) !== String(deviceId)) return;
  tcpReadDialog.messages.push({
    receiveTime: message.receiveTime,
    messageType: message.tcpMessageType,
    tcpMessageType: message.tcpMessageType,
    payload: message.payload
  });
  if (tcpReadDialog.messages.length > 100) {
    tcpReadDialog.messages.splice(0, tcpReadDialog.messages.length - 100);
  }
  if (message.tcpMessageType === 'BUSINESS') void refreshTcpCollectResult(deviceId);
};

const refreshTcpCollectResult = async (deviceId: string | number) => {
  const refreshVersion = ++tcpCollectRefreshVersion;
  try {
    const res = await readDeviceTcpPoints(deviceId);
    if (refreshVersion !== tcpCollectRefreshVersion || !tcpReadDialog.visible || String(currentDeviceId.value) !== String(deviceId)) {
      return;
    }
    tcpReadDialog.rawPayload = res.data?.rawPayload;
    tcpReadDialog.points = (res.data?.points || []) as PointReadItem[];
  } catch (error) {
    console.warn('TCP实时数据解析刷新失败:', error);
  }
};

const connectTcpMessageSse = () => {
  if (cleanupTcpMessageSse) return;
  // 设备已停用时不建立 SSE
  if (String(currentDevice.value?.status ?? '0') === '1') return;
  const params = new URLSearchParams({
    Authorization: `Bearer ${getToken() || ''}`,
    clientid: import.meta.env.VITE_APP_CLIENT_ID,
    connectionId: randomUUID()
  });
  cleanupTcpMessageSse = createManagedEventSource(`${import.meta.env.VITE_APP_BASE_API}/iot/device/status/sse?${params.toString()}`, {
    onMessage(event) {
      try {
        const data = JSON.parse(event.data) as TcpMessageEvent;
        if (data.messageType === 'iot-tcp-message') {
          appendTcpMessage(data);
        }
      } catch (error) {
        console.error('TCP实时报文解析失败:', error);
      }
    },
    onError(error, retryAttempt) {
      console.warn(`TCP实时报文 SSE 连接异常，第 ${retryAttempt} 次重连`, error);
    },
    onFailed(error) {
      console.error('TCP实时报文 SSE 连接失败，已停止重连', error);
      cleanupTcpMessageSse = undefined;
    }
  });
};

const disconnectTcpMessageSse = () => {
  cleanupTcpMessageSse?.();
  cleanupTcpMessageSse = undefined;
};

/** TCP 采集弹窗打开时才订阅实时报文，关闭即断开，避免停用设备后仍占用 SSE */
watch(
  () => tcpReadDialog.visible,
  (visible) => {
    if (visible) {
      connectTcpMessageSse();
      return;
    }
    disconnectTcpMessageSse();
  }
);

onMounted(async () => {
  // 每次挂载重置，避免销毁重建后 onMounted + onActivated 各跑一遍 bootstrap
  skipNextActivate = true;
  await bootstrapPointList();
});

onDeactivated(disconnectTcpMessageSse);
onBeforeUnmount(disconnectTcpMessageSse);

onActivated(async () => {
  // 与 onMounted 同一次进入时跳过，避免重复请求
  if (skipNextActivate) {
    skipNextActivate = false;
    return;
  }
  await bootstrapPointList();
});

watch(
  () => route.query.deviceId,
  async (deviceId, prev) => {
    if (toIdStr(deviceId as string) === toIdStr(prev as string)) return;
    queryParams.value.pageNum = 1;
    if (!toIdStr(deviceId as string)) {
      queryParams.value.deviceId = undefined;
      selectedProtocol.value = '';
      currentDevice.value = null;
    }
    await bootstrapPointList();
  }
);
</script>

<style scoped lang="scss">
.point-page {
  .search-card {
    :deep(.el-card__body) {
      padding-bottom: 2px;
    }
  }

  .list-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
  }

  .list-header__left,
  .list-header__right {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
  }

  .list-title {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 15px;
    font-weight: 600;
    color: var(--el-text-color-primary);

    &__icon {
      color: var(--el-color-primary);
      font-size: 18px;
    }
  }

  .back-btn {
    margin-right: 2px;
    font-weight: 500;
    padding: 0 4px;

    :deep(.el-icon) {
      font-size: 15px;
    }
  }

  .device-chip {
    max-width: 220px;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .stat-chips {
    display: inline-flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
    margin-left: 4px;
  }

  .stat-chip {
    display: inline-flex;
    align-items: center;
    padding: 2px 10px;
    border-radius: 999px;
    font-size: 12px;
    line-height: 20px;
    color: var(--el-text-color-regular);
    background: var(--el-fill-color-light);
    border: 1px solid var(--el-border-color-lighter);

    &.good {
      color: var(--el-color-success);
      background: var(--el-color-success-light-9);
      border-color: var(--el-color-success-light-7);
    }

    &.warn {
      color: var(--el-color-warning);
      background: var(--el-color-warning-light-9);
      border-color: var(--el-color-warning-light-7);
    }

    &.bad {
      color: var(--el-color-danger);
      background: var(--el-color-danger-light-9);
      border-color: var(--el-color-danger-light-7);
    }
  }

  .point-table {
    :deep(.el-table__header th) {
      background: var(--el-fill-color-light);
    }
  }

  .code-text,
  .addr-text {
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace;
    font-size: 12px;
  }

  .code-text {
    display: inline-block;
    padding: 1px 6px;
    border-radius: 4px;
    color: var(--el-color-primary);
    background: var(--el-color-primary-light-9);
  }

  .addr-text {
    color: var(--el-text-color-regular);
  }

  .value-cell {
    display: inline-flex;
    align-items: baseline;
    gap: 4px;
    max-width: 100%;
  }

  .value-text {
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace;
    font-size: 13px;
    font-weight: 600;
    color: var(--el-color-success);
    font-variant-numeric: tabular-nums;

    &.empty {
      color: var(--el-text-color-placeholder);
      font-weight: 400;
    }
  }

  .unit-text {
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .time-text {
    font-size: 13px;
    color: var(--el-text-color-secondary);
  }

  .point-ops {
    display: inline-flex;
    align-items: center;
    gap: 2px;
  }
}

.form-section {
  padding: 14px 16px 2px;
  margin-bottom: 12px;
  border-radius: 8px;
  background: var(--el-fill-color-lighter);
  border: 1px solid var(--el-border-color-extra-light);

  &:last-child {
    margin-bottom: 0;
  }

  &__title {
    margin-bottom: 12px;
    font-size: 13px;
    font-weight: 600;
    color: var(--el-text-color-primary);
  }
}

.form-tip {
  margin-top: 4px;
  font-size: 12px;
  line-height: 1.4;
  color: var(--el-text-color-secondary);
}

.poll-section {
  background: #fff;
}

.poll-rw-grid {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.poll-rw-row {
  display: grid;
  grid-template-columns: 88px minmax(160px, 280px) 1fr;
  align-items: center;
  gap: 12px;
}

.poll-rw-label {
  font-size: 13px;
  font-weight: 600;
  color: var(--el-text-color-primary);
  text-align: right;
}

.poll-rw-control {
  width: 100%;
}

.poll-rw-number {
  max-width: 280px;
}

.poll-rw-hint {
  font-size: 12px;
  line-height: 1.45;
  color: var(--el-text-color-secondary);
}

.poll-addr-preview {
  margin-top: 14px;
  padding: 10px 12px;
  border-radius: 6px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
  background: var(--el-fill-color-light);
  border: 1px dashed var(--el-border-color);

  code {
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    color: var(--el-color-primary);
  }
}

.poll-fc-label {
  font-size: 12px;
  color: var(--el-text-color-regular);
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}

.poll-fc-select :deep(.el-select__selected-item) {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 13px;
}

.poll-fc-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  width: 100%;
}

.poll-fc-option__en {
  flex-shrink: 0;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 13px;
  color: var(--el-text-color-primary);
}

.poll-fc-option__zh {
  flex: 1;
  text-align: right;
  font-size: 12px;
  color: var(--el-text-color-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.poll-format-select :deep(.el-select-group__title) {
  padding: 6px 12px 4px;
  font-size: 12px;
  line-height: 18px;
  font-weight: 500;
  color: var(--el-text-color-secondary);
  border-top: 1px solid var(--el-border-color-lighter);
}

.poll-format-select :deep(.el-select-group:first-child .el-select-group__title) {
  border-top: none;
  padding-top: 2px;
}

.poll-format-select :deep(.el-select-dropdown__item) {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 13px;
}

@media (max-width: 640px) {
  .poll-rw-row {
    grid-template-columns: 1fr;
    gap: 6px;
  }

  .poll-rw-label {
    text-align: left;
  }
}

.addr-builder {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px;
  border-radius: 8px;
  background: var(--el-bg-color);
  border: 1px dashed var(--el-border-color);

  &__toolbar {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
  }
}

.addr-field {
  display: flex;
  flex-direction: column;
  gap: 4px;

  &__label {
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }
}

.addr-preview {
  font-size: 12px;
  color: var(--el-text-color-secondary);

  code {
    margin-left: 4px;
    padding: 2px 6px;
    border-radius: 4px;
    color: var(--el-color-primary);
    background: var(--el-color-primary-light-9);
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace;
  }
}
</style>
