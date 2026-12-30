export default {
  login: {
    code: 'รหัสยืนยัน',
    logging: 'กำลังเข้าสู่ระบบ…',
    login: 'เข้าสู่ระบบ',
    password: 'รหัสผ่าน',
    rememberPassword: 'จดจำรหัสผ่าน',
    rule: {
      code: {
        required: 'โปรดป้อนรหัสยืนยัน'
      },
      password: {
        required: 'โปรดป้อนรหัสผ่าน'
      },
      tenantId: {
        required: 'โปรดป้อนรหัสผู้เช่า'
      },
      username: {
        required: 'โปรดป้อนชื่อผู้ใช้'
      }
    },
    selectPlaceholder: 'เลือกหรือป้อนชื่อบริษัท',
    switchregisterPage: 'สมัครบัญชี',
    title: 'ระบบจัดการการผลิต',
    username: 'ชื่อผู้ใช้'
  },
  register: {
    code: 'รหัสยืนยัน',
    confirmPassword: 'ยืนยันรหัสผ่าน',
    password: 'รหัสผ่าน',
    register: 'สมัครบัญชี',
    registerSuccess: 'สมัครบัญชี {username} สำเร็จ',
    registering: 'กำลังสมัครบัญชี…',
    rule: {
      code: {
        required: 'โปรดป้อนรหัสยืนยัน'
      },
      confirmPassword: {
        equalToPassword: 'รหัสผ่านทั้งสองครั้งไม่ตรงกัน',
        required: 'โปรดป้อนรหัสผ่านอีกครั้ง'
      },
      password: {
        length: 'รหัสผ่านต้องยาว {min} ถึง {max} ตัวอักษร',
        pattern: 'ห้ามใช้อักขระต่อไปนี้: {strings}',
        required: 'โปรดป้อนรหัสผ่าน'
      },
      tenantId: {
        required: 'โปรดป้อนรหัสผู้เช่า'
      },
      username: {
        length: 'ชื่อผู้ใช้ต้องยาว {min} ถึง {max} ตัวอักษร',
        required: 'โปรดป้อนชื่อผู้ใช้'
      }
    },
    selectPlaceholder: 'เลือกหรือป้อนชื่อบริษัท',
    switchLoginPage: 'เข้าสู่ระบบด้วยบัญชีที่มีอยู่',
    title: 'ระบบจัดการโรงงานอัจฉริยะ Kemflo',
    username: 'ชื่อผู้ใช้'
  }
};
