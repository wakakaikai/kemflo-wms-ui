<template>
  <div class="app-container license-page">
    <el-card shadow="never">
      <div class="toolbar">
        <el-input v-model="query.keyword" :placeholder="$t('wms.auto.licenseNumberCustomer_4b9ede')" clearable @keyup.enter="load" />
        <el-select v-model="query.status" :placeholder="$t('common.fields.status')" clearable><el-option :label="$t('wms.license.valid')" value="ACTIVE" /><el-option :label="$t('wms.license.revoked')" value="REVOKED" /></el-select>
        <el-button type="primary" @click="load">{{ $t('common.fields.search') }}</el-button>
        <el-button type="success" @click="createVisible = true">{{ $t('wms.license.assignLicense') }}</el-button>
      </div>
      <el-table v-loading="loading" :data="rows" border stripe>
        <el-table-column prop="licenseNo" :label="$t('wms.auto.licenseNumber_11609d')" width="190" />
        <el-table-column prop="customerName" :label="$t('wms.common.customer')" min-width="150" />
        <el-table-column prop="features" :label="$t('common.fields.authorizedFunction')" min-width="180" show-overflow-tooltip />
        <el-table-column prop="policy" :label="$t('wms.auto.strategy_f3c498')" width="100" />
        <el-table-column prop="maxDevices" :label="$t('wms.auto.numberOfDevices_7beb4b')" width="80" align="center" />
        <el-table-column prop="validUntil" :label="$t('common.fields.expiryTime')" width="180" />
        <el-table-column :label="$t('common.label.status')" width="90"><template #default="{ row }"><el-tag :type="row.status === 'ACTIVE' ? 'success' : 'danger'">{{ row.status }}</el-tag></template></el-table-column>
        <el-table-column :label="$t('common.label.operations')" width="250" fixed="right">
          <template #default="{ row }">
            <el-button v-if="row.status === 'ACTIVE'" link type="success" @click="openActivate(row)">{{ $t('wms.license.activateDevice') }}</el-button>
            <el-button link type="primary" @click="showDevices(row)">{{ $t('wms.license.deviceMonitoring') }}</el-button>
            <el-button v-if="row.status === 'ACTIVE'" link type="danger" @click="revoke(row)">{{ $t('common.label.undo') }}</el-button>
            <el-button v-else-if="row.status === 'REVOKED'" link type="success" @click="restore(row)">{{ $t('common.label.restore') }}</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination"><el-pagination v-model:current-page="query.pageNum" v-model:page-size="query.pageSize" layout="total, prev, pager, next" :total="total" @current-change="load" /></div>
    </el-card>

    <el-dialog v-model="createVisible" :title="$t('wms.license.assignLicense')" width="560px">
      <el-form :model="form" label-width="110px">
        <el-form-item :label="$t('common.fields.customerName')"><el-input v-model="form.customerName" /></el-form-item>
        <el-form-item :label="$t('common.fields.authorizedFunction')"><el-input v-model="form.features" :placeholder="$t('wms.auto.mesPassSfcSeparate_9fa723')" /></el-form-item>
        <el-form-item :label="$t('wms.auto.authorizationPolicy_d540b0')"><el-radio-group v-model="form.policy"><el-radio-button value="ONLINE">{{ $t('common.label.onlineSessions') }}</el-radio-button><el-radio-button value="OFFLINE">{{ $t('wms.auto.offline_211357') }}</el-radio-button><el-radio-button value="HYBRID">{{ $t('wms.auto.mixed_a4a06e') }}</el-radio-button></el-radio-group></el-form-item>
        <el-form-item :label="$t('wms.auto.maximumNumberOfDevices_785c38')"><el-input-number v-model="form.maxDevices" :min="1" /></el-form-item>
        <el-form-item :label="$t('wms.auto.heartbeatInterval_c0fe14')"><el-input-number v-model="form.heartbeatSeconds" :min="10" /><span class="unit">{{ $t('common.label.sec') }}</span></el-form-item>
        <el-form-item :label="$t('wms.auto.offlineValidityPeriod_8db93d')"><el-input-number v-model="form.offlineHours" :min="1" /><span class="unit">{{ $t('report.workOrderData.hours') }}</span></el-form-item>
        <el-form-item :label="$t('common.fields.expiryTime')"><el-date-picker v-model="form.validUntil" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" /></el-form-item>
      </el-form>
      <template #footer><el-button @click="createVisible = false">{{ $t('common.action.cancel') }}</el-button><el-button type="primary" :loading="saving" @click="create">{{ $t('wms.common.create') }}</el-button></template>
    </el-dialog>

    <el-dialog v-model="keyVisible" :title="$t('wms.auto.licenseCreatedSuccessfully_b02195')" width="620px" :close-on-click-modal="false">
      <el-alert :title="$t('wms.auto.theLicenseKeyIs_60aca8')" type="warning" show-icon :closable="false" />
      <el-input :model-value="createdKey" readonly class="key-input"><template #append><el-button @click="copyKey">{{ $t('common.fields.copy') }}</el-button></template></el-input>
    </el-dialog>

    <el-dialog v-model="activateVisible" :title="$t('wms.auto.activateTheHostComputer_03a212')" width="620px" :close-on-click-modal="false">
      <el-alert :title="$t('wms.auto.pleaseEnterTheActual_f50993')" type="info" show-icon :closable="false" />
      <el-form :model="activateForm" label-width="120px" class="activate-form">
        <el-form-item label="License"><el-input :model-value="activeLicense?.licenseNo" disabled /></el-form-item>
        <el-form-item :label="$t('common.fields.deviceName')"><el-input v-model="activateForm.deviceName" :placeholder="$t('wms.auto.forExampleProductionLine_0b8716')" /></el-form-item>
        <el-form-item :label="$t('wms.auto.motherboardUuid_f02f8d')"><el-input v-model="activateForm.hardwareId" :placeholder="$t('wms.auto.machineguidOrMotherboardUuid_16d87e')" /></el-form-item>
        <el-form-item :label="$t('common.fields.macAddress')"><el-input v-model="activateForm.macAddress" placeholder="00-11-22-33-44-55" /></el-form-item>
        <el-form-item :label="$t('wms.auto.cpuSerialNumber_595edd')"><el-input v-model="activateForm.cpuId" :placeholder="$t('common.label.optional')" /></el-form-item>
        <el-form-item :label="$t('wms.auto.systemDiskSerialNumber_c20d29')"><el-input v-model="activateForm.diskSerial" :placeholder="$t('common.label.optional')" /></el-form-item>
      </el-form>
      <template #footer><el-button @click="activateVisible = false">{{ $t('common.action.cancel') }}</el-button><el-button type="primary" :loading="activating" @click="activateDevice">{{ $t('wms.license.confirmActivation') }}</el-button></template>
    </el-dialog>

    <el-dialog v-model="activationResultVisible" :title="$t('wms.auto.deviceActivatedSuccessfully_c44e11')" width="720px" :close-on-click-modal="false">
      <el-alert :title="$t('wms.auto.theFollowingOperatingConfiguration_2fee53')" type="warning" show-icon :closable="false" />
      <el-input :model-value="activationConfigText" type="textarea" :rows="13" readonly class="key-input" />
      <template #footer><el-button type="primary" @click="copyActivationConfig">{{ $t('wms.license.copyConfiguration') }}</el-button><el-button @click="activationResultVisible = false">{{ $t('common.action.close') }}</el-button></template>
    </el-dialog>

    <el-drawer v-model="devicesVisible" :title="$t('wms.auto.deviceUsageMonitoring_bc4dd1')" size="70%">
      <el-table :data="devices" border>
        <el-table-column prop="deviceName" :label="$t('common.fields.device')" min-width="130" />
        <el-table-column prop="macAddress" label="MAC" width="140" />
        <el-table-column prop="deviceFingerprint" :label="$t('common.fields.deviceFingerprint')" min-width="190" show-overflow-tooltip />
        <el-table-column prop="instanceId" :label="$t('wms.auto.runningInstance_95ce6f')" min-width="150" show-overflow-tooltip />
        <el-table-column prop="lastIp" label="IP" width="130" />
        <el-table-column prop="lastHeartbeat" :label="$t('wms.auto.lastHeartbeat_cd6eaf')" width="180" />
        <el-table-column :label="$t('common.label.onlineSessions')" width="80"><template #default="{ row }"><el-tag :type="isOnline(row) ? 'success' : 'info'">{{ isOnline(row) ? $t('common.label.onlineSessions') : $t('wms.auto.offline_211357') }}</el-tag></template></el-table-column>
        <el-table-column :label="$t('common.label.operations')" width="90"><template #default="{ row }"><el-button link type="danger" @click="unbind(row)">{{ $t('common.label.unbind') }}</el-button></template></el-table-column>
      </el-table>
    </el-drawer>
  </div>
