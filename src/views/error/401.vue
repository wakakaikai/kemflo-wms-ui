<template>
  <div class="errPage-container">
    <el-button icon="arrow-left" class="pan-back-btn" @click="back"> {{ $t('common.action.back') }}</el-button>
    <el-row>
      <el-col :span="12">
        <h1 class="text-jumbo text-ginormous">{{ $t('common.auto.error_dea484') }}</h1>
        <h2>{{ $t('common.auto.youDonTHave_be6c81') }}</h2>
        <h6>{{ $t('common.auto.sorryYouDoNot_fabed7') }}</h6>
        <ul class="list-unstyled">
          <li class="link-type">
            <router-link to="/"> {{ $t('common.auto.returnToHomePage_9997e8') }} </router-link>
          </li>
        </ul>
      </el-col>
      <el-col :span="12">
        <img :src="errGif" width="313" height="428" alt="Girl has dropped her ice cream." />
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import errImage from '@/assets/401_images/401.gif';

const { proxy } = getCurrentInstance() as ComponentInternalInstance;

const errGif = ref(errImage + '?' + +new Date());

function back() {
  if (proxy?.$route.query.noGoBack) {
    proxy.$router.push({ path: '/' });
  } else {
    proxy?.$router.go(-1);
  }
}
</script>

<style lang="scss" scoped>
.errPage-container {
  width: 800px;
  max-width: 100%;
  margin: 100px auto;
  .pan-back-btn {
    background: #008489;
    color: #fff;
    border: none !important;
  }
  .pan-gif {
    margin: 0 auto;
    display: block;
  }
  .pan-img {
    display: block;
    margin: 0 auto;
    width: 100%;
  }
  .text-jumbo {
    font-size: 60px;
    font-weight: 700;
    color: #484848;
  }
  .list-unstyled {
    font-size: 14px;
    li {
      padding-bottom: 5px;
    }
    a {
      color: #008489;
      text-decoration: none;
      &:hover {
        text-decoration: underline;
      }
    }
  }
}
</style>
