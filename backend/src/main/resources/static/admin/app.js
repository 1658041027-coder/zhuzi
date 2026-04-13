const state = {
  token: window.localStorage.getItem('zhuzi-admin-token') || '',
  currentLang: window.localStorage.getItem('zhuzi-admin-lang') || 'zh',
  admin: null,
  dashboard: null,
  designs: [],
  filteredDesigns: [],
  catalog: [],
  beadConfigs: [],
  beadCategories: [],
  containers: [],
  customerServices: [],
  tutorials: [],
  currentTutorial: null,
  tutorialQuill: null,
  beadMessages: {},
  currentView: 'dashboard',
  users: [],
  userPage: { current: 0, totalPages: 0, totalElements: 0, size: 10 },
  userSearchKeyword: ''
};

const fixedBeadSlots = [1, 2, 3, 4, 5, 6];

const elements = {
  loginModal: document.getElementById('login-modal'),
  loginForm: document.getElementById('login-form'),
  loginUsername: document.getElementById('login-username'),
  loginPassword: document.getElementById('login-password'),
  sidebarAdminUser: document.getElementById('sidebar-admin-user'),
  pageTitle: document.getElementById('page-title'),
  pageSubtitle: document.getElementById('page-subtitle'),
  languageSwitcher: document.getElementById('language-switcher'),
  refreshButton: document.getElementById('btn-refresh-data'),
  logoutButton: document.getElementById('btn-admin-logout'),
  designSearchInput: document.getElementById('design-search-keyword'),
  designTableBody: document.getElementById('design-table-body'),
  catalogTableBody: document.getElementById('catalog-table-body'),
  beadConfigGrid: document.getElementById('bead-config-grid'),
  beadTypeTableBody: document.getElementById('bead-type-table-body'),
  beadColorTableBody: document.getElementById('bead-color-table-body'),
  containerTableBody: document.getElementById('container-table-body'),
  customerServiceTableBody: document.getElementById('customer-service-table-body'),
  tutorialList: document.getElementById('tutorial-list'),
  tutorialListCount: document.getElementById('tutorial-list-count'),
  tutorialTitle: document.getElementById('tutorial-title'),
  tutorialStatus: document.getElementById('tutorial-status'),
  tutorialQuillContainer: document.getElementById('tutorial-editor-container'),
  tutorialTextarea: document.getElementById('tutorial-textarea'),
  tutorialPreview: document.getElementById('tutorial-preview'),
  addCatalogRowButton: document.getElementById('btn-add-catalog-row'),
  saveCatalogButton: document.getElementById('btn-save-catalog'),
  addBeadConfigButton: document.getElementById('btn-add-bead-config'),
  addBeadTypeButton: document.getElementById('btn-add-bead-type'),
  addBeadColorButton: document.getElementById('btn-add-bead-color'),
  addContainerButton: document.getElementById('btn-add-container'),
  addCustomerServiceButton: document.getElementById('btn-add-customer-service'),
  addTutorialButton: document.getElementById('btn-add-tutorial'),
  saveTutorialButton: document.getElementById('btn-save-tutorial'),
  detailModal: document.getElementById('detail-modal'),
  detailTitle: document.getElementById('detail-title'),
  detailSubtitle: document.getElementById('detail-subtitle'),
  detailJson: document.getElementById('detail-json'),
  closeDetailButton: document.getElementById('btn-close-detail'),
  toast: document.getElementById('toast'),
  statDesignTotal: document.getElementById('stat-design-total'),
  statWorkshopTotal: document.getElementById('stat-workshop-total'),
  statSandboxTotal: document.getElementById('stat-sandbox-total'),
  statCatalogTotal: document.getElementById('stat-catalog-total'),
  summaryPriceTotal: document.getElementById('summary-price-total'),
  summaryLastUpdated: document.getElementById('summary-last-updated'),

  // Users
  userTableBody: document.getElementById('user-table-body'),
  userSearchKeyword: document.getElementById('user-search-keyword'),
  userSelectAll: document.getElementById('user-select-all'),
  btnBatchDeleteUsers: document.getElementById('btn-batch-delete-users'),
  userPagination: document.getElementById('user-pagination'),
  userModal: document.getElementById('user-modal'),
  userForm: document.getElementById('user-form'),
  userId: document.getElementById('user-id'),
  userUsername: document.getElementById('user-username'),
  userNickname: document.getElementById('user-nickname'),
  userAvatarPreview: document.getElementById('user-avatar-preview'),
  userAvatarUpload: document.getElementById('user-avatar-upload'),
  btnUserCancel: document.getElementById('btn-user-cancel'),
  btnUserSave: document.getElementById('btn-user-save'),
  userModalTitle: document.getElementById('user-modal-title')
};

const viewMeta = {
  dashboard: {
    title: { zh: '仪表盘', en: 'Dashboard' },
    subtitle: { zh: '查看设计记录与价格配置概况', en: 'Overview of designs and pricing data' }
  },
  designs: {
    title: { zh: '设计管理', en: 'Designs' },
    subtitle: { zh: '查看、筛选和删除已保存设计', en: 'Review, filter and delete saved designs' }
  },
  catalog: {
    title: { zh: '价格表管理', en: 'Catalog' },
    subtitle: { zh: '维护沙盒价格表并同步到前端价格计算', en: 'Manage sandbox pricing catalog' }
  },
  beads: {
    title: { zh: '珠子配置', en: 'Bead Config' },
    subtitle: { zh: '维护六个页面元素对应的珠子展示配置', en: 'Manage six H5 bead display slots' }
  },
  'bead-categories': {
    title: { zh: '珠子分类', en: 'Bead Categories' },
    subtitle: { zh: '维护珠子类型与珠子色系列表', en: 'Manage bead type and color series lists' }
  },
  containers: {
    title: { zh: '容器管理', en: 'Containers' },
    subtitle: { zh: '管理工坊与沙盒使用的容器列表', en: 'Manage workshop and sandbox containers' }
  },
  'customer-services': {
    title: { zh: '客服管理', en: 'Customer Services' },
    subtitle: { zh: '维护客服名称与二维码图片', en: 'Manage support names and QR code images' }
  },
  tutorials: {
    title: { zh: '教程管理', en: 'Tutorials' },
    subtitle: { zh: '维护串珠教程正文、封面与图片资源', en: 'Manage beading tutorials, covers and media assets' }
  },
  users: {
    title: { zh: '用户管理', en: 'Users' },
    subtitle: { zh: '管理注册用户的信息、状态和权限', en: 'Manage registered users info and status' }
  }
};

const adminMessages = {
  zh: {
    loginSuccess: '登录成功，欢迎进入后台管理系统',
    loginExpired: '登录已失效，请重新登录',
    logoutSuccess: '已退出登录',
    refreshSuccess: '数据已刷新',
    refreshFailed: '刷新失败',
    deleteConfirm: '确认删除这条设计记录吗？',
    designDeleted: '设计记录已删除',
    catalogNameRequired: '价格编码和名称不能为空',
    catalogSaved: '价格表已保存',
    catalogSaveFailed: '价格表保存失败',
    saveBeadConfig: '保存配置',
    addBeadConfig: '新增配置',
    beadConfigSaved: '珠子配置已保存',
    beadConfigDeleted: '珠子配置已删除',
    beadConfigLoading: '加载珠子配置中...',
    beadConfigEmpty: '暂无珠子配置',
    beadConfigDeleteConfirm: '确认删除这条珠子配置吗？',
    beadConfigCreateFailed: '暂无可新增的空槽位',
    beadNameRequired: '名字不能为空',
    beadTypeRequired: '类型不能为空',
    beadColorRequired: '色系不能为空',
    beadSizeInvalid: '尺寸需填写 0.1 到 99.9 之间的数字',
    beadImageRequired: '请先上传图片或填写有效图片地址',
    uploadImage: '上传图片',
    imageUploadHint: '选择图片后会自动居中裁剪并保存为圆形 PNG',
    imageUploaded: '图片已上传并裁剪为圆形',
    beadName: '名字',
    sequenceNo: '序号',
    beadCategoryEmpty: '暂无分类数据',
    beadTypeManage: '珠子类型',
    beadColorManage: '珠子色系',
    categoryName: '分类名称',
    categorySort: '排序',
    categoryUpdatedAt: '更新时间',
    addType: '新增类型',
    addColor: '新增色系',
    saveCategory: '保存分类',
    categorySaved: '分类已保存',
    categoryDeleted: '分类已删除',
    categoryDeleteConfirm: '确认删除这条分类吗？',
    categoryNameRequired: '分类名称不能为空',
    customerServiceEmpty: '暂无客服数据',
    customerServiceNameRequired: '客服名称不能为空',
    customerServiceQrRequired: '请先上传客服二维码',
    customerServiceSaved: '客服已保存',
    customerServiceDeleted: '客服已删除',
    customerServiceDeleteConfirm: '确认删除这位客服吗？',
    customerServiceImageUploaded: '客服二维码上传成功',
    tutorialEmpty: '暂无教程数据，点击“新增教程”开始创建',
    tutorialSaved: '教程已保存',
    tutorialDeleted: '教程已删除',
    tutorialDeleteConfirm: '确认删除这篇教程吗？',
    tutorialTitleRequired: '教程标题不能为空',
    tutorialImageUploaded: '教程图片上传成功',
    tutorialCoverUploaded: '封面图上传成功',
    tutorialImageTypeInvalid: '仅支持 JPG、PNG、WebP 格式图片',
    tutorialImageTooLarge: '单张教程图片不能超过 8MB',
    tutorialImageSelectedInsert: '已将图片插入正文',
    tutorialImageSelectFirst: '请先选中一张正文图片',
    tutorialDraft: '草稿',
    tutorialPublished: '发布',
    tutorialPreviewEmpty: '教程预览会实时显示在这里',
    tutorialCoverCleared: '封面图已清空',
    tutorialImageDeleted: '图片已移除',
    type: '类型',
    color: '色系',
    size: '尺寸（mm）',
    imageUrl: '图片地址',
    slotPrefix: '槽位',
    detail: '详情',
    noCategoryOption: '请选择',
    // 设计列表表头
    designName: '设计名称',
    userId: '用户ID',
    source: '来源',
    beadCount: '珠子数量',
    beadSummary: '珠子摘要',
    isPublic: '是否公开',
    purchaseCount: '购买数',
    updatedAt: '更新时间',
    actions: '操作',
    yes: '是',
    no: '否'
  },
  en: {
    loginSuccess: 'Login successful',
    loginExpired: 'Session expired, please sign in again',
    logoutSuccess: 'Logged out',
    refreshSuccess: 'Data refreshed',
    refreshFailed: 'Refresh failed',
    deleteConfirm: 'Are you sure you want to delete this design?',
    designDeleted: 'Design deleted',
    catalogNameRequired: 'Catalog code and name are required',
    catalogSaved: 'Catalog saved',
    catalogSaveFailed: 'Failed to save catalog',
    saveBeadConfig: 'Save',
    addBeadConfig: 'Add Config',
    beadConfigSaved: 'Bead config saved',
    beadConfigDeleted: 'Bead config deleted',
    beadConfigLoading: 'Loading bead configs...',
    beadConfigEmpty: 'No bead configs',
    beadConfigDeleteConfirm: 'Delete this bead config?',
    beadConfigCreateFailed: 'No empty slot is available',
    beadNameRequired: 'Name is required',
    beadTypeRequired: 'Type is required',
    beadColorRequired: 'Color series is required',
    beadSizeInvalid: 'Size must be a number between 0.1 and 99.9',
    beadImageRequired: 'Please upload an image first',
    uploadImage: 'Upload Image',
    imageUploadHint: 'The image will be center-cropped and saved as a circular PNG automatically',
    imageUploaded: 'Image uploaded and cropped into a circle',
    beadName: 'Name',
    sequenceNo: 'No.',
    beadCategoryEmpty: 'No category data',
    beadTypeManage: 'Bead Types',
    beadColorManage: 'Bead Colors',
    categoryName: 'Name',
    categorySort: 'Sort',
    categoryUpdatedAt: 'Updated At',
    addType: 'Add Type',
    addColor: 'Add Color',
    saveCategory: 'Save Category',
    categorySaved: 'Category saved',
    categoryDeleted: 'Category deleted',
    categoryDeleteConfirm: 'Delete this category?',
    categoryNameRequired: 'Category name is required',
    customerServiceEmpty: 'No customer services',
    customerServiceNameRequired: 'Name is required',
    customerServiceQrRequired: 'Please upload a QR code first',
    customerServiceSaved: 'Customer service saved',
    customerServiceDeleted: 'Customer service deleted',
    customerServiceDeleteConfirm: 'Delete this customer service?',
    customerServiceImageUploaded: 'QR code uploaded',
    tutorialEmpty: 'No tutorials yet',
    tutorialSaved: 'Tutorial saved',
    tutorialDeleted: 'Tutorial deleted',
    tutorialDeleteConfirm: 'Delete this tutorial?',
    tutorialTitleRequired: 'Title is required',
    tutorialImageUploaded: 'Tutorial image uploaded',
    tutorialCoverUploaded: 'Cover image uploaded',
    tutorialImageTypeInvalid: 'Only JPG, PNG and WebP are allowed',
    tutorialImageTooLarge: 'Each tutorial image must be 8MB or smaller',
    tutorialImageSelectedInsert: 'Image inserted into editor',
    tutorialImageSelectFirst: 'Please select an image first',
    tutorialDraft: 'Draft',
    tutorialPublished: 'Published',
    tutorialPreviewEmpty: 'Preview will appear here in real time',
    tutorialCoverCleared: 'Cover image cleared',
    tutorialImageDeleted: 'Image removed',
    type: 'Type',
    color: 'Color Series',
    size: 'Size (mm)',
    imageUrl: 'Image URL',
    slotPrefix: 'Slot',
    detail: 'Detail',
    noCategoryOption: 'Select',
    // Design List Headers
    designName: 'Design Name',
    userId: 'User ID',
    source: 'Source',
    beadCount: 'Bead Count',
    beadSummary: 'Bead Summary',
    isPublic: 'Public',
    purchaseCount: 'Purchases',
    updatedAt: 'Updated At',
    actions: 'Actions',
    yes: 'Yes',
    no: 'No'
  }
};

