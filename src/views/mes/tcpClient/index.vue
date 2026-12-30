<template>
  <div class="tcp-debugger">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span>{{ $t('mes.auto.tcpClientDebuggingTool_0b4271') }}</span>
          <el-tag :type="isConnected ? 'success' : 'info'" size="small">
            {{ isConnected ? `${$t('mes.auto.connected_058a6b')} ${form.host}:${form.port}` : $t('mes.auto.notConnected_f2f3e9') }}
          </el-tag>
          <el-button type="primary" size="small" @click="handleConnect" :loading="connecting">
            {{ isConnected ? $t('mes.auto.disconnect_eb7246') : $t('mes.auto.connectToServer_65c838') }}
          </el-button>
        </div>
      </template>

      <el-form :model="form" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item :label="$t('mes.auto.serverAddress_2eb291')">
              <el-input v-model="form.host" :placeholder="$t('mes.auto.forExample_e8e3f7')" :disabled="isConnected" />
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item :label="$t('mes.auto.portNumber_ff2047')">
              <el-input-number v-model="form.port" :min="1" :max="65535" controls-position="right" :disabled="isConnected" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item :label="$t('mes.auto.autoReconnect_f4c208')">
          <el-switch v-model="form.autoReconnect" :disabled="isConnected" />
        </el-form-item>
      </el-form>

      <el-divider />

      <el-row :gutter="20">
        <el-col :span="12">
          <el-card shadow="never">
            <template #header>
              <div class="card-header">
                <span>{{ $t('mes.common.sendData') }}</span>
                <el-button type="primary" size="small" @click="sendData" :disabled="!isConnected"> {{ $t('mes.common.send') }} </el-button>
              </div>
            </template>

            <el-input v-model="sendText" type="textarea" :rows="5" :placeholder="$t('mes.common.enterDataToSend')" resize="none" />

            <div class="send-options">
              <el-checkbox v-model="sendOptions.autoClear">{{ $t('mes.common.clearAfterSending') }}</el-checkbox>
              <el-checkbox v-model="sendOptions.hexMode">{{ $t('mes.common.sendAsHexadecimal') }}</el-checkbox>
              <el-checkbox v-model="sendOptions.addNewline">{{ $t('mes.common.appendNewline') }}</el-checkbox>
            </div>
          </el-card>
        </el-col>

        <el-col :span="12">
          <el-card shadow="never">
            <template #header>
              <div class="card-header">
                <span>{{ $t('mes.common.receiveData') }}</span>
                <div>
                  <el-button type="info" size="small" @click="clearReceivedData">{{ $t('common.fields.clear') }}</el-button>
                  <el-button type="success" size="small" @click="saveReceivedData">{{ $t('common.action.save') }}</el-button>
                </div>
              </div>
            </template>

            <el-input v-model="receivedText" type="textarea" :rows="5" readonly resize="none" class="received-data" />

            <div class="receive-info">
              <span>{{ $t('mes.common.received') }} {{ receivedBytes }} {{ $t('mes.common.bytes') }}</span>
              <el-checkbox v-model="receiveOptions.autoScroll">{{ $t('common.label.autoScroll') }}</el-checkbox>
              <el-checkbox v-model="receiveOptions.showTimestamp">{{ $t('mes.auto.showTimestamp_91f807') }}</el-checkbox>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script lang="ts" setup>