</template>

<script setup lang="ts" name="WmsLicenseManage">
import { translateMessage } from '@/utils/i18n';
import { computed, onMounted, reactive, ref } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { activateLicenseDevice, createLicense, listLicenseDevices, listLicenses, restoreLicense, revokeLicense, unbindLicenseDevice, type ApiLicense, type LicenseActivationResult, type LicenseDevice } from '@/api/wms/license';
import { HttpStatus } from '@/enums/RespEnum';

const loading = ref(false), saving = ref(false), activating = ref(false), createVisible = ref(false), keyVisible = ref(false), devicesVisible = ref(false), activateVisible = ref(false), activationResultVisible = ref(false);
const rows = ref<ApiLicense[]>([]), devices = ref<LicenseDevice[]>([]), total = ref(0), createdKey = ref('');
const activeLicenseId = ref<string | number>();
const activeLicense = ref<ApiLicense>();
const activationResult = ref<LicenseActivationResult>();
const query = reactive({ keyword: '', status: '', pageNum: 1, pageSize: 10 });
const form = reactive({ customerName: '', features: 'MES_PASS_SFC', policy: 'HYBRID', maxDevices: 1, heartbeatSeconds: 60, offlineHours: 24, validUntil: '' });
const activateForm = reactive({ deviceName: '', hardwareId: '', macAddress: '', cpuId: '', diskSerial: '' });
const activationConfigText = computed(() => JSON.stringify(activationResult.value || {}, null, 2));