const beadSlotMeta = {
  1: { zh: '按钮 1 · 水晶', en: 'Button 1 · Crystal' },
  2: { zh: '按钮 2 · 沉香', en: 'Button 2 · Agarwood' },
  3: { zh: '按钮 3 · 菩提', en: 'Button 3 · Bodhi' },
  4: { zh: '按钮 4 · 文玩', en: 'Button 4 · Collectible' },
  5: { zh: '按钮 5 · 配饰', en: 'Button 5 · Accessory' },
  6: { zh: '侧边栏 · 白色系', en: 'Sidebar · White Series' }
};

/**
 * 功能：统一封装后台 API 请求，并自动附带管理员 Bearer Token。
 * 参数：url string，请求路径；options object，fetch 配置。
 * 返回：Promise<any>，解析后的 JSON 响应。
 */
async function request(url, options = {}) {
  const headers = new Headers(options.headers || {});
  const isFormData = options.body instanceof FormData;
  if (!isFormData) {
    headers.set('Content-Type', 'application/json');
  }
  if (state.token) {
    headers.set('Authorization', `Bearer ${state.token}`);
  }

  const response = await fetch(url, {
    ...options,
    headers
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.message || '请求失败，请稍后重试');
  }
  return payload;
}

/**
 * 功能：按当前语言返回后台界面文案。
 * 参数：key string，文案键名。
 * 返回：string，命中的当前语言文案。
 */
function t(key) {
  return adminMessages[state.currentLang]?.[key] || adminMessages.zh[key] || key;
}

/**
 * 功能：以中文友好格式展示时间。
 * 参数：value string，ISO 时间字符串。
 * 返回：string，格式化后的中文时间。
 */
function formatDateTime(value) {
  if (!value) {
    return '--';
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '--';
  }

  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
}

/**
 * 功能：显示统一的轻提示消息。
 * 参数：message string，提示文案。
 * 返回：void，仅更新页面 toast。
 */
function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add('is-visible');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => {
    elements.toast.classList.remove('is-visible');
  }, 2500);
}

/**
 * 功能：切换管理后台的主视图。
 * 参数：view string，目标视图键。
 * 返回：void，仅更新页面显示状态。
 */
function switchView(view) {
  state.currentView = view;
  document.querySelectorAll('.menu-item').forEach((button) => {
    button.classList.toggle('is-active', button.dataset.view === view);
  });
  document.querySelectorAll('.view-panel').forEach((panel) => {
    panel.classList.toggle('is-active', panel.id === `view-${view}`);
  });

  const meta = viewMeta[view];
  elements.pageTitle.textContent = meta.title[state.currentLang] || meta.title.zh;
  elements.pageSubtitle.textContent = meta.subtitle[state.currentLang] || meta.subtitle.zh;
}

/**
 * 功能：渲染后台仪表盘统计卡片。
 * 参数：无。
 * 返回：void，仅更新页面文本。
 */
function renderDashboard() {
  const dashboard = state.dashboard;
  if (!dashboard) {
    return;
  }

  elements.statDesignTotal.textContent = String(dashboard.designTotal ?? 0);
  elements.statWorkshopTotal.textContent = String(dashboard.workshopDesignTotal ?? 0);
  elements.statSandboxTotal.textContent = String(dashboard.sandboxDesignTotal ?? 0);
  elements.statCatalogTotal.textContent = String(dashboard.enabledPriceCatalogTotal ?? 0);
  elements.summaryPriceTotal.textContent = String(dashboard.priceCatalogTotal ?? 0);
  elements.summaryLastUpdated.textContent = formatDateTime(dashboard.latestDesignUpdatedAt);
}

/**
 * 功能：根据搜索关键字过滤设计记录。
 * 参数：无。
 * 返回：void，仅更新过滤后的设计数组。
 */
function applyDesignFilter() {
  const keyword = (elements.designSearchInput.value || '').trim().toLowerCase();
  if (!keyword) {
    state.filteredDesigns = state.designs.slice();
    return;
  }

  state.filteredDesigns = state.designs.filter((item) => {
    return [
      item.designName,
      item.routeLabel,
      item.beadNameSummary,
      item.userId,
      item.isPublic ? '是' : '否',
      item.updatedAt
    ].some((field) => String(field || '').toLowerCase().includes(keyword));
  });
}

/**
 * 功能：渲染设计记录管理表格。
 * 参数：无。
 * 返回：void，仅更新设计管理表格内容。
 */
function renderDesigns() {
  applyDesignFilter();

  const table = elements.designTableBody.closest('table');
  if (table) {
    const thead = table.querySelector('thead');
    if (thead) {
      thead.innerHTML = `
        <tr>
          <th>${escapeHtml(t('designName'))}</th>
          <th>${escapeHtml(t('userId'))}</th>
          <th>${escapeHtml(t('source'))}</th>
          <th>${escapeHtml(t('beadCount'))}</th>
          <th>${escapeHtml(t('beadSummary'))}</th>
          <th>${escapeHtml(t('isPublic'))}</th>
          <th>${escapeHtml(t('purchaseCount'))}</th>
          <th>${escapeHtml(t('updatedAt'))}</th>
          <th>${escapeHtml(t('actions'))}</th>
        </tr>
      `;
    }
  }

  if (state.filteredDesigns.length === 0) {
    elements.designTableBody.innerHTML = `<tr><td colspan="9" class="empty-cell">${escapeHtml(state.designs.length === 0 ? '暂无设计记录' : '暂无匹配的设计记录')}</td></tr>`;
    return;
  }

  elements.designTableBody.innerHTML = state.filteredDesigns.map((item) => `
    <tr>
      <td>${escapeHtml(item.designName || (state.currentLang === 'zh' ? '未命名设计' : 'Untitled Design'))}</td>
      <td><span class="bead-order-badge">${escapeHtml(String(item.userId || '0'))}</span></td>
      <td>${escapeHtml(item.routeLabel || item.route || '--')}</td>
      <td>${escapeHtml(String(item.beadCount || 0))}</td>
      <td>${escapeHtml(item.beadNameSummary || '--')}</td>
      <td><span class="category-tag">${item.isPublic ? t('yes') : t('no')}</span></td>
      <td>${escapeHtml(String(item.purchaseCount || 0))}</td>
      <td>${escapeHtml(formatDateTime(item.updatedAt))}</td>
      <td>
        <div class="table-actions">
          <button type="button" class="table-btn" data-action="view-design" data-id="${escapeHtml(item.id)}">${escapeHtml(t('detail'))}</button>
          <button type="button" class="table-btn danger" data-action="delete-design" data-id="${escapeHtml(item.id)}">${escapeHtml(state.currentLang === 'zh' ? '删除' : 'Delete')}</button>
        </div>
      </td>
    </tr>
  `).join('');
}

/**
 * 功能：渲染价格表管理表格。
 * 参数：无。
 * 返回：void，仅更新价格表格内容。
 */
function renderCatalog() {
  if (state.catalog.length === 0) {
    elements.catalogTableBody.innerHTML = '<tr><td colspan="6" class="empty-cell">暂无价格表数据</td></tr>';
    return;
  }

  elements.catalogTableBody.innerHTML = state.catalog.map((item, index) => `
    <tr>
      <td><input class="switch-cell" type="checkbox" data-field="enabled" data-index="${index}" ${item.enabled ? 'checked' : ''} /></td>
      <td><input class="text-input" data-field="code" data-index="${index}" value="${escapeHtml(item.code || '')}" /></td>
      <td><input class="text-input" data-field="name" data-index="${index}" value="${escapeHtml(item.name || '')}" /></td>
      <td><input class="text-input" data-field="aliases" data-index="${index}" value="${escapeHtml((item.aliases || []).join('、'))}" /></td>
      <td><input class="text-input" data-field="unitPriceYuan" data-index="${index}" type="number" min="0" step="0.01" value="${escapeHtml(String(item.unitPriceYuan ?? '0'))}" /></td>
      <td>
        <div class="table-actions">
          <button type="button" class="table-btn danger" data-action="remove-catalog-row" data-index="${index}">删除</button>
        </div>
      </td>
    </tr>
  `).join('');
}

