/**
 * Public demo credentials for the Sauce Labs SauceDemo site.
 *
 * NOTE: These are the official, publicly documented demo accounts published by
 * Sauce Labs at https://www.saucedemo.com. They are not secrets — anyone can
 * use them — and are committed here intentionally so the suite is reproducible.
 */

export interface User {
  username: string;
  password: string;
}

export const PASSWORD = 'secret_sauce';

export const STANDARD_USER: User = {
  username: 'standard_user',
  password: PASSWORD,
};

export const LOCKED_OUT_USER: User = {
  username: 'locked_out_user',
  password: PASSWORD,
};

export const PROBLEM_USER: User = {
  username: 'problem_user',
  password: PASSWORD,
};

export const PERFORMANCE_GLITCH_USER: User = {
  username: 'performance_glitch_user',
  password: PASSWORD,
};

export const USERS = {
  standard: STANDARD_USER,
  lockedOut: LOCKED_OUT_USER,
  problem: PROBLEM_USER,
  performanceGlitch: PERFORMANCE_GLITCH_USER,
} as const;

/**
 * Data-driven negative login scenarios. Each case feeds the login spec so we
 * cover the auth boundary cases from a single source of truth.
 */
export interface LoginCase {
  description: string;
  username: string;
  password: string;
  expectedError: string;
}

export const NEGATIVE_LOGIN_CASES: LoginCase[] = [
  {
    description: 'locked out user is rejected with a lockout message',
    username: LOCKED_OUT_USER.username,
    password: LOCKED_OUT_USER.password,
    expectedError: 'Epic sadface: Sorry, this user has been locked out.',
  },
  {
    description: 'empty username is rejected',
    username: '',
    password: PASSWORD,
    expectedError: 'Epic sadface: Username is required',
  },
  {
    description: 'empty password is rejected',
    username: STANDARD_USER.username,
    password: '',
    expectedError: 'Epic sadface: Password is required',
  },
  {
    description: 'wrong password is rejected',
    username: STANDARD_USER.username,
    password: 'wrong_password',
    expectedError:
      'Epic sadface: Username and password do not match any user in this service',
  },
];
