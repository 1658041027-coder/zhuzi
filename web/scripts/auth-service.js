(function(globalScope) {
  'use strict';

  var AuthCore = globalScope.AuthCore;
  if (!AuthCore) {
    return;
  }

  var STORAGE_KEYS = {
    localSession: 'zhuzi.auth.local-session',
    sessionSession: 'zhuzi.auth.session-session',
    rememberedCredentials: 'zhuzi.auth.remembered-credentials',
    credentialKey: 'zhuzi.auth.credential-key',
    theme: 'zhuzi.auth.theme'
  };

  var state = {
    session: null,
    readyPromise: null,
    refreshPromise: null
  };

  /**
   * 功能：读取浏览器存储，异常时安全返回空值。
   * 参数：storage Storage，目标存储对象；key string，存储键。
   * 返回：string|null，读取到的值。
   */
  function safeRead(storage, key) {
    try {
      return storage ? storage.getItem(key) : null;
    } catch (error) {
      return null;
    }
  }

  /**
   * 功能：写入浏览器存储，异常时吞掉错误避免阻断主流程。
   * 参数：storage Storage，目标存储对象；key string，存储键；value string，存储值。
   * 返回：void。
   */
  function safeWrite(storage, key, value) {
    try {
      if (storage) {
        storage.setItem(key, value);
      }
    } catch (error) {}
  }

  /**
   * 功能：移除浏览器存储中的指定键值。
   * 参数：storage Storage，目标存储对象；key string，存储键。
   * 返回：void。
   */
  function safeRemove(storage, key) {
    try {
      if (storage) {
        storage.removeItem(key);
      }
    } catch (error) {}
  }

  /**
   * 功能：将字节数组转换为 Base64 文本，便于安全存储。
   * 参数：bytes Uint8Array，字节数组。
   * 返回：string，Base64 文本。
   */
  function bytesToBase64(bytes) {
    var binary = '';
    for (var i = 0; i < bytes.length; i += 1) {
      binary += String.fromCharCode(bytes[i]);
    }
    return globalScope.btoa(binary);
  }

  /**
   * 功能：将 Base64 文本恢复为字节数组。
   * 参数：value string，Base64 文本。
   * 返回：Uint8Array，字节数组。
   */
  function base64ToBytes(value) {
    var binary = globalScope.atob(value);
    var bytes = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }

  /**
   * 功能：获取或创建本地设备专用的凭证加密密钥。
   * 参数：无。
   * 返回：Promise<CryptoKey|null>，AES 密钥。
   */
  async function getCredentialCryptoKey() {
    if (!globalScope.crypto || !globalScope.crypto.subtle) {
      return null;
    }
    var encoded = safeRead(globalScope.localStorage, STORAGE_KEYS.credentialKey);
    if (!encoded) {
      var raw = new Uint8Array(32);
      globalScope.crypto.getRandomValues(raw);
      encoded = bytesToBase64(raw);
      safeWrite(globalScope.localStorage, STORAGE_KEYS.credentialKey, encoded);
    }
    return globalScope.crypto.subtle.importKey(
      'raw',
      base64ToBytes(encoded),
      { name: 'AES-GCM' },
      false,
      ['encrypt', 'decrypt']
    );
  }

  /**
   * 功能：加密本地记住密码使用的敏感数据。
   * 参数：payload object，需要加密的对象。
   * 返回：Promise<string>，加密后的 Base64 文本。
   */
  async function encryptPayload(payload) {
    var cryptoKey = await getCredentialCryptoKey();
    var rawText = JSON.stringify(payload || {});
    if (!cryptoKey) {
      return globalScope.btoa(unescape(encodeURIComponent(rawText)));
    }
    var iv = new Uint8Array(12);
    globalScope.crypto.getRandomValues(iv);
    var encoded = new TextEncoder().encode(rawText);
    var encrypted = await globalScope.crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, cryptoKey, encoded);
    var merged = new Uint8Array(iv.length + encrypted.byteLength);
    merged.set(iv, 0);
    merged.set(new Uint8Array(encrypted), iv.length);
    return bytesToBase64(merged);
  }

  /**
   * 功能：解密本地保存的敏感数据。
   * 参数：payload string，加密后的 Base64 文本。
   * 返回：Promise<object|null>，解密后的对象。
   */
  async function decryptPayload(payload) {
    if (!payload) {
      return null;
    }
    var cryptoKey = await getCredentialCryptoKey();
    if (!cryptoKey) {
      return JSON.parse(decodeURIComponent(escape(globalScope.atob(payload))));
    }
    var bytes = base64ToBytes(payload);
    var iv = bytes.slice(0, 12);
    var encrypted = bytes.slice(12);
    var decrypted = await globalScope.crypto.subtle.decrypt({ name: 'AES-GCM', iv: iv }, cryptoKey, encrypted);
    return JSON.parse(new TextDecoder().decode(decrypted));
  }

  /**
   * 功能：将服务端认证响应规范化为统一的会话对象。
   * 参数：payload object，接口返回数据；persistent boolean，是否持久化。
   * 返回：object|null，规范化后的会话对象。
   */
  function normalizeSession(payload, persistent) {
    if (!payload || !payload.accessToken || !payload.refreshToken || !payload.user) {
      return null;
    }
    var now = Date.now();
    return {
      accessToken: payload.accessToken,
      refreshToken: payload.refreshToken,
      user: payload.user,
      tokenType: payload.tokenType || 'Bearer',
      expiresAt: now + Number(payload.expiresInSeconds || 0) * 1000,
      refreshExpiresAt: now + Number(payload.refreshExpiresInSeconds || 0) * 1000,
      persistent: Boolean(persistent)
    };
  }

  /**
   * 功能：将当前登录会话持久化到浏览器存储。
   * 参数：session object，会话对象。
   * 返回：void。
   */
  function persistSession(session, silent) {
    state.session = session || null;
    safeRemove(globalScope.localStorage, STORAGE_KEYS.localSession);
    safeRemove(globalScope.sessionStorage, STORAGE_KEYS.sessionSession);
    if (!session) {
      if (!silent) {
        notifyAuthChanged();
      }
      return;
    }
    var serialized = JSON.stringify(session);
    if (session.persistent) {
      safeWrite(globalScope.localStorage, STORAGE_KEYS.localSession, serialized);
    } else {
      safeWrite(globalScope.sessionStorage, STORAGE_KEYS.sessionSession, serialized);
    }
    if (!silent) {
      notifyAuthChanged();
    }
  }

  /**
   * 功能：从浏览器存储恢复已存在的登录会话。
   * 参数：无。
   * 返回：object|null，会话对象。
   */
  function loadStoredSession() {
    var raw = safeRead(globalScope.sessionStorage, STORAGE_KEYS.sessionSession)
      || safeRead(globalScope.localStorage, STORAGE_KEYS.localSession);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw);
    } catch (error) {
      return null;
    }
  }

  /**
   * 功能：通知界面层当前登录状态已发生变化。
   * 参数：无。
   * 返回：void。
   */
  function notifyAuthChanged() {
    globalScope.dispatchEvent(new CustomEvent('auth:changed', {
      detail: getSessionSnapshot()
    }));
  }

  /**
   * 功能：返回当前会话的安全快照，避免外部直接改写内部状态。
   * 参数：无。
   * 返回：object|null，会话快照。
   */
  function getSessionSnapshot() {
    return state.session ? JSON.parse(JSON.stringify(state.session)) : null;
  }

  /**
   * 功能：根据后端响应构造标准化错误对象。
   * 参数：response Response，请求响应对象。
   * 返回：Promise<Error>，可抛出的错误对象。
   */
  async function buildErrorFromResponse(response) {
    var payload = null;
    try {
      payload = await response.json();
    } catch (error) {}
    var errorCode = payload && payload.code || 'HTTP_' + response.status;
    var error = new Error(AuthCore.mapAuthErrorMessage(errorCode, payload && payload.message));
    error.code = errorCode;
    error.status = response.status;
    error.payload = payload;
    return error;
  }

  /**
   * 功能：发起带超时控制的 JSON 请求。
   * 参数：url string，请求地址；options object，请求配置。
   * 返回：Promise<any>，接口响应 JSON。
   */
  async function requestJson(url, options) {
    var requestOptions = Object.assign({}, options || {});
    var timeoutMs = Number(requestOptions.timeoutMs || 10000);
    delete requestOptions.timeoutMs;
    var controller = typeof AbortController === 'function' ? new AbortController() : null;
    var timerId = controller ? globalScope.setTimeout(function() {
      controller.abort();
    }, timeoutMs > 0 ? timeoutMs : 10000) : 0;
    try {
      var response = await globalScope.fetch(url, Object.assign({}, requestOptions, controller ? { signal: controller.signal } : {}));
      if (!response.ok) {
        throw await buildErrorFromResponse(response);
      }
      if (response.status === 204) {
        return null;
      }
      return await response.json();
    } catch (error) {
      if (error && error.name === 'AbortError') {
        var timeoutError = new Error('请求超时，请检查网络后重试');
        timeoutError.code = 'REQUEST_TIMEOUT';
        throw timeoutError;
      }
      if (AuthCore.isOfflineLikeError(error)) {
        var offlineError = new Error('当前网络异常，请检查连接后重试');
        offlineError.code = 'NETWORK_OFFLINE';
        throw offlineError;
      }
      throw error;
    } finally {
      if (timerId) {
        globalScope.clearTimeout(timerId);
      }
    }
  }

  /**
   * 功能：生成统一的认证请求头。
   * 参数：accessToken string，访问令牌。
   * 返回：object，请求头对象。
   */
  function buildAuthHeaders(accessToken) {
    return {
      Authorization: 'Bearer ' + accessToken
    };
  }

  /**
   * 功能：保存记住密码所需的本地凭证信息。
   * 参数：identifier string，用户名或手机号；password string，明文密码。
   * 返回：Promise<void>。
   */
  async function saveRememberedCredentials(identifier, password) {
    var payload = await encryptPayload({
      identifier: identifier,
      password: password,
      updatedAt: Date.now()
    });
    safeWrite(globalScope.localStorage, STORAGE_KEYS.rememberedCredentials, payload);
  }

  /**
   * 功能：读取已保存的记住密码数据。
   * 参数：无。
   * 返回：Promise<object|null>，记住的凭证信息。
   */
  async function loadRememberedCredentials() {
    var payload = safeRead(globalScope.localStorage, STORAGE_KEYS.rememberedCredentials);
    if (!payload) {
      return null;
    }
    try {
      return await decryptPayload(payload);
    } catch (error) {
      clearRememberedCredentials();
      return null;
    }
  }

  /**
   * 功能：清空本地保存的记住密码数据。
   * 参数：无。
   * 返回：void。
   */
  function clearRememberedCredentials() {
    safeRemove(globalScope.localStorage, STORAGE_KEYS.rememberedCredentials);
  }

  /**
   * 功能：尝试自动刷新即将过期或已过期的访问令牌。
   * 参数：force boolean，是否强制刷新。
   * 返回：Promise<object|null>，刷新后的会话快照。
   */
  async function refreshSession(force) {
    if (state.refreshPromise) {
      return state.refreshPromise;
    }
    if (!state.session || !state.session.refreshToken) {
      persistSession(null, false);
      return null;
    }
    if (!force && state.session.expiresAt > Date.now() + 60000) {
      return getSessionSnapshot();
    }
    state.refreshPromise = (async function() {
      try {
        var payload = await requestJson(AuthCore.getApiBaseUrl() + '/api/auth/refresh', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            refreshToken: state.session.refreshToken
          })
        });
        var nextSession = normalizeSession(payload, state.session.persistent);
        persistSession(nextSession, false);
        return getSessionSnapshot();
      } catch (error) {
        persistSession(null, false);
        throw error;
      } finally {
        state.refreshPromise = null;
      }
    })();
    return state.refreshPromise;
  }

  /**
   * 功能：初始化登录态，优先从本地恢复并尝试自动刷新。
   * 参数：无。
   * 返回：Promise<object|null>，恢复后的会话信息。
   */
  async function initSession() {
    var storedSession = loadStoredSession();
    if (!storedSession) {
    persistSession(null, false);
      return null;
    }
    state.session = storedSession;
    if (storedSession.expiresAt > Date.now() + 60000) {
      notifyAuthChanged();
      return getSessionSnapshot();
    }
    try {
      return await refreshSession(true);
    } catch (error) {
      return null;
    }
  }

  /**
   * 功能：确保拿到可用的访问令牌，必要时自动刷新。
   * 参数：无。
   * 返回：Promise<string|null>，可用的访问令牌。
   */
  async function ensureAccessToken() {
    if (!state.session) {
      return null;
    }
    if (state.session.expiresAt <= Date.now() + 60000) {
      await refreshSession(true);
    }
    return state.session ? state.session.accessToken : null;
  }

  /**
   * 功能：执行登录请求并落地登录态、记住密码与自动登录配置。
   * 参数：payload object，登录表单数据。
   * 返回：Promise<object>，登录后的会话快照。
   */
  async function login(payload) {
    var requestPayload = {
      identifier: AuthCore.sanitizeText(payload.identifier),
      password: String(payload.password || ''),
      rememberMe: Boolean(payload.rememberMe),
      autoLogin: Boolean(payload.autoLogin),
      captchaId: payload.captchaId || null,
      captchaAnswer: payload.captchaAnswer || null
    };
    var response = await requestJson(AuthCore.getApiBaseUrl() + '/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestPayload)
    });
    var session = normalizeSession(response, requestPayload.autoLogin || requestPayload.rememberMe);
    persistSession(session, false);
    if (requestPayload.rememberMe) {
      await saveRememberedCredentials(requestPayload.identifier, requestPayload.password);
    } else {
      clearRememberedCredentials();
    }
    return getSessionSnapshot();
  }

  /**
   * 功能：执行注册请求并在成功后直接建立登录态。
   * 参数：payload object，注册表单数据。
   * 返回：Promise<object>，注册后的会话快照。
   */
  async function register(payload) {
    var formData = new FormData();
    formData.append('request', new Blob([JSON.stringify({
      username: AuthCore.sanitizeUsername(payload.username),
      phone: AuthCore.sanitizePhone(payload.phone),
      nickname: AuthCore.sanitizeText(payload.nickname),
      password: String(payload.password || ''),
      agreeTerms: Boolean(payload.agreeTerms),
      agreePrivacy: Boolean(payload.agreePrivacy)
    })], { type: 'application/json' }));
    if (payload.avatarFile) {
      formData.append('avatar', payload.avatarFile);
    }
    var response = await requestJson(AuthCore.getApiBaseUrl() + '/api/auth/register', {
      method: 'POST',
      body: formData
    });
    var session = normalizeSession(response, Boolean(payload.autoLogin));
    persistSession(session, false);
    if (payload.rememberMe) {
      await saveRememberedCredentials(payload.phone || payload.username, payload.password);
    }
    return getSessionSnapshot();
  }

  /**
   * 功能：读取当前登录用户资料并同步到本地状态。
   * 参数：无。
   * 返回：Promise<object|null>，最新用户资料。
   */
  async function fetchCurrentUser() {
    var accessToken = await ensureAccessToken();
    if (!accessToken) {
      return null;
    }
    var user = await requestJson(AuthCore.getApiBaseUrl() + '/api/auth/me', {
      method: 'GET',
      headers: buildAuthHeaders(accessToken)
    });
    if (state.session) {
      state.session.user = user;
      persistSession(state.session, true);
    }
    return user;
  }

  /**
   * 功能：更新当前登录用户的昵称和头像，并同步本地登录态。
   * 参数：payload object，可包含 nickname 和 avatarFile。
   * 返回：Promise<object|null>，更新后的用户资料。
   */
  async function updateProfile(payload) {
    var accessToken = await ensureAccessToken();
    if (!accessToken) {
      return null;
    }
    var formData = new FormData();
    var requestPayload = {};
    if (payload && typeof payload.nickname === 'string') {
      requestPayload.nickname = AuthCore.sanitizeText(payload.nickname);
    }
    if (Object.keys(requestPayload).length > 0) {
      formData.append('request', new Blob([JSON.stringify(requestPayload)], { type: 'application/json' }));
    }
    if (payload && payload.avatarFile) {
      formData.append('avatar', payload.avatarFile);
    }
    var user = await requestJson(AuthCore.getApiBaseUrl() + '/api/user/profile', {
      method: 'PUT',
      headers: buildAuthHeaders(accessToken),
      body: formData,
      timeoutMs: payload && payload.avatarFile ? 30000 : 10000
    });
    if (state.session) {
      state.session.user = user;
      persistSession(state.session, false);
    }
    return user;
  }

  /**
   * 功能：获取前台默认展示的客服二维码信息。
   * 参数：无。
   * 返回：Promise<object>，客服名称与二维码地址。
   */
  async function fetchPrimaryCustomerService() {
    return requestJson(AuthCore.getApiBaseUrl() + '/api/public/customer-service/primary', {
      method: 'GET'
    });
  }

  /**
   * 功能：读取当前登录用户的收货地址列表。
   * 参数：无。
   * 返回：Promise<Array<object>>，地址列表。
   */
  async function fetchUserAddresses() {
    var accessToken = await ensureAccessToken();
    if (!accessToken) {
      return [];
    }
    return requestJson(AuthCore.getApiBaseUrl() + '/api/user/addresses', {
      method: 'GET',
      headers: buildAuthHeaders(accessToken)
    });
  }

  /**
   * 功能：新增当前登录用户的收货地址。
   * 参数：payload object，地址表单数据。
   * 返回：Promise<object|null>，新增后的地址。
   */
  async function createUserAddress(payload) {
    var accessToken = await ensureAccessToken();
    if (!accessToken) {
      return null;
    }
    return requestJson(AuthCore.getApiBaseUrl() + '/api/user/addresses', {
      method: 'POST',
      headers: Object.assign({
        'Content-Type': 'application/json'
      }, buildAuthHeaders(accessToken)),
      body: JSON.stringify(payload || {})
    });
  }

  /**
   * 功能：更新当前登录用户的指定收货地址。
   * 参数：addressId string|number，地址编号；payload object，地址表单数据。
   * 返回：Promise<object|null>，更新后的地址。
   */
  async function updateUserAddress(addressId, payload) {
    var accessToken = await ensureAccessToken();
    if (!accessToken) {
      return null;
    }
    return requestJson(AuthCore.getApiBaseUrl() + '/api/user/addresses/' + encodeURIComponent(addressId), {
      method: 'PUT',
      headers: Object.assign({
        'Content-Type': 'application/json'
      }, buildAuthHeaders(accessToken)),
      body: JSON.stringify(payload || {})
    });
  }

  /**
   * 功能：删除当前登录用户的指定收货地址。
   * 参数：addressId string|number，地址编号。
   * 返回：Promise<void>。
   */
  async function deleteUserAddress(addressId) {
    var accessToken = await ensureAccessToken();
    if (!accessToken) {
      return null;
    }
    return requestJson(AuthCore.getApiBaseUrl() + '/api/user/addresses/' + encodeURIComponent(addressId), {
      method: 'DELETE',
      headers: buildAuthHeaders(accessToken)
    });
  }

  /**
   * 功能：退出当前账号并清理本地会话。
   * 参数：无。
   * 返回：Promise<void>。
   */
  async function logout() {
    if (state.session && state.session.refreshToken) {
      try {
        await requestJson(AuthCore.getApiBaseUrl() + '/api/auth/logout', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            refreshToken: state.session.refreshToken
          })
        });
      } catch (error) {}
    }
    persistSession(null, false);
  }

  /**
   * 功能：获取一条新的登录验证码挑战。
   * 参数：无。
   * 返回：Promise<object>，验证码题目信息。
   */
  async function fetchCaptcha() {
    return requestJson(AuthCore.getApiBaseUrl() + '/api/auth/captcha', {
      method: 'GET'
    });
  }

  /**
   * 功能：获取当前主题设置。
   * 参数：无。
   * 返回：string，主题值。
   */
  function getTheme() {
    return safeRead(globalScope.localStorage, STORAGE_KEYS.theme) || 'light';
  }

  /**
   * 功能：应用主题到页面根节点并持久化存储。
   * 参数：theme string，主题值。
   * 返回：void。
   */
  function applyTheme(theme) {
    var nextTheme = theme === 'dark' ? 'dark' : 'light';
    globalScope.document.documentElement.classList.toggle('dark', nextTheme === 'dark');
    safeWrite(globalScope.localStorage, STORAGE_KEYS.theme, nextTheme);
  }

  /**
   * 功能：切换浅色与深色模式。
   * 参数：无。
   * 返回：string，切换后的主题值。
   */
  function toggleTheme() {
    var nextTheme = getTheme() === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme);
    return nextTheme;
  }

  /**
   * 功能：等待认证服务初始化完成。
   * 参数：无。
   * 返回：Promise<object|null>，初始化结果。
   */
  function whenReady() {
    return state.readyPromise;
  }

  state.readyPromise = initSession();
  applyTheme(getTheme());

  globalScope.AuthService = {
    whenReady: whenReady,
    getSession: getSessionSnapshot,
    isLoggedIn: function() { return Boolean(state.session && state.session.accessToken); },
    ensureAccessToken: ensureAccessToken,
    login: login,
    register: register,
    refreshSession: refreshSession,
    fetchCurrentUser: fetchCurrentUser,
    updateProfile: updateProfile,
    fetchPrimaryCustomerService: fetchPrimaryCustomerService,
    fetchUserAddresses: fetchUserAddresses,
    createUserAddress: createUserAddress,
    updateUserAddress: updateUserAddress,
    deleteUserAddress: deleteUserAddress,
    logout: logout,
    fetchCaptcha: fetchCaptcha,
    loadRememberedCredentials: loadRememberedCredentials,
    clearRememberedCredentials: clearRememberedCredentials,
    getTheme: getTheme,
    applyTheme: applyTheme,
    toggleTheme: toggleTheme,
    buildAuthHeaders: buildAuthHeaders
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