/**
 * 功能：按分类类型获取后台珠子分类列表。
 * 参数：kind string，分类类型；enabledOnly boolean，是否仅保留启用项。
 * 返回：Array<object>，过滤后的分类列表。
 */
function getBeadCategories(kind, enabledOnly = false) {
  return (state.beadCategories || []).filter((item) => {
    if (item.categoryKind !== kind) {
      return false;
    }
    return enabledOnly ? item.enabled !== false : true;
  });
}

/**
 * 功能：判断当前分类是否为前端未落库的草稿行。
 * 参数：item object，分类对象。
 * 返回：boolean，草稿行返回 true。
 */
function isDraftCategory(item) {
  return String(item?.id || '').startsWith('draft-');
}

/**
 * 功能：构建珠子配置表单里分类下拉框的选项列表。
 * 参数：kind string，分类类型；selectedValue string，当前值。
 * 返回：string，下拉框 option HTML。
 */
function buildCategoryOptions(kind, selectedValue) {
  const normalizedValue = String(selectedValue || '').trim();
  const items = getBeadCategories(kind, true);
  const optionValues = new Set(items.map((item) => item.name));
  const options = [];

  options.push(`<option value="">${escapeHtml(t('noCategoryOption'))}</option>`);
  if (normalizedValue && !optionValues.has(normalizedValue)) {
    options.push(`<option value="${escapeHtml(normalizedValue)}">${escapeHtml(normalizedValue)}</option>`);
  }

  items.forEach((item) => {
    options.push(`<option value="${escapeHtml(item.name)}"${item.name === normalizedValue ? ' selected' : ''}>${escapeHtml(item.name)}</option>`);
  });
  return options.join('');
}

/**
 * 功能：判断当前珠子配置是否为前端未落库的草稿行。
 * 参数：item object，珠子配置对象。
 * 返回：boolean，草稿配置返回 true。
 */
function isDraftBeadConfig(item) {
  return String(item?.id || '').startsWith('draft-bead-');
}

/**
 * 功能：按固定 6 槽位统计当前已占用的槽位编号。
 * 参数：excludeId string|number，可选排除的配置主键。
 * 返回：Set<number>，当前已占用槽位集合。
 */
function getUsedBeadSlotIds(excludeId = null) {
  const used = new Set();
  state.beadConfigs.forEach((item) => {
    if (excludeId !== null && String(item.id) === String(excludeId)) {
      return;
    }
    const slotId = Number(item.slotId ?? item.id);
    if (Number.isInteger(slotId) && fixedBeadSlots.includes(slotId)) {
      used.add(slotId);
    }
  });
  return used;
}

/**
 * 功能：获取当前仍可新增的空槽位列表。
 * 参数：excludeId string|number，可选排除的配置主键。
 * 返回：Array<number>，空槽位编号数组。
 */
function getAvailableBeadSlotIds(excludeId = null) {
  const used = getUsedBeadSlotIds(excludeId);
  return fixedBeadSlots.filter((slotId) => !used.has(slotId));
}

/**
 * 功能：构建珠子配置表单的槽位下拉选项。
 * 参数：selectedSlotId number，当前槽位编号；excludeId string|number，可选排除的配置主键。
 * 返回：string，槽位 option HTML。
 */
function buildBeadSlotOptions(selectedSlotId, excludeId = null) {
  const currentSlotId = Number(selectedSlotId || 0);
  const availableSlots = new Set(getAvailableBeadSlotIds(excludeId));
  const options = [`<option value="">${escapeHtml(t('noCategoryOption'))}</option>`];
  fixedBeadSlots.forEach((slotId) => {
    const slotMeta = beadSlotMeta[slotId] || { zh: `槽位 ${slotId}`, en: `Slot ${slotId}` };
    const label = slotMeta[state.currentLang] || slotMeta.zh;
    const canUse = availableSlots.has(slotId) || slotId === currentSlotId;
    options.push(`<option value="${slotId}"${slotId === currentSlotId ? ' selected' : ''}${canUse ? '' : ' disabled'}>${escapeHtml(label)}</option>`);
  });
  return options.join('');
}

/**
 * 功能：将接口返回的珠子配置补齐后台管理所需的槽位字段。
 * 参数：item object，接口返回的珠子配置对象。
 * 返回：object，补齐 slotId 的后台管理对象。
 */
function normalizeAdminBeadConfig(item) {
  return {
    ...item,
    name: item?.name || '',
    price: Number(item?.price || 0),
    sequence: Number(item?.sequence || 0),
    slotId: Number(item?.slotId ?? item?.id ?? 0)
  };
}

/**
 * 功能：渲染单个分类管理表格。
 * 参数：kind string，分类类型；tableBody HTMLElement，目标表体。
 * 返回：void，仅更新分类管理表格内容。
 */
function renderCategoryTable(kind, tableBody) {
  const categories = getBeadCategories(kind, false);
  if (!tableBody) {
    return;
  }
  if (categories.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="5" class="empty-cell">${escapeHtml(t('beadCategoryEmpty'))}</td></tr>`;
    return;
  }

  tableBody.innerHTML = categories.map((item) => `
    <tr data-category-id="${escapeHtml(item.id)}">
      <td><input class="switch-cell" type="checkbox" data-kind="${kind}" data-id="${escapeHtml(item.id)}" data-field="enabled" ${item.enabled !== false ? 'checked' : ''} /></td>
      <td><input class="text-input" data-kind="${kind}" data-id="${escapeHtml(item.id)}" data-field="name" value="${escapeHtml(item.name || '')}" /></td>
      <td><input class="text-input" type="number" min="0" step="1" data-kind="${kind}" data-id="${escapeHtml(item.id)}" data-field="sortOrder" value="${escapeHtml(String(item.sortOrder ?? 0))}" /></td>
      <td>${escapeHtml(isDraftCategory(item) ? '--' : formatDateTime(item.updatedAt))}</td>
      <td>
        <div class="table-actions">
          <button type="button" class="table-btn" data-action="save-bead-category" data-id="${escapeHtml(item.id)}">${escapeHtml(t('saveCategory'))}</button>
          <button type="button" class="table-btn danger" data-action="delete-bead-category" data-id="${escapeHtml(item.id)}">删除</button>
        </div>
      </td>
    </tr>
  `).join('');
}

/**
 * 功能：渲染后台珠子分类管理页的类型与色系两张表。
 * 参数：无。
 * 返回：void，仅更新分类表格内容。
 */
function renderBeadCategories() {
  renderCategoryTable('TYPE', elements.beadTypeTableBody);
  renderCategoryTable('COLOR', elements.beadColorTableBody);
}

/**
 * 功能：向状态中新增一条待保存的珠子分类草稿。
 * 参数：kind string，分类类型。
 * 返回：void，仅更新内存状态并重新渲染。
 */
function addDraftBeadCategory(kind) {
  state.beadCategories.unshift({
    id: `draft-${kind.toLowerCase()}-${Date.now()}`,
    categoryKind: kind,
    name: '',
    sortOrder: 0,
    enabled: true,
    updatedAt: null
  });
  renderBeadCategories();
}

/**
 * 功能：根据当前语言解析珠子配置的显示名称。
 * 参数：item object，珠子配置对象。
 * 返回：string，当前语言下的展示名称。
 */
function resolveBeadDisplayName(item) {
  if (item?.name) {
    return item.name;
  }
  if (state.currentLang === 'en' && item?.i18n?.en) {
    return item.i18n.en;
  }
  return item?.i18n?.zh || item?.type || '';
}

/**
 * 功能：渲染后台珠子配置的 6 个独立表单。
 * 参数：无。
 * 返回：void，仅更新配置表单区域内容。
 */
function renderBeadConfigs() {
  if (!Array.isArray(state.beadConfigs) || state.beadConfigs.length === 0) {
    elements.beadConfigGrid.innerHTML = `<tr><td colspan="9" class="empty-cell">${escapeHtml(t('beadConfigEmpty'))}</td></tr>`;
    return;
  }

  const items = [...state.beadConfigs].sort((left, right) => {
    const leftSlotId = Number(left.slotId || left.id || 0);
    const rightSlotId = Number(right.slotId || right.id || 0);
    return leftSlotId - rightSlotId;
  });

  elements.beadConfigGrid.innerHTML = items.map((item, index) => {
    const currentId = String(item.id);
    const sequenceText = String(index + 1).padStart(2, '0');
    const displayName = resolveBeadDisplayName(item) || '--';
    return `
      <tr data-bead-config-id="${escapeHtml(currentId)}">
        <td>
          <span class="bead-order-badge">${escapeHtml(sequenceText)}</span>
        </td>
        <td>
          <label class="form-item">
            <input class="text-input" data-bead-id="${escapeHtml(currentId)}" data-field="name" value="${escapeHtml(item.name || '')}" />
          </label>
        </td>
        <td>
          <label class="form-item">
            <select class="text-input" data-bead-id="${escapeHtml(currentId)}" data-field="type">
              ${buildCategoryOptions('TYPE', item.type || '')}
            </select>
          </label>
        </td>
        <td>
          <label class="form-item">
            <select class="text-input" data-bead-id="${escapeHtml(currentId)}" data-field="color">
              ${buildCategoryOptions('COLOR', item.color || '')}
            </select>
          </label>
        </td>
        <td>
          <label class="form-item">
            <input class="text-input" type="number" min="0" step="0.01" data-bead-id="${escapeHtml(currentId)}" data-field="price" value="${escapeHtml(String(item.price ?? ''))}" />
          </label>
        </td>
        <td>
          <label class="form-item">
            <input class="text-input" type="number" min="0" step="1" data-bead-id="${escapeHtml(currentId)}" data-field="sequence" value="${escapeHtml(String(item.sequence ?? ''))}" />
          </label>
        </td>
        <td>
          <label class="form-item">
            <input class="text-input" type="number" min="0.1" step="0.1" data-bead-id="${escapeHtml(currentId)}" data-field="size" value="${escapeHtml(String(item.size ?? ''))}" />
          </label>
        </td>
        <td>
          <div class="bead-upload-inline">
            <img class="bead-preview" data-preview-id="${escapeHtml(currentId)}" src="${escapeHtml(item.imageUrl || '')}" alt="${escapeHtml(displayName)}" />
            <label class="form-item bead-upload-input">
              <input class="text-input" type="file" accept="image/*" data-bead-id="${escapeHtml(currentId)}" data-file-field="imageUpload" />
            </label>
          </div>
        </td>
        <td>
          <div class="table-actions">
            <button type="button" class="table-btn" data-action="save-bead-config" data-id="${escapeHtml(currentId)}">保存</button>
            <button type="button" class="table-btn danger" data-action="delete-bead-config" data-id="${escapeHtml(currentId)}">删除</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

/**
 * 功能：打开设计详情弹窗并展示完整 JSON。
 * 参数：record object，设计记录对象。
 * 返回：void，仅更新详情弹窗内容。
 */
function openDetail(record) {
  elements.detailTitle.textContent = record.designName || '设计详情';
  elements.detailSubtitle.textContent = `${record.routeLabel || record.route || '--'} · ${formatDateTime(record.updatedAt)}`;
  elements.detailJson.textContent = JSON.stringify(record, null, 2);
  elements.detailModal.classList.add('is-visible');
}

/**
 * 功能：关闭设计详情弹窗。
 * 参数：无。
 * 返回：void，仅隐藏详情弹窗。
 */
function closeDetail() {
  elements.detailModal.classList.remove('is-visible');
}

/**
 * 功能：将任意文本安全转义为 HTML 内容。
 * 参数：value string，原始文本。
 * 返回：string，转义后的 HTML 安全文本。
 */
function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * 功能：加载管理员登录态和页面所需的全部管理数据。
 * 参数：无。
 * 返回：Promise<void>，数据加载完成后 resolve。
 */
async function loadAdminData() {
  const [meResult, dashboardResult, designResult, catalogResult, beadConfigResult, beadCategoryResult, containersResult, customerServicesResult, tutorialsResult, usersResult] = await Promise.all([
    request('/api/admin/auth/me'),
    request('/api/admin/dashboard'),
    request('/api/admin/designs'),
    request('/api/admin/catalogs/sandbox-price'),
    request('/api/beads/config'),
    request('/api/admin/bead-categories'),
    request('/api/admin/containers'),
    request('/api/admin/customer-services'),
    request('/api/admin/tutorials'),
    request(`/api/admin/users?page=${state.userPage.current}&size=${state.userPage.size}&username=${encodeURIComponent(state.userSearchKeyword)}`)
  ]);

  state.admin = meResult.admin;
  state.dashboard = dashboardResult.dashboard;
  state.designs = Array.isArray(designResult.designs) ? designResult.designs : [];
  state.catalog = Array.isArray(catalogResult.catalog) ? catalogResult.catalog : [];
  state.beadConfigs = Array.isArray(beadConfigResult.items) ? beadConfigResult.items.map(normalizeAdminBeadConfig) : [];
  state.beadCategories = Array.isArray(beadCategoryResult.items) ? beadCategoryResult.items : [];
  state.containers = Array.isArray(containersResult) ? containersResult : [];
  state.customerServices = Array.isArray(customerServicesResult) ? customerServicesResult : [];
  state.tutorials = Array.isArray(tutorialsResult) ? tutorialsResult : [];
  state.beadMessages = beadConfigResult.messages || {};
  state.currentTutorial = buildCurrentTutorialDraft(state.tutorials[0] || null);
  
  if (usersResult && usersResult.content) {
    state.users = usersResult.content;
    state.userPage.totalPages = usersResult.totalPages;
    state.userPage.totalElements = usersResult.totalElements;
  }

  elements.sidebarAdminUser.textContent = `${state.admin.displayName} (${state.admin.username})`;

  renderDashboard();
  renderDesigns();
  renderCatalog();
  renderBeadCategories();
  renderBeadConfigs();
  renderContainers();
  renderCustomerServices();
  renderTutorialManager();
  renderUsers();
}

/**
 * 功能：处理管理员登录流程。
 * 参数：event SubmitEvent，表单提交事件。
 * 返回：Promise<void>，登录流程完成后 resolve。
 */
async function handleLogin(event) {
  event.preventDefault();
  try {
    const result = await request('/api/admin/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        username: elements.loginUsername.value.trim(),
        password: elements.loginPassword.value
      })
    });
    state.token = result.admin.token;
    window.localStorage.setItem('zhuzi-admin-token', state.token);
    elements.loginModal.classList.remove('is-visible');
    showToast(t('loginSuccess'));
    await loadAdminData();
  } catch (error) {
    showToast(error.message || '登录失败，请检查账号密码');
  }
}

