(function(globalScope) {
  'use strict';

  /**
   * 功能：清洗普通文本输入，减少 XSS 与无效空白字符。
   * 参数：value string，原始输入。
   * 返回：string，清洗后的文本。
   */
  function sanitizeText(value) {
    return String(value || '')
      .trim()
      .replace(/[<>"']/g, '')
      .replace(/[\u0000-\u001F\u007F]/g, '');
  }

  /**
   * 功能：标准化用户名，保留中文、字母、数字和下划线。
   * 参数：value string，原始用户名。
   * 返回：string，标准化后的用户名。
   */
  function sanitizeUsername(value) {
    return sanitizeText(value).replace(/[^0-9A-Za-z_\u4E00-\u9FFF]/g, '');
  }

  /**
   * 功能：标准化手机号，仅保留数字字符。
   * 参数：value string，原始手机号。
   * 返回：string，纯数字手机号。
   */
  function sanitizePhone(value) {
    return sanitizeText(value).replace(/\D/g, '');
  }

  /**
   * 功能：判断手机号是否符合大陆手机号格式。
   * 参数：value string，手机号文本。
   * 返回：boolean，格式正确返回 true。
   */
  function isValidPhone(value) {
    return /^1\d{10}$/.test(sanitizePhone(value));
  }

  /**
   * 功能：评估密码强度并给出实时提示。
   * 参数：password string，明文密码。
   * 返回：object，包含得分、等级、校验项和提示信息。
   */
  function evaluatePasswordStrength(password) {
    var safePassword = String(password || '');
    var checks = {
      minLength: safePassword.length >= 8,
      maxLength: safePassword.length <= 40,
      hasLetter: /[A-Za-z]/.test(safePassword),
      hasDigit: /\d/.test(safePassword),
      hasSpecial: /[^A-Za-z0-9]/.test(safePassword)
    };
    var score = Object.keys(checks).reduce(function(total, key) {
      return total + (checks[key] ? 1 : 0);
    }, 0);
    var valid = checks.minLength && checks.maxLength && checks.hasLetter && checks.hasDigit && checks.hasSpecial;
    var level = '弱';
    if (score >= 5 && valid) {
      level = '强';
    } else if (score >= 3) {
      level = '中';
    }
    return {
      score: score,
      valid: valid,
      level: level,
      message: valid ? '密码强度良好' : '密码需为 8-40 位，且同时包含字母、数字和特殊字符',
      checks: checks
    };
  }

  /**
   * 功能：根据当前访问环境计算后端 API 基础路径。
   * 参数：locationLike object，可选 location 对象。
   * 返回：string，API 基础路径。
   */
  function getApiBaseUrl(locationLike) {
    var current = locationLike || (typeof window !== 'undefined' ? window.location : null) || {};
    var hostname = current.hostname || '127.0.0.1';
    var protocol = current.protocol === 'https:' ? 'https:' : 'http:';
    var port = String(current.port || '');
    if (port === '8123' || port === '5500' || port === '5173') {
      return protocol + '//' + hostname + ':8081';
    }
    return '';
  }

  /**
   * 功能：将相对资源地址补齐为可访问的完整 URL。
   * 参数：url string，资源地址；locationLike object，可选 location 对象。
   * 返回：string，完整资源地址。
   */
  function resolveAssetUrl(url, locationLike) {
    var value = String(url || '').trim();
    if (!value) {
      return '';
    }
    if (/^https?:\/\//i.test(value) || value.startsWith('data:')) {
      return value;
    }
    var base = getApiBaseUrl(locationLike);
    return (base.replace(/\/$/, '') || '') + (value.startsWith('/') ? value : '/' + value);
  }

  /**
   * 功能：判断当前错误是否更像网络异常或离线场景。
   * 参数：error any，捕获到的异常。
   * 返回：boolean，网络异常返回 true。
   */
  function isOfflineLikeError(error) {
    var message = String(error && error.message || error || '').toLowerCase();
    return message.indexOf('failed to fetch') >= 0
      || message.indexOf('network') >= 0
      || message.indexOf('offline') >= 0
      || message.indexOf('timeout') >= 0
      || message.indexOf('abort') >= 0;
  }

  /**
   * 功能：将后端错误码转换为用户友好的前端提示文案。
   * 参数：code string，后端错误码；fallback string，兜底文案。
   * 返回：string，面向用户的提示文本。
   */
  function mapAuthErrorMessage(code, fallback) {
    var codeMap = {
      AUTH_UNAUTHORIZED: '登录状态已失效，请重新登录',
      AUTH_INVALID_CREDENTIALS: '用户名/手机号或密码错误',
      AUTH_WEAK_PASSWORD: '密码强度不足，请按提示重新设置',
      AUTH_USERNAME_EXISTS: '该用户名已被使用',
      AUTH_PHONE_EXISTS: '该手机号已被注册',
      AUTH_CAPTCHA_REQUIRED: '登录失败次数过多，请先完成验证码',
      AUTH_CAPTCHA_INVALID: '验证码错误，请重新输入',
      AUTH_CAPTCHA_EXPIRED: '验证码已过期，请重新获取',
      AUTH_ACCOUNT_LOCKED: '账号已被临时锁定，请稍后再试',
      AUTH_REFRESH_INVALID: '登录状态已失效，请重新登录',
      AUTH_AVATAR_EMPTY: '请选择要上传的头像图片',
      AUTH_AVATAR_TOO_LARGE: '头像文件不能超过 2MB',
      AUTH_AVATAR_TYPE_INVALID: '仅支持 JPG、PNG、WebP 格式头像',
      AUTH_AVATAR_INVALID: '头像文件已损坏或无法识别，请重新选择',
      AUTH_AVATAR_SAVE_FAILED: '头像保存失败，请稍后重试',
      AUTH_HTTPS_REQUIRED: '当前环境要求通过 HTTPS 提交登录与注册请求',
      VALIDATION_ERROR: fallback || '请检查输入内容是否完整',
      BAD_REQUEST_BODY: '请求数据格式不正确，请重新提交',
      HTTP_400: fallback || '请求参数不正确，请检查后重试',
      HTTP_401: '登录状态已失效，请重新登录',
      HTTP_403: '当前登录状态无权执行此操作，请重新登录后重试',
      HTTP_408: '请求超时，请检查网络后重试',
      HTTP_413: '上传文件过大，请压缩后再试',
      HTTP_500: fallback || '服务器处理失败，请稍后重试'
    };
    return codeMap[code] || fallback || '操作失败，请稍后重试';
  }

  var authCore = {
    sanitizeText: sanitizeText,
    sanitizeUsername: sanitizeUsername,
    sanitizePhone: sanitizePhone,
    isValidPhone: isValidPhone,
    evaluatePasswordStrength: evaluatePasswordStrength,
    getApiBaseUrl: getApiBaseUrl,
    resolveAssetUrl: resolveAssetUrl,
    isOfflineLikeError: isOfflineLikeError,
    mapAuthErrorMessage: mapAuthErrorMessage
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = authCore;
  }
  globalScope.AuthCore = authCore;
})(typeof globalThis !== 'undefined' ? globalThis : window);
