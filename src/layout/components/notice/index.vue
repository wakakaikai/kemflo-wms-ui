<template>
  <div v-loading="state.loading" class="layout-navbars-breadcrumb-user-news">
    <div class="head-box">
      <div class="head-box-title">{{ $t('layout.notice.announcements') }}</div>
      <div v-if="newsList.length > 0" class="head-box-actions">
        <div class="head-box-btn" @click="readAll">{{ $t('layout.notice.markAllAsRead') }}</div>
        <div class="head-box-btn danger" @click="clearAll">{{ $t('layout.notice.clearMessages') }}</div>
      </div>
    </div>
    <div v-loading="state.loading" class="content-box">
      <template v-if="newsList.length > 0">
        <div v-for="(v, k) in newsList" :key="k" class="content-box-item" @click="onNewsClick(k)">
          <div class="item-conten">
            <div>{{ v.message }}</div>
            <div class="content-box-msg"></div>
            <div class="content-box-time">{{ v.time }}</div>
          </div>
          <!-- 已读/未读 -->
          <span v-if="v.read" class="el-tag el-tag--success el-tag--mini read">{{ $t('common.label.read') }}</span>
          <span v-else class="el-tag el-tag--danger el-tag--mini read">{{ $t('common.label.unread') }}</span>
        </div>
      </template>
      <el-empty v-else :description="$t('common.label.noMessages')"></el-empty>
    </div>
    <div v-if="newsList.length > 0" class="foot-box" @click="onGoToGiteeClick">{{ $t('layout.notice.openCallDashboard') }}</div>
  </div>
</template>

<script setup lang="ts" name="layoutBreadcrumbUserNews">
import { translateMessage } from '@/utils/i18n';
import { useNoticeStore } from '@/store/modules/notice';
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const route = useRoute();
const noticeStore = useNoticeStore();
// const { readAll } = useNoticeStore();

// 定义变量内容
const state = reactive({
  loading: false
});
const newsList = ref([]) as any;

/**
 * 初始化数据
 * @returns
 */
const getTableData = async () => {
  state.loading = true;
  newsList.value = noticeStore.state.notices;
  state.loading = false;
};

//点击消息，写入已读
const onNewsClick = async (index: any) => {
  try {
    state.loading = true;
    const noticeId = newsList.value[index].id;
    await noticeStore.markAsRead(noticeId);
    // 更新本地状态
    newsList.value = [...noticeStore.state.notices];
  } finally {
    state.loading = false;
  }
};
// 全部已读
const readAll = async () => {
  try {
    state.loading = true;
    await noticeStore.markAllAsRead();
    newsList.value = [...noticeStore.state.notices];
  } finally {
    state.loading = false;
  }
};

// 清空全部消息
const clearAll = async () => {
  try {
    await ElMessageBox.confirm(translateMessage('layout.notice.permanentlyClearAllMessagesThisCannotBeUndone'), translateMessage('common.message.prompt'), {
      confirmButtonText: translateMessage('common.action.clearAll'),
      cancelButtonText: translateMessage('common.action.cancel'),
      type: 'warning'
    });
  } catch {
    return;
  }

  try {
    state.loading = true;
    await noticeStore.removeAllNotices();
    newsList.value = [...noticeStore.state.notices];
    ElMessage.success(translateMessage('layout.notice.messagesCleared'));
  } finally {
    state.loading = false;
  }
};
// 前往通知中心点击
const onGoToGiteeClick = () => {
  proxy.$router.push({
    path: `/scada/abnormalCallScada`
  });
};

onMounted(() => {
  nextTick(() => {
    getTableData();
  });
});
</script>

<style lang="scss" scoped>
.layout-navbars-breadcrumb-user-news {
  .head-box {
    display: flex;
    border-bottom: 1px solid var(--el-border-color-lighter);
    box-sizing: border-box;
    color: var(--el-text-color-primary);
    justify-content: space-between;
    height: 35px;
    align-items: center;
    .head-box-actions {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .head-box-btn {
      color: var(--el-color-primary);
      font-size: 13px;
      cursor: pointer;
      opacity: 0.8;
      &:hover {
        opacity: 1;
      }
      &.danger {
        color: var(--el-color-danger);
      }
    }
  }
  .content-box {
    height: 300px;
    overflow: auto;
    font-size: 13px;
    .content-box-item {
      padding-top: 12px;
      display: flex;
      &:last-of-type {
        padding-bottom: 12px;
      }
      .content-box-msg {
        color: var(--el-text-color-secondary);
        margin-top: 5px;
        margin-bottom: 5px;
      }
      .content-box-time {
        color: var(--el-text-color-secondary);
      }
      .item-conten {
        width: 100%;
        display: flex;
        flex-direction: column;
      }
    }
  }
  .foot-box {
    height: 35px;
    color: var(--el-color-primary);
    font-size: 13px;
    cursor: pointer;
    opacity: 0.8;
    display: flex;
    align-items: center;
    justify-content: center;
    border-top: 1px solid var(--el-border-color-lighter);
    &:hover {
      opacity: 1;
    }
  }
  :deep(.el-empty__description p) {
    font-size: 13px;
  }
}
</style>
