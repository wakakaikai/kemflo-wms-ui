export default {
  login: {
    code: 'Verification Code',
    logging: 'Logging...',
    login: 'Login',
    password: 'Password',
    rememberPassword: 'Remember me',
    rule: {
      code: {
        required: 'Please enter a verification code'
      },
      password: {
        required: 'Please enter your password'
      },
      tenantId: {
        required: 'Please enter your tenant id'
      },
      username: {
        required: 'Please enter your account'
      }
    },
    selectPlaceholder: 'Please select/enter a company name',
    switchregisterPage: 'Sign up now',
    title: 'Manufacturing Management System',
    username: 'Username'
  },
  register: {
    code: 'Verification Code',
    confirmPassword: 'Confirm Password',
    password: 'Password',
    register: 'Register',
    registerSuccess: 'Congratulations, your {username} account has been registered!',
    registering: 'Registering...',
    rule: {
      code: {
        required: 'Please enter a verification code'
      },
      confirmPassword: {
        equalToPassword: 'The password entered twice is inconsistent',
        required: 'Please enter your password again'
      },
      password: {
        length: 'The user password must be between {min} and {max} in length',
        pattern: "Can't contain illegal characters: {strings}",
        required: 'Please enter your password'
      },
      tenantId: {
        required: 'Please enter your tenant id'
      },
      username: {
        length: 'The length of the user account must be between {min} and {max}',
        required: 'Please enter your account'
      }
    },
    selectPlaceholder: 'Please select/enter a company name',
    switchLoginPage: 'Log in with an existing account',
    title: 'Kemflo Smart Manufacturing System',
    username: 'Username'
  }
};