/**
 * 功能：处理管理员退出登录流程。
 * 参数：无。
 * 返回：Promise<void>，退出完成后 resolve。
 */
async function handleLogout() {
  try {
    await request('/api/admin/auth/logout', {
      method: 'POST'
    });
  } catch (error) {
    // 即使接口失败也继续清理本地状态
  }

  state.token = '';
  state.admin = null;
  window.localStorage.removeItem('zhuzi-admin-token');
  elements.sidebarAdminUser.textContent = '未登录';
  elements.loginModal.classList.add('is-visible');
  showToast(t('logoutSuccess'));
}

/**
 * 功能：删除指定设计记录并刷新表格。
 * 参数：id string，设计记录主键。
 * 返回：Promise<void>，删除完成后 resolve。
 */
async function deleteDesign(id) {
  if (!window.confirm(t('deleteConfirm'))) {
    return;
  }

  await request(`/api/admin/designs/${encodeURIComponent(id)}`, {
    method: 'DELETE'
  });
  state.designs = state.designs.filter((item) => item.id !== id);
  renderDesigns();
  showToast(t('designDeleted'));
}

/**
 * 功能：保存当前价格表配置到后台。
 * 参数：无。
 * 返回：Promise<void>，保存完成后 resolve。
 */
async function saveCatalog() {
  const payload = state.catalog.map((item) => ({
    code: String(item.code || '').trim(),
    name: String(item.name || '').trim(),
    aliases: Array.isArray(item.aliases) ? item.aliases.filter(Boolean) : [],
    unitPriceYuan: Number(item.unitPriceYuan || 0),
    enabled: item.enabled !== false
  }));

  if (payload.some((item) => !item.code || !item.name)) {
    showToast(t('catalogNameRequired'));
    return;
  }

  const result = await request('/api/admin/catalogs/sandbox-price', {
    method: 'PUT',
    body: JSON.stringify(payload)
  });

  state.catalog = Array.isArray(result.catalog) ? result.catalog : payload;
  renderCatalog();
  showToast(t('catalogSaved'));
}

/**
 * 功能：保存单个珠子配置表单到后端，并刷新当前槽位显示。
 * 参数：id number，珠子配置主键。
 * 返回：Promise<void>，保存完成后 resolve。
 */
async function saveBeadConfig(id) {
  const item = state.beadConfigs.find((config) => String(config.id) === String(id));
  if (!item) {
    return;
  }

  const validationMessage = validateBeadConfigItem(item);
  if (validationMessage) {
    showToast(validationMessage);
    return;
  }

  const payload = {
    type: item.type,
    name: item.name,
    color: item.color,
    price: Number(item.price || 0),
    sequence: Number(item.sequence || 0),
    size: Number(item.size),
    imageUrl: item.imageUrl
  };

  const result = isDraftBeadConfig(item)
    ? await request('/api/admin/beads', {
      method: 'POST',
      body: JSON.stringify({
        slotId: Number(item.slotId || 0),
        ...payload
      })
    })
    : await request(`/api/admin/beads/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    });

  const index = state.beadConfigs.findIndex((config) => String(config.id) === String(id));
  if (index >= 0) {
    state.beadConfigs[index] = normalizeAdminBeadConfig(result);
  }
  renderBeadConfigs();
  showToast(t('beadConfigSaved'));
}

/**
 * 功能：保存前校验单条珠子配置的必填字段和基础格式。
 * 参数：item object，待校验配置对象。
 * 返回：string|null，校验失败返回错误消息，成功返回 null。
 */
function validateBeadConfigItem(item) {
  if (!String(item?.name || '').trim()) {
    return t('beadNameRequired');
  }
  if (!String(item?.type || '').trim()) {
    return t('beadTypeRequired');
  }
  if (!String(item?.color || '').trim()) {
    return t('beadColorRequired');
  }

  const size = Number(item?.size);
  if (!Number.isFinite(size) || size < 0.1 || size > 99.9) {
    return t('beadSizeInvalid');
  }

  if (!String(item?.imageUrl || '').trim()) {
    return t('beadImageRequired');
  }

  return null;
}

/**
 * 功能：新增一条待保存的珠子配置草稿，并优先分配空槽位。
 * 参数：无。
 * 返回：void，仅更新内存状态并重新渲染。
 */
function addDraftBeadConfig() {
  const availableSlots = getAvailableBeadSlotIds();
  if (availableSlots.length === 0) {
    showToast(t('beadConfigCreateFailed'));
    return;
  }
  state.beadConfigs.unshift({
    id: `draft-bead-${Date.now()}`,
    slotId: availableSlots[0],
    type: '',
    name: '',
    color: '',
    price: '',
    sequence: '',
    size: '',
    imageUrl: '',
    i18n: { zh: '', en: '' },
    updatedAt: null
  });
  renderBeadConfigs();
}

/**
 * 功能：删除单条珠子配置，草稿行仅移除本地状态。
 * 参数：id string|number，配置主键或草稿标识。
 * 返回：Promise<void>，删除完成后 resolve。
 */
async function deleteBeadConfig(id) {
  if (!window.confirm(t('beadConfigDeleteConfirm'))) {
    return;
  }

  const item = state.beadConfigs.find((config) => String(config.id) === String(id));
  if (!item) {
    return;
  }

  if (!isDraftBeadConfig(item)) {
    await request(`/api/admin/beads/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
  }

  state.beadConfigs = state.beadConfigs.filter((config) => String(config.id) !== String(id));
  renderBeadConfigs();
  showToast(t('beadConfigDeleted'));
}

/**
 * 功能：读取本地图片文件并自动居中裁剪为圆形 PNG 后上传。
 * 参数：id string|number，配置主键或草稿标识；file File，待上传图片。
 * 返回：Promise<void>，上传完成后 resolve。
 */
async function uploadBeadImage(id, file) {
  const item = state.beadConfigs.find((config) => String(config.id) === String(id));
  if (!item || !file) {
    return;
  }

  const croppedBlob = await cropImageFileToCircleBlob(file);
  const formData = new FormData();
  formData.append('file', croppedBlob, 'bead-circle.png');
  const result = await request('/api/admin/beads/upload', {
    method: 'POST',
    body: formData
  });
  item.imageUrl = result.imageUrl || '';
  renderBeadConfigs();
  showToast(t('imageUploaded'));
}

/**
 * 功能：将本地图片文件自动居中裁剪为圆形 PNG Blob。
 * 参数：file File，源图片文件。
 * 返回：Promise<Blob>，裁剪后的 PNG Blob。
 */