async function load() { loading.value = true; try { const r = await listLicenses(query); rows.value = r.rows || []; total.value = r.total || 0; } finally { loading.value = false; } }
async function create() {
  if (!form.customerName || !form.features || !form.validUntil) return ElMessage.warning(translateMessage('wms.license.completeAllFields'));
  saving.value = true;
  try { const r = await createLicense(form); if (r.code !== HttpStatus.SUCCESS || !r.data) return; createdKey.value = r.data.licenseKey; createVisible.value = false; keyVisible.value = true; await load(); } finally { saving.value = false; }
}
function openActivate(row: ApiLicense) {
  activeLicense.value = row;
  Object.assign(activateForm, { deviceName: '', hardwareId: '', macAddress: '', cpuId: '', diskSerial: '' });
  activateVisible.value = true;
}
async function activateDevice() {
  if (!activeLicense.value || !activateForm.hardwareId || !activateForm.macAddress) return ElMessage.warning(translateMessage('wms.license.enterMotherboardUuidAndMacAddress'));
  activating.value = true;
  try {
    const r = await activateLicenseDevice(activeLicense.value.id, activateForm);
    if (r.code !== HttpStatus.SUCCESS || !r.data) return;
    activationResult.value = r.data;
    activateVisible.value = false;
    activationResultVisible.value = true;
  } finally { activating.value = false; }
}
async function showDevices(row: ApiLicense) { activeLicenseId.value = row.id; const r = await listLicenseDevices(row.id); devices.value = r.data || []; devicesVisible.value = true; }
async function revoke(row: ApiLicense) { await ElMessageBox.confirm(`${translateMessage('wms.auto.confirmCancellation_f7e81a')} ${row.licenseNo}？`, translateMessage('common.message.prompt'), { type: 'warning' }); await revokeLicense(row.id); ElMessage.success(translateMessage('wms.license.revoked')); await load(); }
async function restore(row: ApiLicense) { await ElMessageBox.confirm(`${translateMessage('wms.auto.confirmRestore_b53745')} ${row.licenseNo}${translateMessage('wms.auto.afterRestorationTheDevice_9d4f3a')}`, translateMessage('common.message.prompt'), { type: 'warning' }); await restoreLicense(row.id); ElMessage.success(translateMessage('wms.license.restoredReactivateDeviceInAdministration')); await load(); }
async function unbind(row: LicenseDevice) { await ElMessageBox.confirm(translateMessage('wms.license.anAdministratorMustReactivateThisDeviceAfterUnlinking'), translateMessage('common.message.prompt'), { type: 'warning' }); await unbindLicenseDevice(row.id); if (activeLicenseId.value) await showDevices({ id: activeLicenseId.value } as ApiLicense); }
function isOnline(row: LicenseDevice) { return row.status === 'ACTIVE' && !!row.leaseExpireTime && new Date(row.leaseExpireTime).getTime() > Date.now(); }
async function copyKey() { await navigator.clipboard.writeText(createdKey.value); ElMessage.success(translateMessage('common.message.copied')); }
async function copyActivationConfig() { await navigator.clipboard.writeText(activationConfigText.value); ElMessage.success(translateMessage('wms.license.runtimeConfigurationCopied')); }
onMounted(load);
</script>

<style scoped>
.toolbar{display:flex;gap:10px;margin-bottom:16px}.toolbar .el-input{width:280px}.toolbar .el-select{width:140px}.pagination{display:flex;justify-content:flex-end;margin-top:16px}.unit{margin-left:8px;color:var(--el-text-color-secondary)}.key-input{margin-top:18px}.activate-form{margin-top:18px}.license-page{min-height:calc(100vh - 84px)}
</style>