import { translateMessage } from '@/utils/i18n';
import { ref, onBeforeUnmount, nextTick, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { TcpClient } from '@/utils/tcpClient';

// 连接表单
const form = ref({
  host: '127.0.0.1',
  port: 8080,
  autoReconnect: true
});

// 发送数据相关
const sendText = ref('');
const sendOptions = ref({
  autoClear: true,
  hexMode: false,
  addNewline: true
});

// 接收数据相关
const receivedText = ref('');
const receivedBytes = ref(0);
const receiveOptions = ref({
  autoScroll: true,
  showTimestamp: true
});

// 连接状态
const isConnected = ref(false);
const connecting = ref(false);
const tcpClient = ref<TcpClient | null>(null);

// 初始化TCP客户端
const initTcpClient = () => {
  tcpClient.value = new TcpClient({
    host: form.value.host,
    port: form.value.port,
    onConnect: () => {
      isConnected.value = true;
      connecting.value = false;
      addSystemMessage('TCP连接已建立');
      ElMessage.success(translateMessage('common.message.connected'));
    },
    onMessage: (data) => {
      addReceivedMessage(data);
    },
    onClose: () => {
      isConnected.value = false;
      addSystemMessage('TCP连接已关闭');
      if (form.value.autoReconnect) {
        ElMessage.warning(translateMessage('mes.tcpClient.connectionLostReconnecting'));
      }
    },
    onError: (error) => {
      connecting.value = false;
      ElMessage.error(`${translateMessage('mes.auto.connectionError_f344a8')} ${error.message}`);
    }
  });
};

// 连接/断开连接
const handleConnect = async () => {
  if (isConnected.value) {
    await disconnect();
    return;
  }

  if (!form.value.host || !form.value.port) {
    ElMessage.warning(translateMessage('mes.tcpClient.enterServerAddressAndPort'));
    return;
  }

  connecting.value = true;
  initTcpClient();

  try {
    await tcpClient.value?.connect();
  } catch (error) {
    connecting.value = false;
    ElMessage.error(`${translateMessage('mes.auto.connectionFailed_97223c')} ${error instanceof Error ? error.message : String(error)}`);
  }
};

// 断开连接
const disconnect = async () => {
  try {
    await tcpClient.value?.disconnect();
    tcpClient.value = null;
    isConnected.value = false;
    ElMessage.info(translateMessage('mes.tcpClient.disconnected'));
  } catch (error) {
    ElMessage.error(translateMessage('mes.tcpClient.disconnectFailed'));
  } finally {
    connecting.value = false;
  }
};

// 发送数据
const sendData = async () => {
  if (!sendText.value.trim()) {
    ElMessage.warning(translateMessage('mes.common.enterDataToSend'));
    return;
  }

  try {
    let dataToSend = sendText.value;

    if (sendOptions.value.addNewline && !dataToSend.endsWith('\n')) {
      dataToSend += '\n';
    }

    if (sendOptions.value.hexMode) {
      // 十六进制发送逻辑（需后端支持）
      await tcpClient.value?.send(hexEncode(dataToSend));
    } else {
      await tcpClient.value?.send(dataToSend);
    }

    // 显示发送的消息
    addSentMessage(dataToSend);

    if (sendOptions.value.autoClear) {
      sendText.value = '';
    }
  } catch (error) {
    ElMessage.error(`${translateMessage('mes.auto.sendingFailed_051c58')} ${error instanceof Error ? error.message : String(error)}`);
  }
};

// 添加接收消息
const addReceivedMessage = (message: string) => {
  const timestamp = receiveOptions.value.showTimestamp ? `[${new Date().toLocaleTimeString()}] ` : '';

  receivedText.value += `${timestamp}${message}\n`;
  receivedBytes.value += message.length;

  if (receiveOptions.value.autoScroll) {
    nextTick(() => {
      const textarea = document.querySelector('.received-data textarea') as HTMLTextAreaElement;
      if (textarea) {
        textarea.scrollTop = textarea.scrollHeight;
      }
    });
  }
};

// 添加发送消息
const addSentMessage = (message: string) => {
  const timestamp = receiveOptions.value.showTimestamp ? `[${new Date().toLocaleTimeString()}] ` : '';

  receivedText.value += `${timestamp}[发送] ${message}\n`;
  receivedBytes.value += message.length;
};

// 添加系统消息
const addSystemMessage = (message: string) => {
  const timestamp = receiveOptions.value.showTimestamp ? `[${new Date().toLocaleTimeString()}] ` : '';

  receivedText.value += `${timestamp}[系统] ${message}\n`;
};

// 清空接收数据
const clearReceivedData = () => {
  receivedText.value = '';
  receivedBytes.value = 0;
};

// 保存接收数据到文件
const saveReceivedData = () => {
  if (!receivedText.value) {
    ElMessage.warning(translateMessage('mes.common.nothingToSave'));
    return;
  }

  const blob = new Blob([receivedText.value], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `tcp_data_${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  ElMessage.success(translateMessage('mes.common.dataSaved'));
};

// 十六进制编码（示例）
const hexEncode = (str: string) => {
  let hex = '';
  for (let i = 0; i < str.length; i++) {
    hex += str.charCodeAt(i).toString(16).padStart(2, '0');
  }
  return hex;
};

// 组件卸载前断开连接
onBeforeUnmount(() => {
  disconnect();
});
</script>

<style scoped>
.tcp-debugger {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.send-options {
  margin-top: 10px;
  display: flex;
  gap: 15px;
}

.receive-info {
  margin-top: 10px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.received-data {
  font-family: monospace;
  white-space: pre-wrap;
}
</style>
