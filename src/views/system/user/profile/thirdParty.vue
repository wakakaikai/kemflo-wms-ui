<template>
  <div>
    <el-table :data="auths" border style="width: 100%; height: 100%; font-size: 14px">
      <el-table-column :label="$t('common.fields.sequenceNumber')" width="50" type="index" />
      <el-table-column :label="$t('system.auto.linkedAccountPlatform_1c953a')" width="140" align="center" prop="source" show-overflow-tooltip />
      <el-table-column :label="$t('system.auto.profilePicture_4ceeeb')" width="120" align="center" prop="avatar">
        <template #default="scope">
          <img :src="scope.row.avatar" style="width: 45px; height: 45px" />
        </template>
      </el-table-column>
      <el-table-column :label="$t('system.auto.systemAccount_dbaac6')" width="180" align="center" prop="userName" :show-overflow-tooltip="true" />
      <el-table-column :label="$t('system.auto.bindingTime_d9bbd3')" width="180" align="center" prop="createTime" />
      <el-table-column :label="$t('common.label.operations')" width="80" align="center" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button size="small" text @click="unlockAuth(scope.row)">{{ $t('common.label.unbind') }}</el-button>
        </template>
      </el-table-column>
    </el-table>

    <div id="git-user-binding">
      <h4 class="provider-desc">{{ $t('system.auto.youCanLinkThe_14b684') }}</h4>
      <div id="authlist" class="user-bind">
        <a class="third-app" href="#" :title="$t('system.auto.logInWithWechat_f15fc2')" @click="authUrl('wechat')">
          <div class="git-other-login-icon">
            <svg-icon icon-class="wechat" />
          </div>
          <span class="app-name">WeiXin</span>
        </a>
        <a class="third-app" href="#" :title="$t('system.auto.logInWithMaxkey_dffc3d')" @click="authUrl('maxkey')">
          <div class="git-other-login-icon">
            <svg-icon icon-class="maxkey" />
          </div>
          <span class="app-name">MaxKey</span>
        </a>
        <a class="third-app" href="#" :title="$t('system.auto.logInWithTopiam_fe859b')" @click="authUrl('topiam')">
          <div class="git-other-login-icon">
            <svg-icon icon-class="topiam" />
          </div>
          <span class="app-name">TopIam</span>
        </a>
        <a class="third-app" href="#" :title="$t('system.auto.logInWithGitee_142793')" @click="authUrl('gitee')">
          <div class="git-other-login-icon">
            <svg-icon icon-class="gitee" />
          </div>
          <span class="app-name">Gitee</span>
        </a>
        <a class="third-app" href="#" :title="$t('system.auto.logInWithGithub_ca6b3b')" @click="authUrl('github')">
          <div class="git-other-login-icon">
            <svg-icon icon-class="github" />
          </div>
          <span class="app-name">Github</span>
        </a>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { translateMessage } from '@/utils/i18n';
import { authUnlock, authRouterUrl } from '@/api/system/social/auth';
import { propTypes } from '@/utils/propTypes';
import { useUserStore } from '@/store/modules/user';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const props = defineProps({
  auths: propTypes.any.isRequired
});
const auths = computed(() => props.auths);

const unlockAuth = (row: any) => {
  ElMessageBox.confirm(translateMessage('system.auto.areYouSureYou_54b09b') + row.source + translateMessage('system.auto.accountLinking_465ad1'))
    .then(() => {
      return authUnlock(row.id);
    })
    .then((res: any) => {
      if (res.code === 200) {
        proxy?.$modal.msgSuccess(translateMessage('system.user.unlinked'));
        proxy?.$tab.refreshPage();
      } else {
        proxy?.$modal.msgError(res.msg);
      }
    })
    .catch(() => {});
};

const authUrl = (source: string) => {
  authRouterUrl(source, useUserStore().tenantId).then((res: any) => {
    if (res.code === 200) {
      window.location.href = res.data;
    } else {
      proxy?.$modal.msgError(res.msg);
    }
  });
};
</script>

<style lang="scss" scoped>
.user-bind .third-app {
  display: -webkit-box;
  display: -ms-flexbox;
  display: flex;
  -webkit-box-orient: vertical;
  -webkit-box-direction: normal;
  -ms-flex-direction: column;
  flex-direction: column;
  -webkit-box-align: center;
  -ms-flex-align: center;
  align-items: center;
  min-width: 80px;
  float: left;
}

.user-bind {
  font-size: 1rem;
  text-align: start;
  height: 50px;
  margin-top: 10px;
}

.git-other-login-icon > img {
  height: 32px;
}

a {
  text-decoration: none;
  cursor: pointer;
  color: #005980;
}

.provider-desc {
  font-family:
    -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', 'Liberation Sans',
    'PingFang SC', 'Microsoft YaHei', 'Hiragino Sans GB', 'Wenquanyi Micro Hei', 'WenQuanYi Zen Hei', 'ST Heiti', SimHei, SimSun,
    'WenQuanYi Zen Hei Sharp', sans-serif;
  font-size: 1.071rem;
}

td > img {
  height: 20px;
  width: 20px;
  display: inline-block;
  border-radius: 50%;
  margin-right: 5px;
}
</style>