async function cropImageFileToCircleBlob(file) {
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('图片读取失败'));
    reader.readAsDataURL(file);
  });

  const image = await new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('图片解析失败'));
    img.src = dataUrl;
  });

  const canvas = document.createElement('canvas');
  const outputSize = 256;
  const squareSize = Math.min(image.width, image.height);
  const sourceX = (image.width - squareSize) / 2;
  const sourceY = (image.height - squareSize) / 2;
  canvas.width = outputSize;
  canvas.height = outputSize;

  const context = canvas.getContext('2d');
  context.clearRect(0, 0, outputSize, outputSize);
  context.save();
  context.beginPath();
  context.arc(outputSize / 2, outputSize / 2, outputSize / 2, 0, Math.PI * 2);
  context.closePath();
  context.clip();
  context.drawImage(image, sourceX, sourceY, squareSize, squareSize, 0, 0, outputSize, outputSize);
  context.restore();

  return await new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('图片裁剪失败'));
        return;
      }
      resolve(blob);
    }, 'image/png');
  });
}

/**
 * 功能：保存单条珠子分类到后台，草稿行会自动走新增接口。
 * 参数：id string|number，分类主键或草稿标识。
 * 返回：Promise<void>，保存完成后 resolve。
 */
async function saveBeadCategory(id) {
  const item = state.beadCategories.find((category) => String(category.id) === String(id));
  if (!item) {
    return;
  }

  if (!String(item.name || '').trim()) {
    showToast(t('categoryNameRequired'));
    return;
  }

  const payload = {
    categoryKind: item.categoryKind,
    name: String(item.name || '').trim(),
    sortOrder: Number(item.sortOrder || 0),
    enabled: item.enabled !== false
  };

  const result = isDraftCategory(item)
    ? await request('/api/admin/bead-categories', {
      method: 'POST',
      body: JSON.stringify(payload)
    })
    : await request(`/api/admin/bead-categories/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    });

  const index = state.beadCategories.findIndex((category) => String(category.id) === String(id));
  if (index >= 0) {
    state.beadCategories[index] = result;
  }
  renderBeadCategories();
  renderBeadConfigs();
  showToast(t('categorySaved'));
}

/**
 * 功能：删除单条珠子分类，草稿行仅移除本地状态。
 * 参数：id string|number，分类主键或草稿标识。
 * 返回：Promise<void>，删除完成后 resolve。
 */
async function deleteBeadCategory(id) {
  if (!window.confirm(t('categoryDeleteConfirm'))) {
    return;
  }

  const item = state.beadCategories.find((category) => String(category.id) === String(id));
  if (!item) {
    return;
  }

  if (!isDraftCategory(item)) {
    await request(`/api/admin/bead-categories/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
  }

  state.beadCategories = state.beadCategories.filter((category) => String(category.id) !== String(id));
  renderBeadCategories();
  renderBeadConfigs();
  renderContainers();
  showToast(t('categoryDeleted'));
}

/**
 * 功能：渲染容器管理列表。
 */
function renderContainers() {
  if (!Array.isArray(state.containers) || state.containers.length === 0) {
    elements.containerTableBody.innerHTML = `<tr><td colspan="5" class="empty-cell">暂无容器数据</td></tr>`;
    return;
  }

  elements.containerTableBody.innerHTML = state.containers.map((item, index) => {
    const currentId = String(item.id);
    const isDraft = String(currentId).startsWith('draft_');
    return `
      <tr data-container-id="${escapeHtml(currentId)}">
        <td>${index + 1}</td>
        <td>
          <label class="form-item">
            <input class="text-input" data-container-id="${escapeHtml(currentId)}" data-field="name" value="${escapeHtml(item.name || '')}" placeholder="容器名称" />
          </label>
        </td>
        <td>
          <div class="bead-upload-inline">
            <img class="bead-preview" data-container-preview="${escapeHtml(currentId)}" src="${escapeHtml(item.imageUrl || '')}" alt="${escapeHtml(item.name || '')}" />
            <label class="form-item bead-upload-input">
              <input class="text-input" type="file" accept="image/*" data-container-id="${escapeHtml(currentId)}" data-file-field="imageUpload" />
            </label>
          </div>
        </td>
        <td class="text-zen-text-muted">${escapeHtml(formatDateTime(item.updatedAt))}</td>
        <td>
          <div class="table-actions">
            <button type="button" class="table-btn" data-action="save-container" data-id="${escapeHtml(currentId)}">保存</button>
            <button type="button" class="table-btn danger" data-action="delete-container" data-id="${escapeHtml(currentId)}">删除</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

/**
 * 功能：新增一行空白容器草稿。
 */
function addContainerRow() {
  const newRow = {
    id: `draft_${Date.now()}`,
    name: '',
    imageUrl: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  state.containers.push(newRow);
  renderContainers();
}

/**
 * 功能：保存容器配置。
 */
async function saveContainer(id) {
  const row = document.querySelector(`tr[data-container-id="${escapeHtml(id)}"]`);
  if (!row) return;

  const nameInput = row.querySelector('input[data-field="name"]');
  const previewImg = row.querySelector(`img[data-container-preview="${escapeHtml(id)}"]`);
  const name = (nameInput.value || '').trim();
  const imageUrl = previewImg.src;

  if (!name) {
    showToast('容器名称不能为空');
    return;
  }
  if (!imageUrl || !imageUrl.startsWith('http')) {
    showToast('请先上传容器图片');
    return;
  }

  const payload = { name, imageUrl };
  const isDraft = String(id).startsWith('draft_');

  try {
    if (isDraft) {
      const result = await request('/api/admin/containers', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      const index = state.containers.findIndex(c => String(c.id) === String(id));
      if (index !== -1) {
        state.containers[index] = result;
      }
    } else {
      const result = await request(`/api/admin/containers/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      const index = state.containers.findIndex(c => String(c.id) === String(id));
      if (index !== -1) {
        state.containers[index] = result;
      }
    }
    renderContainers();
    showToast('容器已保存');
  } catch (error) {
    showToast(error.message || '容器保存失败');
  }
}

/**
 * 功能：删除容器。
 */
async function deleteContainer(id) {
  if (!window.confirm('确认删除这个容器吗？')) {
    return;
  }

  const isDraft = String(id).startsWith('draft_');
  try {
    if (!isDraft) {
      await request(`/api/admin/containers/${encodeURIComponent(id)}`, {
        method: 'DELETE'
      });
    }
    state.containers = state.containers.filter(c => String(c.id) !== String(id));
    renderContainers();
    showToast('容器已删除');
  } catch (error) {
    showToast(error.message || '容器删除失败');
  }
}

/**
 * 功能：处理容器图片上传
 */
async function uploadContainerImage(id, file) {
  if (!file) return;

  try {
    const formData = new FormData();
    formData.append('file', file, file.name || 'container.png');

    const result = await request('/api/admin/containers/upload', {
      method: 'POST',
      body: formData
    });

    const url = result.imageUrl || result.url || result.data?.url;
    if (!url) {
      throw new Error('未返回图片地址');
    }

    const previewImg = document.querySelector(`img[data-container-preview="${escapeHtml(id)}"]`);
    if (previewImg) {
      previewImg.src = url;
    }

    const container = state.containers.find(c => String(c.id) === String(id));
    if (container) {
      container.imageUrl = url;
    }

    showToast('图片上传成功');
  } catch (error) {
    showToast(error.message || '图片上传失败');
  }
}

/**
 * 功能：判断当前客服行是否为前端未落库的草稿。
 * 参数：id string|number，客服主键或草稿标识。
 * 返回：boolean，草稿返回 true。
 */
function isDraftCustomerService(id) {
  return String(id).startsWith('draft_');
}

/**
 * 功能：渲染客服管理列表。
 * 参数：无。
 * 返回：void，仅更新客服管理表格内容。
 */
function renderCustomerServices() {
  if (!Array.isArray(state.customerServices) || state.customerServices.length === 0) {
    elements.customerServiceTableBody.innerHTML = `<tr><td colspan="5" class="empty-cell">${escapeHtml(t('customerServiceEmpty'))}</td></tr>`;
    return;
  }

  elements.customerServiceTableBody.innerHTML = state.customerServices.map((item, index) => {
    const currentId = String(item.id);
    return `
      <tr data-customer-service-id="${escapeHtml(currentId)}">
        <td>${index + 1}</td>
        <td>
          <label class="form-item">
            <input class="text-input" data-customer-service-id="${escapeHtml(currentId)}" data-field="name" value="${escapeHtml(item.name || '')}" placeholder="客服名称" />
          </label>
        </td>
        <td>
          <div class="bead-upload-inline">
            <img class="bead-preview" data-customer-service-preview="${escapeHtml(currentId)}" src="${escapeHtml(item.qrCodeUrl || '')}" alt="${escapeHtml(item.name || '')}" />
            <label class="form-item bead-upload-input">
              <input class="text-input" type="file" accept="image/*" data-customer-service-id="${escapeHtml(currentId)}" data-file-field="qrCodeUpload" />
            </label>
          </div>
        </td>
        <td class="text-zen-text-muted">${escapeHtml(formatDateTime(item.updatedAt))}</td>
        <td>
          <div class="table-actions">
            <button type="button" class="table-btn" data-action="save-customer-service" data-id="${escapeHtml(currentId)}">保存</button>
            <button type="button" class="table-btn danger" data-action="delete-customer-service" data-id="${escapeHtml(currentId)}">删除</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

/**
 * 功能：新增一行空白客服草稿。
 * 参数：无。
 * 返回：void，仅更新本地客服列表并重新渲染。
 */
function addCustomerServiceRow() {
  const now = new Date().toISOString();
  state.customerServices.push({
    id: `draft_${Date.now()}`,
    name: '',
    qrCodeUrl: '',
    createdAt: now,
    updatedAt: now
  });
  renderCustomerServices();
}

/**
 * 功能：保存客服配置。
 * 参数：id string|number，客服主键或草稿标识。
 * 返回：Promise<void>，保存完成后 resolve。
 */
async function saveCustomerService(id) {
  const item = state.customerServices.find((customerService) => String(customerService.id) === String(id));
  if (!item) {
    return;
  }

  const name = String(item.name || '').trim();
  const qrCodeUrl = String(item.qrCodeUrl || '').trim();
  if (!name) {
    showToast(t('customerServiceNameRequired'));
    return;
  }
  if (!qrCodeUrl) {
    showToast(t('customerServiceQrRequired'));
    return;
  }

  const payload = { name, qrCodeUrl };
  const result = isDraftCustomerService(id)
    ? await request('/api/admin/customer-services', {
      method: 'POST',
      body: JSON.stringify(payload)
    })
    : await request(`/api/admin/customer-services/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    });

  const index = state.customerServices.findIndex((customerService) => String(customerService.id) === String(id));
  if (index !== -1) {
    state.customerServices[index] = result;
  }
  renderCustomerServices();
  showToast(t('customerServiceSaved'));
}

/**
 * 功能：删除客服配置。
 * 参数：id string|number，客服主键或草稿标识。
 * 返回：Promise<void>，删除完成后 resolve。
 */
