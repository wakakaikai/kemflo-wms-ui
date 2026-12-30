export default {
  login: {
    code: '验证码',
    logging: '登 录 中...',
    login: '登 录',
    password: '密码',
    rememberPassword: '记住密码',
    rule: {
      code: {
        required: '请输入验证码'
      },
      password: {
        required: '请输入您的密码'
      },
      tenantId: {
        required: '请输入您的租户编号'
      },
      username: {
        required: '请输入您的账号'
      }
    },
    selectPlaceholder: '请选择/输入公司名称',
    switchregisterPage: '立即注册',
    title: '制造管理系统',
    username: '账号'
  },
  register: {
    code: '验证码',
    confirmPassword: '确认密码',
    password: '密码',
    register: '注 册',
    registerSuccess: '恭喜你，您的账号 {username} 注册成功！',
    registering: '注 册 中...',
    rule: {
      code: {
        required: '请输入验证码'
      },
      confirmPassword: {
        equalToPassword: '两次输入的密码不一致',
        required: '请再次输入您的密码'
      },
      password: {
        length: '用户密码长度必须介于 {min} 和 {max} 之间',
        pattern: '不能包含非法字符：{strings}',
        required: '请输入您的密码'
      },
      tenantId: {
        required: '请输入您的租户编号'
      },
      username: {
        length: '用户账号长度必须介于 {min} 和 {max} 之间',
        required: '请输入您的账号'
      }
    },
    selectPlaceholder: '请选择/输入公司名称',
    switchLoginPage: '使用已有账户登录',
    title: '溢泰制造智能工厂管理系统',
    username: '账号'
  }
};
