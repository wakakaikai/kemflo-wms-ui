<template>
  <div class="fixed right-4 bottom-4 z-50">
    <!-- 主按钮 - 使用Popover组件 -->
    <el-popover placement="top-start" :width="200" trigger="hover" popper-class="contact-popover">
      <template #reference>
        <el-button type="primary" class="main-call-btn" round>
          <div class="flex flex-col items-center justify-center">
            <el-icon class="text-xl">
              <Service />
            </el-icon>
            <span class="text-sm mt-1">{{ $t('mes.auto.contactUs_152d3d') }}</span>
          </div>
        </el-button>
      </template>

      <!-- Popover内容 - 按钮组 -->
      <div class="contact-button-group">
        <div class="flex flex-col space-y-4">
          <!-- 物料呼叫 (蓝色) -->
          <el-button type="primary" class="call-btn material-call relative ml-[11px]" @click="handleMaterialCall">
            <el-icon class="mr-1">
              <Box />
            </el-icon>
            {{ $t('common.fields.material') }}
            <div class="indicator-bar"></div>
          </el-button>

          <!-- 设备呼叫 (橙色) -->
          <el-button type="warning" class="call-btn equipment-call relative" @click="handleEquipmentCall">
            <el-icon class="mr-1">
              <Setting />
            </el-icon>
            {{ $t('common.fields.device') }}
            <div class="indicator-bar"></div>
          </el-button>

          <!-- 品质呼叫 (红色+金色图标) -->
          <el-button type="danger" class="call-btn quality-call relative" @click="handleQualityCall">
            <el-icon class="mr-1">
              <Medal />
            </el-icon> {{ $t('mes.auto.quality_8c6c3f') }} <div class="indicator-bar"></div>
          </el-button>

          <!-- 其他呼叫 (紫色) -->
          <el-button class="call-btn other-call relative bg-purple-500 hover:bg-purple-600 text-white" @click="handleOtherCall">
            <el-icon class="mr-1">
              <MoreFilled />
            </el-icon>
            {{ $t('common.label.other') }}
            <div class="indicator-bar"></div>
          </el-button>

          <!-- 取消按钮 (使用独特灰色) -->
          <el-button class="call-btn cancel-call relative bg-gray-500 hover:bg-gray-600 text-white" @click="handleCancel">
            <el-icon class="mr-1">
              <Close />
            </el-icon>
            {{ $t('common.action.cancel') }}
            <div class="indicator-bar"></div>
          </el-button>
        </div>
      </div>
    </el-popover>
  </div>
</template>

<script setup lang="ts">
import { translateMessage } from '@/utils/i18n';
import { Box, Setting, Medal, MoreFilled, Service, Close } from '@element-plus/icons-vue';
import * as services from '@/api/mes/workpanel';

const emit = defineEmits(['material-call', 'equipment-call', 'quality-call', 'other-call', 'cancel']);

// 原有方法保持不变
const handleMaterialCall = () => {
  services.sendMesWebSocket({
    userIds: [1, '1831986097686552578'],
    message: JSON.stringify({
      'title': translateMessage('mes.auto.materialCall_3537a1'),
      'content': translateMessage('mes.auto.sa0082ProductionLineRequires_2f6dac'),
      'category': 'alert',
      'priority': 3,
      'line': 'SA0082',
      'material': 'XYZ-123'
    })
  });
  emit('material-call');
};

const handleEquipmentCall = () => {
  services.sendMesWebSocket({
    userIds: [1, '1831986097686552578'],
    message: translateMessage('mes.auto.deviceCall_0bf121')
  });
  emit('equipment-call');
};

const handleQualityCall = () => {
  services.sendMesWebSocket({
    userIds: [1, '1831986097686552578'],
    message: translateMessage('mes.auto.qualityCall_92f677')
  });
  emit('quality-call');
};

const handleOtherCall = () => {
  services.sendMesWebSocket({
    userIds: [1, '1831986097686552578'],
    message: translateMessage('mes.auto.otherCalls_22497b')
  });
  emit('other-call');
};

const handleCancel = () => {
  services.sendMesWebSocket({
    sessionKeys: [1, '1831986097686552578'],
    message: translateMessage('mes.notice.cancelCall')
  });
  emit('cancel');
  // 处理取消逻辑
};
</script>

<style scoped>
/* 主按钮样式 */
.main-call-btn {
  width: 70px;
  height: 70px;
  padding: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-radius: 50% !important;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transition: all 0.3s ease;
}
/* 基础按钮样式 */
.call-btn {
  height: 50px;
  border-radius: 15px !important;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  position: relative;
  overflow: visible;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 500;
  border: none !important;
}

.main-call-btn:hover {
  transform: scale(1.1);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
}

/* 联系按钮组样式 */
.contact-button-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.contact-btn {
  width: 100%;
  justify-content: flex-start;
  border-radius: 8px !important;
  margin: 0 !important;
}

/* 指示条样式 */
.indicator-bar {
  position: absolute;
  right: -6px;
  top: 50%;
  transform: translateY(-50%);
  width: 4px;
  height: 30px;
  background: currentColor;
  border-radius: 2px;
  opacity: 0.8;
  transition: all 0.3s ease;
}

/* 悬停效果 */
.call-btn:hover {
  transform: translateX(-5px);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.15);
}

.call-btn:hover .indicator-bar {
  right: -8px;
  opacity: 1;
}

/* 各按钮颜色配置 */
.material-call {
  background: linear-gradient(135deg, #3b82f6, #2563eb) !important;
  color: white !important;
}

.material-call:hover {
  background: linear-gradient(135deg, #2563eb, #1d4ed8) !important; /* 深蓝 */
  box-shadow: 0 6px 12px rgba(59, 130, 246, 0.25);
}

.equipment-call {
  background: linear-gradient(135deg, #f59e0b, #d97706) !important;
  color: white !important;
}

.equipment-call:hover {
  background: linear-gradient(135deg, #d97706, #b45309) !important; /* 深橙 */
  box-shadow: 0 6px 12px rgba(245, 158, 11, 0.25);
}

.quality-call {
  background: linear-gradient(135deg, #ef4444, #dc2626) !important;
  color: white !important;
}

.quality-call:hover {
  background: linear-gradient(135deg, #dc2626, #b91c1c) !important; /* 深红 */
  box-shadow: 0 6px 12px rgba(239, 68, 68, 0.25);
}

.other-call {
  background: linear-gradient(135deg, #8b5cf6, #7c3aed) !important;
  color: white !important;
}

.other-call:hover {
  background: linear-gradient(135deg, #7c3aed, #6d28d9) !important;
}

.cancel-call {
  background: linear-gradient(135deg, #94a3b8, #64748b) !important;
  color: white !important;
}

.cancel-call:hover {
  background: linear-gradient(135deg, #64748b, #475569) !important;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .call-btn {
    width: 100px;
    height: 44px;
    font-size: 14px;
  }

  .indicator-bar {
    height: 24px;
  }
}
</style>

<style>
/* Popover自定义样式 */
.contact-popover {
  padding: 12px !important;
  border-radius: 12px !important;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15) !important;
}

.contact-popover .el-popper__arrow {
  display: none !important;
}
</style>