async function deleteCustomerService(id) {
  if (!window.confirm(t('customerServiceDeleteConfirm'))) {
    return;
  }

  if (!isDraftCustomerService(id)) {
    await request(`/api/admin/customer-services/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
  }

  state.customerServices = state.customerServices.filter((customerService) => String(customerService.id) !== String(id));
  renderCustomerServices();
  showToast(t('customerServiceDeleted'));
}

/**
 * 功能：上传客服二维码图片并更新当前行预览。
 * 参数：id string|number，客服主键或草稿标识；file File，二维码图片文件。
 * 返回：Promise<void>，上传完成后 resolve。
 */
async function uploadCustomerServiceQrCode(id, file) {
  if (!file) {
    return;
  }

  const formData = new FormData();
  formData.append('file', file, file.name || 'qr-code.png');
  const result = await request('/api/admin/customer-services/upload', {
    method: 'POST',
    body: formData
  });
  const url = result.imageUrl || '';
  const item = state.customerServices.find((customerService) => String(customerService.id) === String(id));
  if (item) {
    item.qrCodeUrl = url;
  }
  renderCustomerServices();
  showToast(t('customerServiceImageUploaded'));
}

/**
 * 功能：根据教程响应或空值构建当前编辑中的教程草稿状态。
 * 参数：tutorial object|null，教程响应对象。
 * 返回：object，前端编辑态教程对象。
 */
function buildCurrentTutorialDraft(tutorial) {
  const source = tutorial || {};
  return {
    id: source.id ?? '',
    title: source.title || '',
    status: source.status || 'DRAFT',
    coverImageUrl: source.coverImageUrl || '',
    contentHtml: source.contentHtml || '',
    contentPreview: source.contentPreview || '',
    images: Array.isArray(source.images) ? source.images.map((item, index) => ({
      sortOrder: Number(item?.sortOrder ?? index),
      fileName: item?.fileName || '',
      imageUrl: item?.imageUrl || '',
      fileSize: Number(item?.fileSize || 0),
      contentType: item?.contentType || '',
      selected: false
    })) : []
  };
}

/**
 * 功能：对教程正文预览执行轻量安全清洗，移除脚本和危险属性。
 * 参数：html string，原始 HTML。
 * 返回：string，可安全展示的预览 HTML。
 */
function sanitizeTutorialPreviewHtml(html) {
  const template = document.createElement('template');
  template.innerHTML = String(html || '');
  template.content.querySelectorAll('script, style, iframe, object, embed').forEach((node) => node.remove());
  template.content.querySelectorAll('*').forEach((node) => {
    Array.from(node.attributes).forEach((attribute) => {
      const name = String(attribute.name || '').toLowerCase();
      const value = String(attribute.value || '').trim().toLowerCase();
      if (name.startsWith('on')) {
        node.removeAttribute(attribute.name);
        return;
      }
      if ((name === 'href' || name === 'src') && value.startsWith('javascript:')) {
        node.removeAttribute(attribute.name);
      }
    });
  });
  return template.innerHTML;
}

/**
 * 功能：按当前编辑态教程刷新富文本实时预览。
 * 参数：无。
 * 返回：void，仅更新预览区域。
 */
function renderTutorialPreview() {
  const previewHtml = sanitizeTutorialPreviewHtml(state.currentTutorial?.contentHtml || '');
  elements.tutorialPreview.innerHTML = previewHtml;
  if (!previewHtml.trim()) {
    elements.tutorialPreview.innerHTML = '';
  }
}

/**
 * 功能：初始化 Quill 富文本编辑器并设置图片上传处理器。
 * 参数：无。
 * 返回：void，仅完成编辑器初始化。
 */
function initTutorialQuill() {
  if (state.tutorialQuill) return;

  const toolbarOptions = [
    ['bold', 'italic', 'underline', 'strike'],
    ['blockquote', 'code-block'],
    [{ 'header': 1 }, { 'header': 2 }],
    [{ 'list': 'ordered'}, { 'list': 'bullet' }],
    [{ 'script': 'sub'}, { 'script': 'super' }],
    [{ 'indent': '-1'}, { 'indent': '+1' }],
    [{ 'direction': 'rtl' }],
    [{ 'size': ['small', false, 'large', 'huge'] }],
    [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
    [{ 'color': [] }, { 'background': [] }],
    [{ 'font': [] }],
    [{ 'align': [] }],
    ['clean'],
    ['link', 'image']
  ];

  state.tutorialQuill = new Quill(elements.tutorialQuillContainer, {
    theme: 'snow',
    modules: {
      toolbar: toolbarOptions
    },
    placeholder: '请在此输入教程内容...'
  });

  // 图片上传逻辑
  const toolbar = state.tutorialQuill.getModule('toolbar');
  toolbar.addHandler('image', () => {
    const input = document.createElement('input');
    input.setAttribute('type', 'file');
    input.setAttribute('accept', 'image/jpeg,image/png,image/webp');
    input.click();

    input.onchange = async () => {
      const file = input.files[0];
      if (!file) return;
      try {
        const compressedFile = await compressTutorialImage(file);
        const formData = new FormData();
        formData.append('files', compressedFile, compressedFile.name);
        
        const result = await request('/api/admin/tutorials/upload-images', {
          method: 'POST',
          body: formData
        });
        
        const range = state.tutorialQuill.getSelection();
        const uploadedItem = result.items[0];
        if (uploadedItem?.imageUrl) {
          const index = range ? range.index : state.tutorialQuill.getLength();
          state.tutorialQuill.insertEmbed(index, 'image', uploadedItem.imageUrl);
          
          // 同时同步到状态中的图片列表，确保保存时后端能记录这些资源
          if (!state.currentTutorial.images) state.currentTutorial.images = [];
          state.currentTutorial.images.push({
            sortOrder: state.currentTutorial.images.length,
            fileName: uploadedItem.fileName || '',
            imageUrl: uploadedItem.imageUrl || '',
            fileSize: Number(uploadedItem.fileSize || 0),
            contentType: uploadedItem.contentType || ''
          });
          syncTutorialEditorState();
        }
      } catch (error) {
        showToast(error.message || '图片插入失败');
      }
    };
  });

  state.tutorialQuill.on('text-change', () => {
    syncTutorialEditorState();
  });
}

/**
 * 功能：将当前编辑态教程数据回填到表单控件。
 * 参数：无。
 * 返回：void，仅更新教程编辑器控件显示。
 */
function renderTutorialEditorForm() {
  const tutorial = state.currentTutorial || buildCurrentTutorialDraft(null);
  elements.tutorialTitle.value = tutorial.title || '';
  elements.tutorialStatus.value = tutorial.status || 'DRAFT';
  
  if (state.tutorialQuill) {
    state.tutorialQuill.root.innerHTML = tutorial.contentHtml || '';
    elements.tutorialTextarea.value = tutorial.contentHtml || '';
  }
  
  renderTutorialPreview();
}

/**
 * 功能：渲染后台教程列表侧栏。
 * 参数：无。
 * 返回：void，仅更新教程列表区域。
 */
function renderTutorialList() {
  const tutorials = Array.isArray(state.tutorials) ? state.tutorials : [];
  elements.tutorialListCount.textContent = `${tutorials.length} 条`;
  if (!tutorials.length) {
    elements.tutorialList.innerHTML = `<div class="empty-cell">${escapeHtml(t('tutorialEmpty'))}</div>`;
    return;
  }
  elements.tutorialList.innerHTML = tutorials.map((item) => {
    const isActive = String(item.id || '') === String(state.currentTutorial?.id || '');
    const statusClass = String(item.status || 'DRAFT').toLowerCase() === 'published' ? 'published' : 'draft';
    const statusLabel = statusClass === 'published' ? t('tutorialPublished') : t('tutorialDraft');
    return `
      <div class="tutorial-list-item ${isActive ? 'is-active' : ''}" data-tutorial-id="${escapeHtml(String(item.id || ''))}">
        <div class="tutorial-list-meta">
          <span class="tutorial-status-badge ${statusClass}">${escapeHtml(statusLabel)}</span>
          <span class="category-tag">${escapeHtml(formatDateTime(item.updatedAt))}</span>
        </div>
        <h5>${escapeHtml(item.title || '未命名教程')}</h5>
        <p>${escapeHtml(item.contentPreview || '--')}</p>
        <div class="table-actions">
          <button type="button" class="table-btn" data-action="select-tutorial" data-id="${escapeHtml(String(item.id || ''))}">编辑</button>
          <button type="button" class="table-btn danger" data-action="delete-tutorial" data-id="${escapeHtml(String(item.id || ''))}">删除</button>
        </div>
      </div>
    `;
  }).join('');
}

/**
 * 功能：按字节大小格式化文件体积。
 * 参数：size number，文件字节数。
 * 返回：string，格式化后的大小文本。
 */
function formatFileSize(size) {
  const numericSize = Number(size || 0);
  if (numericSize >= 1024 * 1024) {
    return `${(numericSize / 1024 / 1024).toFixed(2)} MB`;
  }
  if (numericSize >= 1024) {
    return `${(numericSize / 1024).toFixed(1)} KB`;
  }
  return `${numericSize} B`;
}

/**
 * 功能：统一渲染教程管理器的列表、编辑区和图片库。
 * 参数：无。
 * 返回：void，仅更新教程管理视图。
 */
function renderTutorialManager() {
  if (!state.currentTutorial) {
    state.currentTutorial = buildCurrentTutorialDraft(state.tutorials[0] || null);
  }
  initTutorialQuill();
  renderTutorialList();
  renderTutorialEditorForm();
}

/**
 * 功能：将当前富文本编辑器内容同步回教程状态，并刷新预览。
 * 参数：无。
 * 返回：void，仅更新当前教程状态。
 */
function syncTutorialEditorState() {
  if (!state.currentTutorial) {
    state.currentTutorial = buildCurrentTutorialDraft(null);
  }
  state.currentTutorial.title = elements.tutorialTitle.value.trim();
  state.currentTutorial.status = elements.tutorialStatus.value || 'DRAFT';
  
  if (state.tutorialQuill) {
    const content = state.tutorialQuill.root.innerHTML;
    state.currentTutorial.contentHtml = content;
    elements.tutorialTextarea.value = content;
  }
  
  renderTutorialPreview();
}

/**
 * 功能：创建新的教程草稿并切换到编辑态。
 * 参数：无。
 * 返回：void，仅重置当前教程编辑状态。
 */
function createNewTutorialDraft() {
  state.currentTutorial = buildCurrentTutorialDraft(null);
  renderTutorialManager();
}

/**
 * 功能：按编号切换当前编辑中的教程。
 * 参数：id string|number，教程编号。
 * 返回：void，仅更新当前教程状态与页面显示。
 */
function selectTutorial(id) {
  const tutorial = state.tutorials.find((item) => String(item.id) === String(id));
  if (!tutorial) {
    return;
  }
  state.currentTutorial = buildCurrentTutorialDraft(tutorial);
  renderTutorialManager();
}

/**
 * 功能：校验教程图片文件类型与大小。
 * 参数：file File，待上传图片文件。
 * 返回：void，校验失败时抛出错误。
 */
function validateTutorialImageFile(file) {
  if (!file) {
    throw new Error(t('tutorialImageTypeInvalid'));
  }
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes((file.type || '').toLowerCase())) {
    throw new Error(t('tutorialImageTypeInvalid'));
  }
  if (file.size > 8 * 1024 * 1024) {
    throw new Error(t('tutorialImageTooLarge'));
  }
}

/**
 * 功能：将本地教程图片压缩为更适合上传的尺寸。
 * 参数：file File，原始图片文件。
 * 返回：Promise<File>，压缩后的文件对象。
 */
async function compressTutorialImage(file) {
  validateTutorialImageFile(file);
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('图片读取失败'));
    reader.readAsDataURL(file);
  });
  const image = await new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('图片解析失败'));
    img.src = dataUrl;
  });
  const maxSide = 1600;
  const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
  const width = Math.max(1, Math.round(image.width * scale));
  const height = Math.max(1, Math.round(image.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  context.drawImage(image, 0, 0, width, height);
  const outputType = file.type === 'image/webp' ? 'image/webp' : (file.type === 'image/png' ? 'image/png' : 'image/jpeg');
  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob((result) => {
      if (!result) {
        reject(new Error('图片压缩失败'));
        return;
      }
      resolve(result);
    }, outputType, 0.82);
  });
  return new File([blob], file.name, { type: outputType });
}

/**
 * 功能：构建教程保存请求体。
 * 参数：无。
 * 返回：object，教程保存请求体。
 */
function buildTutorialPayload() {
  syncTutorialEditorState();
  const tutorial = state.currentTutorial || buildCurrentTutorialDraft(null);
  if (!tutorial.title.trim()) {
    throw new Error(t('tutorialTitleRequired'));
  }
  return {
    title: tutorial.title.trim(),
    status: tutorial.status || 'DRAFT',
    coverImageUrl: tutorial.coverImageUrl || '',
    contentHtml: tutorial.contentHtml || '',
    images: tutorial.images.map((item, index) => ({
      sortOrder: index,
      fileName: item.fileName || '',
      imageUrl: item.imageUrl || '',
      fileSize: Number(item.fileSize || 0),
      contentType: item.contentType || ''
    }))
  };
}

/**
 * 功能：保存当前教程到后台，并刷新列表。
 * 参数：无。
 * 返回：Promise<void>，保存完成后 resolve。
 */
async function saveTutorial() {
  const payload = buildTutorialPayload();
  const method = state.currentTutorial?.id ? 'PUT' : 'POST';
  const path = state.currentTutorial?.id
    ? `/api/admin/tutorials/${encodeURIComponent(state.currentTutorial.id)}`
    : '/api/admin/tutorials';
  const result = await request(path, {
    method,
    body: JSON.stringify(payload)
  });
  const index = state.tutorials.findIndex((item) => String(item.id) === String(result.id));
  if (index >= 0) {
    state.tutorials[index] = result;
  } else {
    state.tutorials.unshift(result);
  }
  state.tutorials.sort((left, right) => String(right.updatedAt || '').localeCompare(String(left.updatedAt || '')));
  state.currentTutorial = buildCurrentTutorialDraft(result);
  renderTutorialManager();
  showToast(t('tutorialSaved'));
}

/**
 * 功能：删除指定教程并刷新当前编辑态。
 * 参数：id string|number，教程编号。
 * 返回：Promise<void>，删除完成后 resolve。
 */
async function deleteTutorial(id) {
  if (!window.confirm(t('tutorialDeleteConfirm'))) {
    return;
  }
  await request(`/api/admin/tutorials/${encodeURIComponent(id)}`, {
    method: 'DELETE'
  });
  state.tutorials = state.tutorials.filter((item) => String(item.id) !== String(id));
  if (String(state.currentTutorial?.id || '') === String(id)) {
    state.currentTutorial = buildCurrentTutorialDraft(state.tutorials[0] || null);
  }
  renderTutorialManager();
  showToast(t('tutorialDeleted'));
}

/**
 * 功能：渲染用户列表。
 */
function renderUsers() {
  if (!state.users || state.users.length === 0) {
    elements.userTableBody.innerHTML = `<tr><td colspan="7" class="empty-cell">暂无用户数据</td></tr>`;
    elements.userPagination.innerHTML = '';
    return;
  }

  elements.userTableBody.innerHTML = state.users.map((user) => {
    const avatarUrl = user.avatarUrl || '/admin/default-avatar.png';
    return `
      <tr data-user-id="${escapeHtml(user.id)}">
        <td><input type="checkbox" class="user-checkbox" value="${escapeHtml(user.id)}" /></td>
        <td>${escapeHtml(user.id)}</td>
        <td><img src="${escapeHtml(avatarUrl)}" alt="avatar" style="width:32px;height:32px;border-radius:50%;object-fit:cover;"></td>
        <td>${escapeHtml(user.username)}</td>
        <td>${escapeHtml(user.nickname || '--')}</td>
        <td class="text-zen-text-muted">${escapeHtml(formatDateTime(user.createdAt))}</td>
        <td>
          <div class="table-actions">
            <button type="button" class="table-btn" data-action="edit-user" data-id="${escapeHtml(user.id)}">编辑</button>
            <button type="button" class="table-btn danger" data-action="delete-user" data-id="${escapeHtml(user.id)}">删除</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');

  // 渲染分页
  const { current, totalPages } = state.userPage;
  let paginationHtml = '';
  if (totalPages > 1) {
    paginationHtml += `<button class="ghost-btn" ${current === 0 ? 'disabled' : ''} data-action="page-user" data-page="${current - 1}">上一页</button>`;
    paginationHtml += `<span> 第 ${current + 1} / ${totalPages} 页 </span>`;
    paginationHtml += `<button class="ghost-btn" ${current === totalPages - 1 ? 'disabled' : ''} data-action="page-user" data-page="${current + 1}">下一页</button>`;
  }
  elements.userPagination.innerHTML = paginationHtml;
  
  // 更新全选框和批量删除按钮状态
  updateUserBatchActions();
}

/**
 * 功能：更新批量删除按钮和全选框状态
 */
function updateUserBatchActions() {
  const checkboxes = document.querySelectorAll('.user-checkbox');
  const checked = document.querySelectorAll('.user-checkbox:checked');
  elements.userSelectAll.checked = checkboxes.length > 0 && checkboxes.length === checked.length;
  elements.btnBatchDeleteUsers.style.display = checked.length > 0 ? 'inline-block' : 'none';
}

/**
 * 功能：重新加载用户数据
 */
async function reloadUsers() {
  try {
    const result = await request(`/api/admin/users?page=${state.userPage.current}&size=${state.userPage.size}&username=${encodeURIComponent(state.userSearchKeyword)}`);
    if (result && result.content) {
      state.users = result.content;
      state.userPage.totalPages = result.totalPages;
      state.userPage.totalElements = result.totalElements;
      renderUsers();
    }
  } catch (error) {
    showToast('加载用户数据失败');
  }
}

/**
 * 功能：打开用户编辑弹窗
 */
function openUserModal(id) {
  const user = state.users.find(u => String(u.id) === String(id));
  if (!user) return;
  
  elements.userId.value = user.id;
  elements.userUsername.value = user.username || '';
  elements.userNickname.value = user.nickname || '';
  elements.userAvatarUpload.value = '';
  
  if (user.avatarUrl) {
    elements.userAvatarPreview.src = user.avatarUrl;
    elements.userAvatarPreview.style.display = 'block';
  } else {
    elements.userAvatarPreview.src = '';
    elements.userAvatarPreview.style.display = 'none';
  }
  
  elements.userModal.classList.add('is-visible');
}

/**
 * 功能：关闭用户编辑弹窗
 */
function closeUserModal() {
  elements.userModal.classList.remove('is-visible');
  elements.userForm.reset();
}

/**
 * 功能：保存用户信息（包含头像）
 */
async function saveUser() {
  const id = elements.userId.value;
  const nickname = elements.userNickname.value.trim();
  const fileInput = elements.userAvatarUpload;
  const file = fileInput.files && fileInput.files[0];
  
  const formData = new FormData();
  formData.append('request', new Blob([JSON.stringify({ nickname })], { type: 'application/json' }));
  
  if (file) {
    // 验证文件
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      showToast('仅支持 JPG/PNG/WebP 格式');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      showToast('头像文件不能超过 2MB');
      return;
    }
    formData.append('avatar', file);
  }

  try {
    const result = await request(`/api/admin/users/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: formData
    });
    
    // 更新本地状态
    const index = state.users.findIndex(u => String(u.id) === String(id));
    if (index !== -1) {
      state.users[index] = result;
      renderUsers();
    }
    
    closeUserModal();
    showToast('用户信息已保存');
  } catch (error) {
    showToast(error.message || '保存失败');
  }
}

/**
 * 功能：删除用户
 */
async function deleteUser(id) {
  if (!window.confirm('确认删除该用户吗？')) {
    return;
  }
  try {
    await request(`/api/admin/users/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
    showToast('用户已删除');
    reloadUsers();
  } catch (error) {
    showToast(error.message || '删除失败');
  }
}

/**
 * 功能：批量删除用户
 */
async function batchDeleteUsers() {
  const checked = Array.from(document.querySelectorAll('.user-checkbox:checked')).map(cb => Number(cb.value));
  if (checked.length === 0) return;
  
  if (!window.confirm(`确认删除选中的 ${checked.length} 个用户吗？`)) {
    return;
  }
  
  try {
    await request('/api/admin/users/batch-delete', {
      method: 'POST',
      body: JSON.stringify(checked)
    });
    showToast('批量删除成功');
    elements.userSelectAll.checked = false;
    reloadUsers();
  } catch (error) {
    showToast(error.message || '批量删除失败');
  }
}

/**
 * 功能：初始化管理后台页面事件。
 */
function bindEvents() {
  elements.loginForm.addEventListener('submit', handleLogin);
  elements.languageSwitcher.value = state.currentLang;
  elements.languageSwitcher.addEventListener('change', () => {
    state.currentLang = elements.languageSwitcher.value || 'zh';
    window.localStorage.setItem('zhuzi-admin-lang', state.currentLang);
    switchView(state.currentView);
    renderDashboard();
    renderDesigns();
    renderCatalog();
    renderBeadCategories();
    renderBeadConfigs();
    renderContainers();
    renderCustomerServices();
    renderTutorialManager();
  });
  elements.logoutButton.addEventListener('click', handleLogout);
  elements.logoutButton.addEventListener('click', handleLogout);
  elements.refreshButton.addEventListener('click', async () => {
    try {
      await loadAdminData();
      showToast(t('refreshSuccess'));
    } catch (error) {
      showToast(error.message || t('refreshFailed'));
    }
  });
  elements.designSearchInput.addEventListener('input', renderDesigns);
  elements.addCatalogRowButton.addEventListener('click', () => {
    state.catalog.unshift({
      code: '',
      name: '',
      aliases: [],
      unitPriceYuan: 0,
      enabled: true
    });
    renderCatalog();
  });
  elements.addBeadConfigButton.addEventListener('click', addDraftBeadConfig);
  elements.addBeadTypeButton.addEventListener('click', () => {
    addDraftBeadCategory('TYPE');
  });
  elements.addBeadColorButton.addEventListener('click', () => {
    addDraftBeadCategory('COLOR');
  });
  elements.addTutorialButton.addEventListener('click', createNewTutorialDraft);
  elements.saveTutorialButton.addEventListener('click', () => {
    saveTutorial().catch((error) => {
      showToast(error.message || '教程保存失败');
    });
  });
  elements.saveCatalogButton.addEventListener('click', async () => {
    try {
      await saveCatalog();
    } catch (error) {
      showToast(error.message || t('catalogSaveFailed'));
    }
  });
  elements.closeDetailButton.addEventListener('click', closeDetail);
  elements.detailModal.addEventListener('click', (event) => {
    if (event.target === elements.detailModal) {
      closeDetail();
    }
  });

  // 用户管理相关事件绑定
  let userSearchTimer;
  elements.userSearchKeyword.addEventListener('input', (e) => {
    clearTimeout(userSearchTimer);
    userSearchTimer = setTimeout(() => {
      state.userSearchKeyword = e.target.value;
      state.userPage.current = 0; // 重置到第一页
      reloadUsers();
    }, 500);
  });

  elements.userSelectAll.addEventListener('change', (e) => {
    const checked = e.target.checked;
    document.querySelectorAll('.user-checkbox').forEach(cb => {
      cb.checked = checked;
    });
    updateUserBatchActions();
  });

  elements.userTableBody.addEventListener('change', (e) => {
    if (e.target.classList.contains('user-checkbox')) {
      updateUserBatchActions();
    }
  });

  elements.userTableBody.addEventListener('click', (e) => {
    const button = e.target.closest('[data-action]');
    if (!button) return;

    const { action, id } = button.dataset;
    if (action === 'edit-user') {
      openUserModal(id);
    } else if (action === 'delete-user') {
      deleteUser(id);
    }
  });

  elements.userPagination.addEventListener('click', (e) => {
    const button = e.target.closest('[data-action="page-user"]');
    if (!button || button.disabled) return;
    state.userPage.current = Number(button.dataset.page);
    reloadUsers();
  });

  elements.btnBatchDeleteUsers.addEventListener('click', batchDeleteUsers);
  elements.btnUserCancel.addEventListener('click', closeUserModal);
  elements.btnUserSave.addEventListener('click', saveUser);
  elements.userAvatarUpload.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        elements.userAvatarPreview.src = e.target.result;
        elements.userAvatarPreview.style.display = 'block';
      };
      reader.readAsDataURL(file);
    }
  });

  document.querySelectorAll('.menu-item').forEach((button) => {
    button.addEventListener('click', () => {
      switchView(button.dataset.view);
    });
  });

  elements.designTableBody.addEventListener('click', (event) => {
    const actionButton = event.target.closest('[data-action]');
    if (!actionButton) {
      return;
    }
    const action = actionButton.dataset.action;
    const id = actionButton.dataset.id;
    const record = state.designs.find((item) => item.id === id);
    if (action === 'view-design' && record) {
      openDetail(record);
      return;
    }
    if (action === 'delete-design' && id) {
      deleteDesign(id).catch((error) => showToast(error.message || '删除失败'));
    }
  });

  elements.catalogTableBody.addEventListener('input', (event) => {
    const input = event.target;
    const index = Number(input.dataset.index);
    const field = input.dataset.field;
    if (!Number.isInteger(index) || !state.catalog[index] || !field) {
      return;
    }

    if (field === 'aliases') {
      state.catalog[index].aliases = input.value.split(/[、,，]/).map((item) => item.trim()).filter(Boolean);
      return;
    }

    if (field === 'unitPriceYuan') {
      state.catalog[index].unitPriceYuan = Number(input.value || 0);
      return;
    }

    state.catalog[index][field] = input.value;
  });

  elements.catalogTableBody.addEventListener('change', (event) => {
    const input = event.target;
    const index = Number(input.dataset.index);
    const field = input.dataset.field;
    if (!Number.isInteger(index) || !state.catalog[index] || !field) {
      return;
    }

    if (field === 'enabled') {
      state.catalog[index].enabled = input.checked;
    }
  });

  elements.catalogTableBody.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action="remove-catalog-row"]');
    if (!button) {
      return;
    }

    const index = Number(button.dataset.index);
    if (!Number.isInteger(index)) {
      return;
    }
    state.catalog.splice(index, 1);
    renderCatalog();
  });

  elements.beadConfigGrid.addEventListener('input', (event) => {
    const input = event.target;
    const id = input.dataset.beadId;
    const field = input.dataset.field;
    const item = state.beadConfigs.find((config) => String(config.id) === String(id));
    if (!item || !field) {
      return;
    }

    if (field === 'size' || field === 'slotId' || field === 'price' || field === 'sequence') {
      item[field] = Number(input.value || 0);
    } else {
      item[field] = input.value;
    }
  });

  elements.beadConfigGrid.addEventListener('change', (event) => {
    const input = event.target;
    if (input.dataset.fileField === 'imageUpload') {
      const id = input.dataset.beadId;
      const file = input.files && input.files[0];
      if (!file) {
        return;
      }
      uploadBeadImage(id, file).catch((error) => {
        showToast(error.message || '图片上传失败');
      }).finally(() => {
        input.value = '';
      });
      return;
    }

    const id = input.dataset.beadId;
    const field = input.dataset.field;
    const item = state.beadConfigs.find((config) => String(config.id) === String(id));
    if (!item || !field) {
      return;
    }
    item[field] = field === 'size' || field === 'slotId' || field === 'price' || field === 'sequence'
      ? Number(input.value || 0)
      : input.value;
  });

  elements.beadConfigGrid.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) {
      return;
    }

    const { action, id } = button.dataset;
    if (action === 'save-bead-config') {
      saveBeadConfig(id).catch((error) => {
        showToast(error.message || '保存珠子配置失败');
      });
      return;
    }
    if (action === 'delete-bead-config') {
      deleteBeadConfig(id).catch((error) => {
        showToast(error.message || '删除珠子配置失败');
      });
    }
  });

  elements.addContainerButton.addEventListener('click', addContainerRow);
  elements.addCustomerServiceButton.addEventListener('click', addCustomerServiceRow);
  elements.tutorialTitle.addEventListener('input', syncTutorialEditorState);
  elements.tutorialStatus.addEventListener('change', syncTutorialEditorState);
  elements.tutorialList.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (button) {
      const { action, id } = button.dataset;
      if (action === 'select-tutorial') {
        selectTutorial(id);
        return;
      }
      if (action === 'delete-tutorial') {
        deleteTutorial(id).catch((error) => {
          showToast(error.message || '教程删除失败');
        });
        return;
      }
    }
    const item = event.target.closest('[data-tutorial-id]');
    if (item) {
      selectTutorial(item.dataset.tutorialId);
    }
  });

  elements.containerTableBody.addEventListener('change', (event) => {
    const input = event.target;
    if (input.dataset.fileField === 'imageUpload') {
      const id = input.dataset.containerId;
      const file = input.files && input.files[0];
      if (!file) return;
      uploadContainerImage(id, file).catch(error => {
        showToast(error.message || '图片上传失败');
      }).finally(() => {
        input.value = '';
      });
    }
  });

  elements.containerTableBody.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;

    const { action, id } = button.dataset;
    if (action === 'save-container') {
      saveContainer(id);
    } else if (action === 'delete-container') {
      deleteContainer(id);
    }
  });

  elements.customerServiceTableBody.addEventListener('input', (event) => {
    const input = event.target;
    const id = input.dataset.customerServiceId;
    const field = input.dataset.field;
    if (!id || !field) {
      return;
    }
    const item = state.customerServices.find((customerService) => String(customerService.id) === String(id));
    if (!item) {
      return;
    }
    item[field] = input.value;
  });

  elements.customerServiceTableBody.addEventListener('change', (event) => {
    const input = event.target;
    if (input.dataset.fileField === 'qrCodeUpload') {
      const id = input.dataset.customerServiceId;
      const file = input.files && input.files[0];
      if (!file) {
        return;
      }
      uploadCustomerServiceQrCode(id, file).catch((error) => {
        showToast(error.message || '二维码上传失败');
      }).finally(() => {
        input.value = '';
      });
    }
  });

  elements.customerServiceTableBody.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) {
      return;
    }

    const { action, id } = button.dataset;
    if (action === 'save-customer-service') {
      saveCustomerService(id).catch((error) => {
        showToast(error.message || '客服保存失败');
      });
      return;
    }
    if (action === 'delete-customer-service') {
      deleteCustomerService(id).catch((error) => {
        showToast(error.message || '客服删除失败');
      });
    }
  });

  [elements.beadTypeTableBody, elements.beadColorTableBody].forEach((tableBody) => {
    tableBody.addEventListener('input', (event) => {
      const input = event.target;
      const id = input.dataset.id;
      const field = input.dataset.field;
      const item = state.beadCategories.find((category) => String(category.id) === String(id));
      if (!item || !field) {
        return;
      }

      if (field === 'sortOrder') {
        item.sortOrder = Number(input.value || 0);
        return;
      }
      item[field] = input.value;
    });

    tableBody.addEventListener('change', (event) => {
      const input = event.target;
      const id = input.dataset.id;
      const field = input.dataset.field;
      const item = state.beadCategories.find((category) => String(category.id) === String(id));
      if (!item || !field) {
        return;
      }
      if (field === 'enabled') {
        item.enabled = input.checked;
      }
    });

    tableBody.addEventListener('click', (event) => {
      const actionButton = event.target.closest('[data-action]');
      if (!actionButton) {
        return;
      }
      const { action, id } = actionButton.dataset;
      if (action === 'save-bead-category') {
        saveBeadCategory(id).catch((error) => showToast(error.message || '保存分类失败'));
        return;
      }
      if (action === 'delete-bead-category') {
        deleteBeadCategory(id).catch((error) => showToast(error.message || '删除分类失败'));
      }
    });
  });
}

/**
 * 功能：初始化后台管理前端应用。
 * 参数：无。
 * 返回：Promise<void>，初始化完成后 resolve。
 */
async function init() {
  bindEvents();
  switchView('dashboard');

  if (!state.token) {
    elements.loginModal.classList.add('is-visible');
    return;
  }

  try {
    await loadAdminData();
    elements.loginModal.classList.remove('is-visible');
  } catch (error) {
    state.token = '';
    window.localStorage.removeItem('zhuzi-admin-token');
    elements.loginModal.classList.add('is-visible');
    showToast(t('loginExpired'));
  }
}

init();
