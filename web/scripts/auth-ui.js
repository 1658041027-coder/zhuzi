(function(globalScope) {
  'use strict';

  var AuthCore = globalScope.AuthCore;
  var AuthService = globalScope.AuthService;
  if (!AuthCore || !AuthService) {
    return;
  }

  var authPageState = {
    activeTab: 'login',
    captchaId: ''
  };
  var AVATAR_MAX_FILE_SIZE = 2 * 1024 * 1024;
  var AVATAR_ALLOWED_TYPES = {
    'image/jpeg': true,
    'image/jpg': true,
    'image/png': true,
    'image/webp': true
  };
  var profilePageState = {
    currentUserId: '',
    editingNickname: '',
    addresses: [],
    addressModalMode: 'list',
    editingAddressId: ''
  };

  /**
   * 功能：判断当前路由是否为指定路径。
   * 参数：path string，目标路径。
   * 返回：boolean，匹配返回 true。
   */
  function isRoute(path) {
    return globalScope.document.body.getAttribute('data-route') === path;
  }

  /**
   * 功能：判断当前页面是否为认证相关路由。
   * 参数：无。
   * 返回：boolean，登录页、注册页或兼容认证页返回 true。
   */
  function isAuthRoute() {
    return isRoute('/login') || isRoute('/register') || isRoute('/auth');
  }

  /**
   * 功能：从当前 hash 中读取认证页 tab 参数。
   * 参数：无。
   * 返回：string，login 或 register。
   */
  function getAuthTabFromHash() {
    if (isRoute('/register')) {
      return 'register';
    }
    if (isRoute('/login')) {
      return 'login';
    }
    var rawHash = String(globalScope.location.hash || '').replace(/^#/, '');
    var queryText = rawHash.indexOf('?') >= 0 ? rawHash.slice(rawHash.indexOf('?') + 1) : '';
    var params = new URLSearchParams(queryText);
    return params.get('tab') === 'register' ? 'register' : 'login';
  }

  /**
   * 功能：安全设置元素文本，避免使用 HTML 注入。
   * 参数：element HTMLElement，目标节点；value string，文本内容。
   * 返回：void。
   */
  function setText(element, value) {
    if (element) {
      element.textContent = value == null ? '' : String(value);
    }
  }

  /**
   * 功能：在当前页面展示反馈提示。
   * 参数：elementId string，容器编号；type string，提示类型；message string，提示文案。
   * 返回：void。
   */
  function showFeedback(elementId, type, message) {
    var element = globalScope.document.getElementById(elementId);
    if (!element) {
      return;
    }
    if (!message) {
      element.className = 'hidden rounded-2xl px-4 py-3 text-sm';
      element.textContent = '';
      return;
    }
    var typeClass = {
      success: 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-200 dark:border-emerald-500/20',
      warning: 'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-500/10 dark:text-amber-200 dark:border-amber-500/20',
      error: 'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-500/10 dark:text-rose-200 dark:border-rose-500/20',
      info: 'bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700'
    };
    element.className = 'rounded-2xl px-4 py-3 text-sm ' + (typeClass[type] || typeClass.info);
    element.textContent = message;
  }

  /**
   * 功能：将相对头像地址补齐为可访问的完整 URL。
   * 参数：url string，头像地址。
   * 返回：string，完整头像地址。
   */
  function resolveAssetUrl(url) {
    var value = String(url || '');
    if (!value) {
      return '';
    }
    if (/^https?:\/\//i.test(value)) {
      return value;
    }
    return AuthCore.getApiBaseUrl() + value;
  }

  /**
   * 功能：设置按钮加载态，避免用户重复提交。
   * 参数：button HTMLElement，目标按钮；loading boolean，是否加载；text string，按钮文案。
   * 返回：void。
   */
  function setButtonLoading(button, loading, text) {
    if (!button) {
      return;
    }
    button.disabled = loading;
    button.classList.toggle('opacity-70', loading);
    button.classList.toggle('cursor-not-allowed', loading);
    var label = button.querySelector('.auth-btn-text');
    setText(label || button, text);
  }

  /**
   * 功能：渲染认证页面中的自定义勾选框视觉状态。
   * 参数：inputId string，隐藏复选框编号；boxId string，显示方框编号。
   * 返回：void。
   */
  function renderCheckboxState(inputId, boxId) {
    var input = globalScope.document.getElementById(inputId);
    var box = globalScope.document.getElementById(boxId);
    if (!input || !box) {
      return;
    }
    var checked = Boolean(input.checked);
    box.className = checked
      ? 'w-5 h-5 rounded border border-zen-dark bg-zen-dark flex items-center justify-center text-white text-[12px] transition-colors'
      : 'w-5 h-5 rounded border border-gray-300 bg-white flex items-center justify-center text-white text-[12px] transition-colors';
    box.textContent = checked ? '✓' : '';
  }

  /**
   * 功能：绑定自定义勾选框按钮，解决当前原生复选框无法点击的问题。
   * 参数：inputId string，隐藏复选框编号；toggleId string，触发按钮编号；boxId string，显示方框编号。
   * 返回：void。
   */
  function bindCheckboxToggle(inputId, toggleId, boxId) {
    var input = globalScope.document.getElementById(inputId);
    var toggle = globalScope.document.getElementById(toggleId);
    if (!input || !toggle) {
      return;
    }
    renderCheckboxState(inputId, boxId);
    toggle.addEventListener('click', function() {
      input.checked = !input.checked;
      renderCheckboxState(inputId, boxId);
    });
  }

  /**
   * 功能：格式化时间显示，便于个人中心展示。
   * 参数：value string，后端时间字符串。
   * 返回：string，格式化后的时间。
   */
  function formatDateTime(value) {
    if (!value) {
      return '--';
    }
    var date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return '--';
    }
    return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0')
      + ' ' + String(date.getHours()).padStart(2, '0') + ':' + String(date.getMinutes()).padStart(2, '0');
  }

  /**
   * 功能：转义文本中的 HTML 特殊字符，避免通过 innerHTML 注入。
   * 参数：value string，待转义文本。
   * 返回：string，安全文本。
   */
  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * 功能：校验头像文件类型、大小和基础网络状态，并返回可上传文件。
   * 参数：file File，待上传文件。
   * 返回：File，校验通过的文件对象。
   */
  function validateAvatarFile(file) {
    var safeFile = file || null;
    if (!safeFile) {
      throw new Error('请选择要上传的头像图片');
    }
    if (globalScope.navigator && globalScope.navigator.onLine === false) {
      throw new Error('当前网络已断开，请连接后再上传头像');
    }
    var contentType = String(safeFile.type || '').toLowerCase();
    var fileName = String(safeFile.name || '').toLowerCase();
    var extensionAllowed = /\.(jpg|jpeg|png|webp)$/.test(fileName);
    if ((!contentType || !AVATAR_ALLOWED_TYPES[contentType]) && !extensionAllowed) {
      throw new Error('仅支持 JPG、PNG、WebP 格式头像');
    }
    if (Number(safeFile.size || 0) <= 0) {
      throw new Error('请选择有效的头像图片文件');
    }
    if (Number(safeFile.size || 0) > AVATAR_MAX_FILE_SIZE) {
      throw new Error('头像文件不能超过 2MB');
    }
    return safeFile;
  }

  /**
   * 功能：在收货地址弹窗内展示反馈提示。
   * 参数：type string，提示类型；message string，提示文案。
   * 返回：void。
   */
  function showAddressModalFeedback(type, message) {
    var element = globalScope.document.getElementById('profile-address-modal-feedback');
    if (!element) {
      return;
    }
    if (!message) {
      element.className = 'hidden mx-5 mt-4 rounded-2xl px-4 py-3 text-sm';
      element.textContent = '';
      return;
    }
    var typeClass = {
      success: 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-200 dark:border-emerald-500/20',
      warning: 'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-500/10 dark:text-amber-200 dark:border-amber-500/20',
      error: 'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-500/10 dark:text-rose-200 dark:border-rose-500/20',
      info: 'bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700'
    };
    element.className = 'mx-5 mt-4 rounded-2xl px-4 py-3 text-sm ' + (typeClass[type] || typeClass.info);
    element.textContent = message;
  }

  /**
   * 功能：显示客服二维码弹窗内的反馈提示。
   * 参数：type string，提示类型；message string，提示文案。
   * 返回：void。
   */
  function showCustomerServiceFeedback(type, message) {
    var element = globalScope.document.getElementById('profile-customer-service-feedback');
    if (!element) {
      return;
    }
    if (!message) {
      element.className = 'hidden mx-6 mb-4 rounded-2xl px-4 py-3 text-sm';
      element.textContent = '';
      return;
    }
    var typeClass = type === 'error'
      ? 'bg-rose-50 text-rose-700 border border-rose-200'
      : 'bg-slate-100 text-slate-700 border border-slate-200';
    element.className = 'mx-6 mb-4 rounded-2xl px-4 py-3 text-sm ' + typeClass;
    element.textContent = message;
  }

  /**
   * 功能：关闭客服二维码弹窗并清空瞬时提示。
   * 参数：无。
   * 返回：void。
   */
  function closeCustomerServiceModal() {
    var modal = globalScope.document.getElementById('profile-customer-service-modal');
    if (!modal) {
      return;
    }
    modal.classList.add('hidden');
    showCustomerServiceFeedback('', '');
  }

  /**
   * 功能：打开客服二维码弹窗并渲染客服名称与二维码图片。
   * 参数：无。
   * 返回：Promise<void>。
   */
  async function openCustomerServiceModal() {
    var modal = globalScope.document.getElementById('profile-customer-service-modal');
    var nameElement = globalScope.document.getElementById('profile-customer-service-name');
    var avatarElement = globalScope.document.getElementById('profile-customer-service-avatar');
    var qrImage = globalScope.document.getElementById('profile-customer-service-qr');
    var emptyElement = globalScope.document.getElementById('profile-customer-service-empty');
    if (!modal || !nameElement || !avatarElement || !qrImage || !emptyElement) {
      return;
    }
    modal.classList.remove('hidden');
    showCustomerServiceFeedback('', '');
    setText(nameElement, '客服加载中');
    setText(avatarElement, '客');
    qrImage.classList.add('hidden');
    qrImage.removeAttribute('src');
    emptyElement.classList.remove('hidden');
    setText(emptyElement, '二维码加载中...');
    try {
      var customerService = await AuthService.fetchPrimaryCustomerService();
      var name = customerService && customerService.name ? customerService.name : '专属客服';
      var qrUrl = resolveAssetUrl(customerService && customerService.qrCodeUrl);
      setText(nameElement, name);
      setText(avatarElement, String(name).slice(0, 1));
      if (!qrUrl) {
        throw new Error('暂无客服二维码，请稍后再试');
      }
      qrImage.src = qrUrl;
      qrImage.classList.remove('hidden');
      emptyElement.classList.add('hidden');
    } catch (error) {
      qrImage.classList.add('hidden');
      emptyElement.classList.remove('hidden');
      setText(emptyElement, '暂时无法加载二维码');
      showCustomerServiceFeedback('error', error.message || '获取客服二维码失败，请稍后重试');
    }
  }

  /**
   * 功能：读取当前个人中心用户编号，供收货地址接口请求使用。
   * 参数：无。
   * 返回：string，当前用户编号。
   */
  function getCurrentProfileUserId() {
    if (profilePageState.currentUserId) {
      return profilePageState.currentUserId;
    }
    var session = typeof AuthService.getSession === 'function' ? AuthService.getSession() : null;
    if (session && session.user && session.user.id != null) {
      return String(session.user.id);
    }
    return '';
  }

  /**
   * 功能：将后端地址响应归一化为前端弹窗所需结构。
   * 参数：address object，后端返回的地址对象。
   * 返回：object，前端使用的地址对象。
   */
  function normalizeAddressRecord(address) {
    return {
      id: address && address.id != null ? String(address.id) : '',
      name: address && address.recipientName || '',
      phone: address && address.phone || '',
      province: address && address.province || '',
      city: address && address.city || '',
      district: address && address.district || '',
      detail: address && address.detailAddress || '',
      isDefault: Boolean(address && address.isDefault),
      createdAt: address && address.createdAt || '',
      updatedAt: address && address.updatedAt || ''
    };
  }

  /**
   * 功能：从后端拉取当前登录用户的收货地址列表并写入页面状态。
   * 参数：无。
   * 返回：Promise<Array<object>>，地址数组。
   */
  async function loadProfileAddresses() {
    if (!getCurrentProfileUserId()) {
      profilePageState.addresses = [];
      return [];
    }
    var addresses = await AuthService.fetchUserAddresses();
    profilePageState.addresses = Array.isArray(addresses) ? addresses.map(normalizeAddressRecord) : [];
    return getProfileAddresses();
  }

  /**
   * 功能：读取当前页面状态中的收货地址列表，并按默认/更新时间排序。
   * 参数：无。
   * 返回：Array<object>，地址数组。
   */
  function getProfileAddresses() {
    var addresses = Array.isArray(profilePageState.addresses) ? profilePageState.addresses.slice() : [];
    addresses.sort(function(a, b) {
      if (Boolean(a && a.isDefault) !== Boolean(b && b.isDefault)) {
        return a && a.isDefault ? -1 : 1;
      }
      return String(b && b.updatedAt || '').localeCompare(String(a && a.updatedAt || ''));
    });
    return addresses;
  }

  /**
   * 功能：将表单地址对象转换为后端保存接口需要的请求体。
   * 参数：payload object，前端表单地址对象。
   * 返回：object，后端请求体。
   */
  function toAddressRequestPayload(payload) {
    return {
      recipientName: payload.name,
      phone: payload.phone,
      province: payload.province,
      city: payload.city,
      district: payload.district,
      detailAddress: payload.detail,
      isDefault: Boolean(payload.isDefault)
    };
  }

  /**
   * 功能：拼接地址记录的完整展示文本。
   * 参数：address object，地址对象。
   * 返回：string，完整地址文本。
   */
  function formatAddressLine(address) {
    if (!address) {
      return '';
    }
    return [address.province, address.city, address.district, address.detail]
      .filter(function(item) { return Boolean(item); })
      .join('');
  }

  /**
   * 功能：按地址编号读取当前编辑中的地址详情。
   * 参数：addressId string，地址编号。
   * 返回：object|null，匹配到的地址对象。
   */
  function getAddressById(addressId) {
    var addresses = getProfileAddresses();
    for (var i = 0; i < addresses.length; i += 1) {
      if (addresses[i] && addresses[i].id === addressId) {
        return addresses[i];
      }
    }
    return null;
  }

  /**
   * 功能：重置地址表单内容，便于新建地址。
   * 参数：无。
   * 返回：void。
   */
  function resetAddressForm() {
    var form = globalScope.document.getElementById('profile-address-form');
    if (form) {
      form.reset();
    }
  }

  /**
   * 功能：将地址详情回填到表单中，支持编辑场景。
   * 参数：address object，地址对象。
   * 返回：void。
   */
  function fillAddressForm(address) {
    resetAddressForm();
    if (!address) {
      return;
    }
    var fieldMap = {
      'profile-address-name': address.name,
      'profile-address-phone': address.phone,
      'profile-address-province': address.province,
      'profile-address-city': address.city,
      'profile-address-district': address.district,
      'profile-address-detail': address.detail
    };
    Object.keys(fieldMap).forEach(function(elementId) {
      var element = globalScope.document.getElementById(elementId);
      if (element) {
        element.value = fieldMap[elementId] || '';
      }
    });
    var defaultCheckbox = globalScope.document.getElementById('profile-address-default');
    if (defaultCheckbox) {
      defaultCheckbox.checked = Boolean(address.isDefault);
    }
  }

  /**
   * 功能：读取并校验地址表单数据。
   * 参数：无。
   * 返回：object，合法的地址对象。
   */
  function collectAddressFormPayload() {
    var name = AuthCore.sanitizeText(globalScope.document.getElementById('profile-address-name').value);
    var phone = AuthCore.sanitizePhone(globalScope.document.getElementById('profile-address-phone').value);
    var province = AuthCore.sanitizeText(globalScope.document.getElementById('profile-address-province').value);
    var city = AuthCore.sanitizeText(globalScope.document.getElementById('profile-address-city').value);
    var district = AuthCore.sanitizeText(globalScope.document.getElementById('profile-address-district').value);
    var detail = AuthCore.sanitizeText(globalScope.document.getElementById('profile-address-detail').value);
    var defaultCheckbox = globalScope.document.getElementById('profile-address-default');
    if (!name) {
      throw new Error('请输入收货人姓名');
    }
    if (!AuthCore.isValidPhone(phone)) {
      throw new Error('请输入正确的手机号');
    }
    if (!province) {
      throw new Error('请输入省份');
    }
    if (!city) {
      throw new Error('请输入城市');
    }
    if (!district) {
      throw new Error('请输入区/县');
    }
    if (!detail) {
      throw new Error('请输入详细地址');
    }
    return {
      name: name,
      phone: phone,
      province: province,
      city: city,
      district: district,
      detail: detail,
      isDefault: Boolean(defaultCheckbox && defaultCheckbox.checked)
    };
  }

  /**
   * 功能：渲染收货地址列表及空状态。
   * 参数：无。
   * 返回：void。
   */
  function renderAddressList() {
    var emptyState = globalScope.document.getElementById('profile-address-empty-state');
    var cards = globalScope.document.getElementById('profile-address-cards');
    if (!emptyState || !cards) {
      return;
    }
    var addresses = getProfileAddresses();
    emptyState.classList.toggle('hidden', addresses.length > 0);
    if (!addresses.length) {
      cards.innerHTML = '';
      return;
    }
    cards.innerHTML = addresses.map(function(address) {
      var isDefault = Boolean(address.isDefault);
      return ''
        + '<div class="rounded-[24px] border-2 ' + (isDefault ? 'border-[#88947d]' : 'border-[#d7d3ca] dark:border-slate-700') + ' bg-white/80 dark:bg-slate-900/85 px-5 py-4 shadow-sm cursor-pointer transition-colors" data-address-card="true" data-address-id="' + escapeHtml(address.id) + '">'
        + '  <div class="flex items-start justify-between gap-3">'
        + '    <div class="min-w-0">'
        + '      <div class="flex items-center gap-2 flex-wrap">'
        + '        <span class="text-xl font-semibold text-[#2f2f2f] dark:text-white">' + escapeHtml(address.name) + '</span>'
        + '        <span class="text-sm text-[#8a8f88] dark:text-slate-400">' + escapeHtml(address.phone) + '</span>'
        + (isDefault ? '<span class="h-7 px-3 rounded-full bg-[#88947d] text-white text-xs font-semibold inline-flex items-center">默认</span>' : '')
        + '      </div>'
        + '      <p class="mt-3 text-sm leading-6 text-[#7a7e76] dark:text-slate-400 break-words">' + escapeHtml(formatAddressLine(address)) + '</p>'
        + (!isDefault ? '<p class="mt-2 text-xs text-[#8a8f88] dark:text-slate-500">点击此卡片设为默认地址</p>' : '')
        + '    </div>'
        + '  </div>'
        + '  <div class="mt-4 flex items-center gap-3">'
        + '    <button class="h-10 px-5 rounded-full border border-[#3b82f6] text-[#2563eb] text-sm font-semibold" type="button" data-address-action="edit" data-address-id="' + escapeHtml(address.id) + '">编辑</button>'
        + '    <button class="h-10 px-5 rounded-full border border-[#dc8f78] text-[#c66c53] text-sm font-semibold" type="button" data-address-action="delete" data-address-id="' + escapeHtml(address.id) + '">删除</button>'
        + '  </div>'
        + '</div>';
    }).join('');
  }

  /**
   * 功能：根据当前模式渲染地址弹窗的标题和内容面板。
   * 参数：无。
   * 返回：void。
   */
  function renderAddressModal() {
    var title = globalScope.document.getElementById('profile-address-modal-title');
    var listPanel = globalScope.document.getElementById('profile-address-list-panel');
    var formPanel = globalScope.document.getElementById('profile-address-form-panel');
    var saveButton = globalScope.document.getElementById('profile-address-save');
    if (!title || !listPanel || !formPanel) {
      return;
    }
    var isFormMode = profilePageState.addressModalMode === 'form';
    setText(title, isFormMode ? (profilePageState.editingAddressId ? '编辑地址' : '添加地址') : '收货地址');
    listPanel.classList.toggle('hidden', isFormMode);
    formPanel.classList.toggle('hidden', !isFormMode);
    if (saveButton) {
      setText(saveButton, profilePageState.editingAddressId ? '更新地址' : '保存地址');
    }
    if (!isFormMode) {
      renderAddressList();
    }
  }

  /**
   * 功能：打开收货地址列表弹窗。
   * 参数：无。
   * 返回：void。
   */
  async function openAddressListModal() {
    var modal = globalScope.document.getElementById('profile-address-modal');
    if (!modal) {
      return;
    }
    profilePageState.addressModalMode = 'list';
    profilePageState.editingAddressId = '';
    showAddressModalFeedback('', '');
    await loadProfileAddresses();
    renderAddressModal();
    modal.classList.remove('hidden');
  }

  /**
   * 功能：打开地址表单弹窗，支持新增和编辑。
   * 参数：addressId string，可选地址编号。
   * 返回：void。
   */
  function openAddressFormModal(addressId) {
    var modal = globalScope.document.getElementById('profile-address-modal');
    if (!modal) {
      return;
    }
    profilePageState.addressModalMode = 'form';
    profilePageState.editingAddressId = addressId || '';
    showAddressModalFeedback('', '');
    fillAddressForm(addressId ? getAddressById(addressId) : null);
    renderAddressModal();
    modal.classList.remove('hidden');
  }

  /**
   * 功能：关闭收货地址弹窗并清理瞬时状态。
   * 参数：无。
   * 返回：void。
   */
  function closeAddressModal() {
    var modal = globalScope.document.getElementById('profile-address-modal');
    if (!modal) {
      return;
    }
    modal.classList.add('hidden');
    profilePageState.addressModalMode = 'list';
    profilePageState.editingAddressId = '';
    showAddressModalFeedback('', '');
  }

  /**
   * 功能：删除指定地址并刷新列表显示。
   * 参数：addressId string，地址编号。
   * 返回：void。
   */
  async function deleteProfileAddress(addressId) {
    try {
      await AuthService.deleteUserAddress(addressId);
      await openAddressListModal();
      showAddressModalFeedback('success', '地址已删除');
    } catch (error) {
      showAddressModalFeedback('error', error.message || '删除地址失败');
    }
  }

  /**
   * 功能：将指定地址设置为默认地址，并刷新列表显示。
   * 参数：addressId string，地址编号。
   * 返回：Promise<void>。
   */
  async function setDefaultProfileAddress(addressId) {
    var address = getAddressById(addressId);
    if (!address) {
      throw new Error('收货地址不存在');
    }
    if (address.isDefault) {
      showAddressModalFeedback('info', '当前已经是默认地址');
      return;
    }
    await AuthService.updateUserAddress(addressId, {
      recipientName: address.name,
      phone: address.phone,
      province: address.province,
      city: address.city,
      district: address.district,
      detailAddress: address.detail,
      isDefault: true
    });
    await openAddressListModal();
    showAddressModalFeedback('success', '已设为默认地址');
  }

  /**
   * 功能：处理地址表单保存，统一承接点击保存和表单提交。
   * 参数：无。
   * 返回：void。
   */
  async function handleAddressFormSubmit() {
    var payload = collectAddressFormPayload();
    var isEditing = Boolean(profilePageState.editingAddressId);
    if (!getCurrentProfileUserId()) {
      throw new Error('登录状态已失效，请重新进入个人中心后再试');
    }
    if (isEditing) {
      await AuthService.updateUserAddress(profilePageState.editingAddressId, toAddressRequestPayload(payload));
    } else {
      await AuthService.createUserAddress(toAddressRequestPayload(payload));
    }
    await openAddressListModal();
    showAddressModalFeedback('success', isEditing ? '地址已更新' : '地址已保存');
  }

  /**
   * 功能：绑定个人中心收货地址弹窗的交互事件。
   * 参数：无。
   * 返回：void。
   */
  function bindProfileAddressEvents() {
    var trigger = globalScope.document.getElementById('profile-address-trigger');
    var modal = globalScope.document.getElementById('profile-address-modal');
    var closeButton = globalScope.document.getElementById('profile-address-close');
    var addButton = globalScope.document.getElementById('profile-address-add');
    var cancelButton = globalScope.document.getElementById('profile-address-cancel');
    var saveButton = globalScope.document.getElementById('profile-address-save');
    var defaultLabel = globalScope.document.getElementById('profile-address-default-label');
    var defaultCheckbox = globalScope.document.getElementById('profile-address-default');
    var form = globalScope.document.getElementById('profile-address-form');
    var cards = globalScope.document.getElementById('profile-address-cards');
    if (!trigger || !modal || !closeButton || !addButton || !cancelButton || !saveButton || !defaultLabel || !defaultCheckbox || !form || !cards) {
      return;
    }
    if (trigger.dataset.boundAddressEvents === 'true') {
      return;
    }
    trigger.dataset.boundAddressEvents = 'true';
    trigger.addEventListener('click', function() {
      openAddressListModal().catch(function(error) {
        showAddressModalFeedback('error', error.message || '读取地址失败，请稍后重试');
      });
    });
    closeButton.addEventListener('click', function() {
      closeAddressModal();
    });
    addButton.addEventListener('click', function() {
      openAddressFormModal('');
    });
    cancelButton.addEventListener('click', function() {
      openAddressListModal();
    });
    defaultLabel.addEventListener('click', function(event) {
      if (event.target === defaultCheckbox) {
        return;
      }
      event.preventDefault();
      defaultCheckbox.checked = !defaultCheckbox.checked;
    });
    saveButton.addEventListener('click', async function() {
      try {
        await handleAddressFormSubmit();
      } catch (error) {
        showAddressModalFeedback('error', error.message || '保存地址失败，请稍后重试');
      }
    });
    modal.addEventListener('click', function(event) {
      if (event.target === modal) {
        closeAddressModal();
      }
    });
    cards.addEventListener('click', function(event) {
      var actionButton = event.target.closest('[data-address-action]');
      if (!actionButton) {
        var card = event.target.closest('[data-address-card]');
        if (!card) {
          return;
        }
        var cardAddressId = card.getAttribute('data-address-id') || '';
        setDefaultProfileAddress(cardAddressId).catch(function(error) {
          showAddressModalFeedback('error', error.message || '设置默认地址失败');
        });
        return;
      }
      var action = actionButton.getAttribute('data-address-action');
      var addressId = actionButton.getAttribute('data-address-id') || '';
      if (action === 'edit') {
        openAddressFormModal(addressId);
        return;
      }
      if (action === 'delete') {
        deleteProfileAddress(addressId).catch(function(error) {
          showAddressModalFeedback('error', error.message || '删除地址失败');
        });
      }
    });
    form.addEventListener('submit', async function(event) {
      event.preventDefault();
      try {
        await handleAddressFormSubmit();
      } catch (error) {
        showAddressModalFeedback('error', error.message || '保存地址失败，请稍后重试');
      }
    });
  }

  /**
   * 功能：绑定个人中心客服二维码弹窗事件。
   * 参数：无。
   * 返回：void。
   */
  function bindCustomerServiceEvents() {
    var trigger = globalScope.document.getElementById('profile-contact-trigger');
    var modal = globalScope.document.getElementById('profile-customer-service-modal');
    var closeButton = globalScope.document.getElementById('profile-customer-service-close');
    if (!trigger || !modal || !closeButton) {
      return;
    }
    trigger.addEventListener('click', function() {
      openCustomerServiceModal().catch(function(error) {
        showCustomerServiceFeedback('error', error.message || '获取客服二维码失败，请稍后重试');
      });
    });
    closeButton.addEventListener('click', closeCustomerServiceModal);
    modal.addEventListener('click', function(event) {
      if (event.target === modal) {
        closeCustomerServiceModal();
      }
    });
  }

  /**
   * 功能：切换登录页与注册页选项卡状态。
   * 参数：tab string，目标选项卡。
   * 返回：void。
   */
  function switchAuthTab(tab) {
    authPageState.activeTab = tab === 'register' ? 'register' : 'login';
    var loginTab = globalScope.document.getElementById('tab-login');
    var registerTab = globalScope.document.getElementById('tab-register');
    var loginPanel = globalScope.document.getElementById('panel-login');
    var registerPanel = globalScope.document.getElementById('panel-register');
    if (!loginTab || !registerTab || !loginPanel || !registerPanel) {
      return;
    }
    var isLogin = authPageState.activeTab === 'login';
    loginPanel.classList.toggle('hidden', !isLogin);
    registerPanel.classList.toggle('hidden', isLogin);
    loginTab.className = isLogin
      ? 'h-11 rounded-2xl bg-white dark:bg-slate-900 text-zen-dark dark:text-white font-semibold shadow-sm'
      : 'h-11 rounded-2xl text-zen-text-muted dark:text-slate-300 font-semibold';
    registerTab.className = !isLogin
      ? 'h-11 rounded-2xl bg-white dark:bg-slate-900 text-zen-dark dark:text-white font-semibold shadow-sm'
      : 'h-11 rounded-2xl text-zen-text-muted dark:text-slate-300 font-semibold';
    showFeedback('auth-feedback', '', '');
  }

  /**
   * 功能：根据当前联网状态切换离线提示条。
   * 参数：无。
   * 返回：void。
   */
  function renderOfflineBanner() {
    var banner = globalScope.document.getElementById('auth-offline-banner');
    if (!banner) {
      return;
    }
    banner.classList.toggle('hidden', globalScope.navigator.onLine !== false);
  }

  /**
   * 功能：渲染注册密码强度条和提示文案。
   * 参数：无。
   * 返回：void。
   */
  function renderPasswordStrength() {
    var input = globalScope.document.getElementById('register-password');
    var label = globalScope.document.getElementById('register-strength-label');
    var message = globalScope.document.getElementById('register-strength-message');
    if (!input || !label || !message) {
      return;
    }
    var result = AuthCore.evaluatePasswordStrength(input.value);
    setText(label, result.level);
    setText(message, result.message);
    var activeColor = result.valid ? 'bg-emerald-500' : result.score >= 3 ? 'bg-amber-500' : 'bg-rose-400';
    Array.prototype.forEach.call(globalScope.document.querySelectorAll('[data-strength-bar]'), function(item, index) {
      item.className = 'h-2 rounded-full ' + (index < result.score ? activeColor : 'bg-gray-200 dark:bg-slate-700');
    });
  }

  /**
   * 功能：填充“记住密码”恢复的登录数据。
   * 参数：无。
   * 返回：Promise<void>。
   */
  async function fillRememberedCredentials() {
    var remembered = await AuthService.loadRememberedCredentials();
    if (!remembered) {
      return;
    }
    var identifierInput = globalScope.document.getElementById('login-identifier');
    var passwordInput = globalScope.document.getElementById('login-password');
    var rememberCheckbox = globalScope.document.getElementById('login-remember');
    if (identifierInput) {
      identifierInput.value = remembered.identifier || '';
    }
    if (passwordInput) {
      passwordInput.value = remembered.password || '';
    }
    if (rememberCheckbox) {
      rememberCheckbox.checked = true;
      renderCheckboxState('login-remember', 'login-remember-box');
    }
  }

  /**
   * 功能：获取并展示最新验证码题目。
   * 参数：无。
   * 返回：Promise<void>。
   */
  async function refreshCaptchaChallenge() {
    var captchaWrap = globalScope.document.getElementById('login-captcha-wrap');
    var captchaQuestion = globalScope.document.getElementById('login-captcha-question');
    var captchaAnswer = globalScope.document.getElementById('login-captcha-answer');
    if (!captchaWrap || !captchaQuestion) {
      return;
    }
    var captcha = await AuthService.fetchCaptcha();
    authPageState.captchaId = captcha.captchaId || '';
    captchaWrap.classList.remove('hidden');
    setText(captchaQuestion, captcha.challenge || '');
    if (captchaAnswer) {
      captchaAnswer.value = '';
    }
  }

  /**
   * 功能：校验登录表单输入内容。
   * 参数：无。
   * 返回：object，校验通过后的登录数据。
   */
  function validateLoginPayload() {
    var identifier = AuthCore.sanitizeText(globalScope.document.getElementById('login-identifier').value);
    var password = String(globalScope.document.getElementById('login-password').value || '');
    var rememberMe = Boolean(globalScope.document.getElementById('login-remember').checked);
    var autoLogin = Boolean(globalScope.document.getElementById('login-auto').checked);
    var captchaAnswerInput = globalScope.document.getElementById('login-captcha-answer');
    if (!identifier) {
      throw new Error('请输入用户名或手机号');
    }
    if (!password) {
      throw new Error('请输入密码');
    }
    return {
      identifier: identifier,
      password: password,
      rememberMe: rememberMe,
      autoLogin: autoLogin,
      captchaId: authPageState.captchaId || '',
      captchaAnswer: captchaAnswerInput ? AuthCore.sanitizeText(captchaAnswerInput.value) : ''
    };
  }

  /**
   * 功能：校验注册表单输入内容。
   * 参数：无。
   * 返回：object，校验通过后的注册数据。
   */
  function validateRegisterPayload() {
    var username = AuthCore.sanitizeUsername(globalScope.document.getElementById('register-username').value);
    var phone = AuthCore.sanitizePhone(globalScope.document.getElementById('register-phone').value);
    var nickname = AuthCore.sanitizeText(globalScope.document.getElementById('register-nickname').value);
    var password = String(globalScope.document.getElementById('register-password').value || '');
    var rememberMe = Boolean(globalScope.document.getElementById('register-remember').checked);
    var autoLogin = Boolean(globalScope.document.getElementById('register-auto').checked);
    var agreeTermsCheckbox = globalScope.document.getElementById('register-agree-terms');
    var agreePrivacyCheckbox = globalScope.document.getElementById('register-agree-privacy');
    var agreeTerms = agreeTermsCheckbox ? Boolean(agreeTermsCheckbox.checked) : true;
    var agreePrivacy = agreePrivacyCheckbox ? Boolean(agreePrivacyCheckbox.checked) : true;
    var strength = AuthCore.evaluatePasswordStrength(password);
    if (!username || username.length < 3) {
      throw new Error('请输入 3-20 位用户名');
    }
    if (!AuthCore.isValidPhone(phone)) {
      throw new Error('请输入正确的手机号');
    }
    if (!nickname) {
      throw new Error('请输入昵称');
    }
    if (!strength.valid) {
      throw new Error(strength.message);
    }
    if ((agreeTermsCheckbox && !agreeTerms) || (agreePrivacyCheckbox && !agreePrivacy)) {
      throw new Error('请先勾选用户协议和隐私政策');
    }
    return {
      username: username,
      phone: phone,
      nickname: nickname,
      password: password,
      rememberMe: rememberMe,
      autoLogin: autoLogin,
      agreeTerms: agreeTerms,
      agreePrivacy: agreePrivacy
    };
  }

  /**
   * 功能：处理登录提交流程，含验证码触发和错误反馈。
   * 参数：无。
   * 返回：Promise<void>。
   */
  async function handleLoginSubmit() {
    var button = globalScope.document.getElementById('login-submit');
    try {
      setButtonLoading(button, true, '登录中...');
      showFeedback('auth-feedback', '', '');
      var payload = validateLoginPayload();
      await AuthService.login(payload);
      showFeedback('auth-feedback', 'success', '登录成功，正在进入个人中心');
      globalScope.setTimeout(function() {
        globalScope.location.hash = '/profile';
      }, 280);
    } catch (error) {
      if (error.code === 'AUTH_CAPTCHA_REQUIRED' || error.code === 'AUTH_CAPTCHA_INVALID' || error.code === 'AUTH_CAPTCHA_EXPIRED') {
        await refreshCaptchaChallenge();
      }
      showFeedback('auth-feedback', 'error', error.message || '登录失败，请稍后重试');
    } finally {
      setButtonLoading(button, false, '立即登录');
    }
  }

  /**
   * 功能：处理注册提交流程，成功后自动进入个人中心。
   * 参数：无。
   * 返回：Promise<void>。
   */
  async function handleRegisterSubmit() {
    var button = globalScope.document.getElementById('register-submit');
    try {
      setButtonLoading(button, true, '注册中...');
      showFeedback('auth-feedback', '', '');
      var payload = validateRegisterPayload();
      await AuthService.register(payload);
      showFeedback('auth-feedback', 'success', '注册成功，已自动登录');
      globalScope.setTimeout(function() {
        globalScope.location.hash = '/profile';
      }, 280);
    } catch (error) {
      showFeedback('auth-feedback', 'error', error.message || '注册失败，请稍后重试');
    } finally {
      setButtonLoading(button, false, '注册并登录');
    }
  }

  /**
   * 功能：渲染个人中心的游客态与登录态。
   * 参数：无。
   * 返回：Promise<void>。
   */
  async function renderProfilePage() {
    var guestPanel = globalScope.document.getElementById('profile-guest-panel');
    var userPanel = globalScope.document.getElementById('profile-user-panel');
    if (!guestPanel || !userPanel) {
      return;
    }
    if (!AuthService.isLoggedIn()) {
      profilePageState.currentUserId = '';
      profilePageState.addresses = [];
      closeAddressModal();
      guestPanel.classList.remove('hidden');
      userPanel.classList.add('hidden');
      return;
    }
    try {
      var user = await AuthService.fetchCurrentUser();
      showFeedback('profile-feedback', '', '');
      guestPanel.classList.add('hidden');
      userPanel.classList.remove('hidden');
      profilePageState.currentUserId = user && user.id != null ? String(user.id) : '';
      var fallbackName = (user.nickname || user.username || 'Z').slice(0, 1).toUpperCase();
      var avatarImage = globalScope.document.getElementById('profile-avatar-image');
      var avatarFallback = globalScope.document.getElementById('profile-avatar-fallback');
      var nicknameHeading = globalScope.document.getElementById('profile-nickname');
      var editActions = globalScope.document.getElementById('profile-edit-actions');
      setText(globalScope.document.getElementById('profile-avatar-fallback'), fallbackName);
      setText(nicknameHeading, user.nickname || user.username || '未命名用户');
      setText(globalScope.document.getElementById('profile-identifier'), '用户id ：' + (user.id == null ? '--' : user.id));
      setText(globalScope.document.getElementById('profile-username'), '用户名：' + (user.username || '--'));
      profilePageState.editingNickname = user.nickname || user.username || '';
      if (nicknameHeading) {
        nicknameHeading.contentEditable = 'false';
      }
      if (editActions) {
        editActions.classList.add('hidden');
        editActions.classList.remove('flex');
      }
      if (avatarImage && avatarFallback) {
        var avatarUrl = resolveAssetUrl(user.avatarUrl);
        if (avatarUrl) {
          avatarImage.src = avatarUrl;
          avatarImage.classList.remove('hidden');
          avatarFallback.classList.add('hidden');
        } else {
          avatarImage.removeAttribute('src');
          avatarImage.classList.add('hidden');
          avatarFallback.classList.remove('hidden');
        }
      }
    } catch (error) {
      profilePageState.currentUserId = '';
      profilePageState.addresses = [];
      closeAddressModal();
      showFeedback('profile-feedback', 'error', error.message || '读取用户资料失败，请重新登录');
      await AuthService.logout();
      guestPanel.classList.remove('hidden');
      userPanel.classList.add('hidden');
    }
  }

  /**
   * 功能：绑定个人中心「关于我们」模态框的显示与隐藏。
   * 参数：无。
   * 返回：void。
   */
  function bindAboutUsEvents() {
    var trigger = globalScope.document.getElementById('profile-about-trigger');
    var modal = globalScope.document.getElementById('profile-about-modal');
    var closeBtn = globalScope.document.getElementById('profile-about-close');
    var confirmBtn = globalScope.document.getElementById('profile-about-confirm');

    if (!trigger || !modal) {
      return;
    }

    function openModal() {
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }

    function closeModal() {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }

    trigger.addEventListener('click', openModal);

    if (closeBtn) {
      closeBtn.addEventListener('click', closeModal);
    }

    if (confirmBtn) {
      confirmBtn.addEventListener('click', closeModal);
    }

    // 点击遮罩层关闭
    modal.addEventListener('click', function(e) {
      if (e.target === modal) {
        closeModal();
      }
    });
  }

  /**
   * 功能：绑定认证页面事件和默认数据。
   * 参数：无。
   * 返回：Promise<void>。
   */
  async function bindAuthPage() {
    if (!isAuthRoute()) {
      return;
    }
    if (AuthService.isLoggedIn()) {
      globalScope.location.hash = '/profile';
      return;
    }
    authPageState.activeTab = getAuthTabFromHash();
    renderOfflineBanner();
    switchAuthTab(authPageState.activeTab);
    renderPasswordStrength();
    await fillRememberedCredentials();
    bindCheckboxToggle('login-remember', 'login-remember-toggle', 'login-remember-box');
    bindCheckboxToggle('login-auto', 'login-auto-toggle', 'login-auto-box');
    bindCheckboxToggle('register-remember', 'register-remember-toggle', 'register-remember-box');
    bindCheckboxToggle('register-auto', 'register-auto-toggle', 'register-auto-box');
    renderCheckboxState('login-remember', 'login-remember-box');
    renderCheckboxState('login-auto', 'login-auto-box');
    renderCheckboxState('register-remember', 'register-remember-box');
    renderCheckboxState('register-auto', 'register-auto-box');
    var loginTab = globalScope.document.getElementById('tab-login');
    var registerTab = globalScope.document.getElementById('tab-register');
    var loginButton = globalScope.document.getElementById('login-submit');
    var registerButton = globalScope.document.getElementById('register-submit');
    var refreshCaptchaButton = globalScope.document.getElementById('login-refresh-captcha');
    var passwordInput = globalScope.document.getElementById('register-password');

    if (loginTab) {
      loginTab.addEventListener('click', function() {
        authPageState.activeTab = 'login';
        globalScope.location.hash = '/login';
      });
    }
    if (registerTab) {
      registerTab.addEventListener('click', function() {
        authPageState.activeTab = 'register';
        globalScope.location.hash = '/register';
      });
    }
    if (passwordInput) {
      passwordInput.addEventListener('input', renderPasswordStrength);
    }
    if (loginButton) {
      loginButton.addEventListener('click', handleLoginSubmit);
    }
    if (registerButton) {
      registerButton.addEventListener('click', handleRegisterSubmit);
    }
    if (refreshCaptchaButton) {
      refreshCaptchaButton.addEventListener('click', function() {
        refreshCaptchaChallenge().catch(function(error) {
          showFeedback('auth-feedback', 'error', error.message || '验证码获取失败');
        });
      });
    }
  }

  /**
   * 功能：绑定个人中心页的交互事件。
   * 参数：无。
   * 返回：Promise<void>。
   */
  async function bindProfilePage() {
    if (!isRoute('/profile')) {
      return;
    }
    await renderProfilePage();
    bindProfileAddressEvents();
    bindCustomerServiceEvents();
    bindAboutUsEvents();
    var goLoginButton = globalScope.document.getElementById('profile-go-login');
    var goRegisterButton = globalScope.document.getElementById('profile-go-register');
    var logoutButton = globalScope.document.getElementById('profile-logout');
    var nicknameHeading = globalScope.document.getElementById('profile-nickname');
    var saveNameButton = globalScope.document.getElementById('profile-save-name');
    var cancelNameButton = globalScope.document.getElementById('profile-cancel-name');
    var editActions = globalScope.document.getElementById('profile-edit-actions');
    var avatarShell = globalScope.document.getElementById('profile-avatar-shell');
    var avatarFallback = globalScope.document.getElementById('profile-avatar-fallback');
    var avatarInput = globalScope.document.getElementById('profile-avatar-input');

    if (goLoginButton) {
      goLoginButton.addEventListener('click', function() {
        authPageState.activeTab = 'login';
        globalScope.location.hash = '/login';
      });
    }
    if (goRegisterButton) {
      goRegisterButton.addEventListener('click', function() {
        authPageState.activeTab = 'register';
        globalScope.location.hash = '/register';
      });
    }
    if (logoutButton) {
      logoutButton.addEventListener('click', async function() {
        await AuthService.logout();
        showFeedback('profile-feedback', 'success', '已安全退出登录');
        await renderProfilePage();
      });
    }
    if (nicknameHeading && editActions) {
      nicknameHeading.addEventListener('click', function() {
        showFeedback('profile-feedback', '', '');
        profilePageState.editingNickname = nicknameHeading.textContent || '';
        nicknameHeading.contentEditable = 'true';
        editActions.classList.remove('hidden');
        editActions.classList.add('flex');
        nicknameHeading.focus();
        if (globalScope.getSelection) {
          var selection = globalScope.getSelection();
          var range = globalScope.document.createRange();
          range.selectNodeContents(nicknameHeading);
          selection.removeAllRanges();
          selection.addRange(range);
        }
      });
    }
    if (cancelNameButton && nicknameHeading && editActions) {
      cancelNameButton.addEventListener('click', function() {
        nicknameHeading.textContent = profilePageState.editingNickname || '';
        nicknameHeading.contentEditable = 'false';
        editActions.classList.add('hidden');
        editActions.classList.remove('flex');
      });
    }
    if (saveNameButton && nicknameHeading && editActions) {
      saveNameButton.addEventListener('click', async function() {
        var nextName = AuthCore.sanitizeText(nicknameHeading.textContent || '');
        if (!nextName) {
          showFeedback('profile-feedback', 'error', '请输入要修改的名称');
          return;
        }
        try {
          await AuthService.updateProfile({ nickname: nextName });
          nicknameHeading.contentEditable = 'false';
          editActions.classList.add('hidden');
          editActions.classList.remove('flex');
          showFeedback('profile-feedback', '', '');
          await renderProfilePage();
        } catch (error) {
          showFeedback('profile-feedback', 'error', error.message || '名称修改失败');
        }
      });
    }
    if (avatarShell && avatarInput) {
      avatarShell.addEventListener('click', function() {
        if (typeof avatarInput.showPicker === 'function') {
          avatarInput.showPicker();
          return;
        }
        avatarInput.click();
      });
    }
    if (avatarFallback && avatarInput) {
      avatarFallback.addEventListener('click', function(event) {
        event.preventDefault();
        event.stopPropagation();
        if (typeof avatarInput.showPicker === 'function') {
          avatarInput.showPicker();
          return;
        }
        avatarInput.click();
      });
      avatarFallback.addEventListener('keydown', function(event) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          event.stopPropagation();
          if (typeof avatarInput.showPicker === 'function') {
            avatarInput.showPicker();
            return;
          }
          avatarInput.click();
        }
      });
    }
    if (avatarInput) {
      avatarInput.addEventListener('change', async function() {
        var file = avatarInput.files && avatarInput.files[0];
        if (!file) {
          return;
        }
        try {
          var validFile = validateAvatarFile(file);
          showFeedback('profile-feedback', 'info', '头像上传中，请稍候...');
          await AuthService.updateProfile({ avatarFile: validFile });
          showFeedback('profile-feedback', '', '');
          await renderProfilePage();
        } catch (error) {
          var message = error && error.message || '头像上传失败，请稍后重试';
          if (error && error.code === 'REQUEST_TIMEOUT') {
            message = '当前网络较慢，头像上传超时，请稍后重试';
          } else if (error && error.code === 'NETWORK_OFFLINE') {
            message = '当前网络异常，请检查连接后再上传头像';
          }
          if (error && (error.code === 'HTTP_401' || error.code === 'HTTP_403' || error.code === 'AUTH_UNAUTHORIZED' || error.code === 'AUTH_REFRESH_INVALID')) {
            message = '登录状态已失效，请重新登录后再上传头像';
          }
          showFeedback('profile-feedback', 'error', message);
        } finally {
          avatarInput.value = '';
        }
      });
    }
  }

  /**
   * 功能：根据当前路由初始化认证相关页面。
   * 参数：无。
   * 返回：Promise<void>。
   */
  async function renderAuthScreens() {
    await AuthService.whenReady();
    if (isAuthRoute()) {
      await bindAuthPage();
    }
    if (isRoute('/profile')) {
      await bindProfilePage();
    }
  }

  globalScope.addEventListener('route:rendered', function() {
    renderAuthScreens().catch(function(error) {
      if (isAuthRoute()) {
        showFeedback('auth-feedback', 'error', error.message || '认证模块初始化失败');
      }
      if (isRoute('/profile')) {
        showFeedback('profile-feedback', 'error', error.message || '个人中心初始化失败');
      }
    });
  });

  globalScope.addEventListener('auth:changed', function() {
    if (isRoute('/profile')) {
      renderProfilePage().catch(function() {});
    }
  });

  globalScope.addEventListener('online', renderOfflineBanner);
  globalScope.addEventListener('offline', renderOfflineBanner);
})(typeof globalThis !== 'undefined' ? globalThis : window);
