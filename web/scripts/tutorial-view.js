(function(globalScope) {
  'use strict';

  var AuthCore = globalScope.AuthCore;

  /**
   * 功能：简单的 XSS 过滤，移除危险标签和属性
   */
  function sanitizeHtml(html) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const scripts = doc.querySelectorAll('script, iframe, object, embed, form, input, button');
    scripts.forEach(s => s.remove());
    
    const allElements = doc.querySelectorAll('*');
    allElements.forEach(el => {
      const attrs = el.attributes;
      for (let i = attrs.length - 1; i >= 0; i--) {
        const name = attrs[i].name.toLowerCase();
        // 放行 img 的 src 属性和 style 属性
        if (name.startsWith('on')) {
          el.removeAttribute(name);
        }
      }
    });
    return doc.body.innerHTML;
  }

  globalScope.addEventListener('route:rendered', async (event) => {
    console.log('[TutorialView] 全局路由监听：检测到路径渲染', event.detail.path);
    
    if (event.detail.path !== '/tutorial-detail') return;

    // 重新获取 AuthCore，防止加载顺序问题导致初始闭包变量为空
    AuthCore = globalScope.AuthCore || window.AuthCore;

    const urlHash = window.location.hash || '';
    console.log('[TutorialView] 当前 hash:', urlHash);
    
    // 兼容多种 hash 格式，提取 queryPart
    let queryPart = '';
    if (urlHash.includes('?')) {
      queryPart = urlHash.split('?')[1];
    }
    
    // 如果 hash 之后没带参数，尝试从 window.location.search 获取（虽然单页应用不常用）
    if (!queryPart && window.location.search) {
      queryPart = window.location.search.replace(/^\?/, '');
    }
    
    const urlParams = new URLSearchParams(queryPart);
    let tutorialId = urlParams.get('id');
    console.log('[TutorialView] 解析到的 tutorialId:', tutorialId);
    
    // 如果通过 URLSearchParams 没拿到，尝试正则手动匹配
    if (!tutorialId && queryPart) {
      const match = queryPart.match(/[?&]id=([^&]*)/) || queryPart.match(/^id=([^&]*)/);
      if (match) {
        tutorialId = match[1];
        console.log('[TutorialView] 正则手动匹配到的 tutorialId:', tutorialId);
      }
    }
    
    // 移除 ID 中可能存在的干扰字符（如全角引号、空格等），仅保留数字
    if (tutorialId) {
      tutorialId = tutorialId.replace(/\D/g, '');
      console.log('[TutorialView] 清洗后的 tutorialId:', tutorialId);
    }
    
    const loadingEl = document.getElementById('tutorial-loading');
    const errorEl = document.getElementById('tutorial-error');
    const contentEl = document.getElementById('tutorial-content');
    const errorMsgEl = document.getElementById('error-message');
    const titleEl = document.getElementById('tutorial-detail-title');

    console.log('[TutorialView] DOM 元素检查:', { 
      loadingEl: !!loadingEl, 
      errorEl: !!errorEl, 
      contentEl: !!contentEl, 
      errorMsgEl: !!errorMsgEl, 
      titleEl: !!titleEl 
    });

    // 检查 tutorial-detail.html 内部结构是否已渲染进 DOM，若未就绪则短延时重试一次
    if (!loadingEl || !contentEl) {
      if (!event.detail.isRetry) {
        console.warn('[TutorialView] tutorial-detail.html 的 DOM 结构尚未就绪，100ms 后重试');
        setTimeout(() => {
          globalScope.dispatchEvent(new CustomEvent('route:rendered', {
            detail: { ...event.detail, isRetry: true }
          }));
        }, 100);
      } else {
        console.error('[TutorialView] 重试后仍未找到 DOM 元素，停止加载');
      }
      return;
    }

    // 确保每次重新进入该页面时，重置 UI 状态
    loadingEl.classList.remove('hidden');
    contentEl.classList.add('hidden');
    if (errorEl) errorEl.classList.add('hidden');
    if (titleEl) titleEl.textContent = '教程详情';

    console.log('正在加载教程 ID:', tutorialId);

    const startTime = performance.now();

    function showError(msg) {
      if (loadingEl) loadingEl.classList.add('hidden');
      if (contentEl) contentEl.classList.add('hidden');
      if (errorEl) {
        errorEl.classList.remove('hidden');
        errorMsgEl.textContent = msg;
      }
    }

    if (!tutorialId) {
      showError('教程 ID 缺失');
      return;
    }

    try {
      // 兼容 AuthCore 可能由于加载顺序暂时未定义的情况
      let baseUrl = '';
      if (globalScope.AuthCore && typeof globalScope.AuthCore.getApiBaseUrl === 'function') {
        baseUrl = globalScope.AuthCore.getApiBaseUrl();
      } else if (window.AuthCore && typeof window.AuthCore.getApiBaseUrl === 'function') {
        baseUrl = window.AuthCore.getApiBaseUrl();
      }
      console.log('API 基础地址:', baseUrl);
      
      console.log('正在请求 API:', `${baseUrl}/api/tutorials/${tutorialId}`);
      const response = await fetch(`${baseUrl}/api/tutorials/${tutorialId}`);
      
      if (!response.ok) {
        throw new Error(response.status === 404 ? '教程不存在' : '网络请求失败');
      }
      
      const data = await response.json();
      console.log('收到教程数据:', data);
      
      if (data && data.contentHtml) {
        // XSS 过滤
        let cleanHtml = sanitizeHtml(data.contentHtml);
        
        // 图片相对路径修正与懒加载
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = cleanHtml;
        const imgs = tempDiv.querySelectorAll('img');
        imgs.forEach(img => {
          const src = img.getAttribute('src');
          if (src) {
            const newSrc = (globalScope.AuthCore && typeof globalScope.AuthCore.resolveAssetUrl === 'function')
                ? globalScope.AuthCore.resolveAssetUrl(src)
                : src;
            img.setAttribute('src', newSrc);
          }
          img.setAttribute('loading', 'lazy');
        });
        
        // 针对 Quill 或普通富文本，包装一个 ql-editor 或特定类名，以便应用样式
        let finalHtml = `<div class="ql-editor">${tempDiv.innerHTML}</div>`;
        
        if (contentEl) {
          contentEl.innerHTML = finalHtml;
          if (titleEl) titleEl.textContent = data.title || '教程详情';
          
          if (loadingEl) loadingEl.classList.add('hidden');
          if (errorEl) errorEl.classList.add('hidden');
          contentEl.classList.remove('hidden');
        }

        const duration = performance.now() - startTime;
        console.log(`教程渲染完成，耗时: ${duration.toFixed(2)}ms`);
        window.__lastTutorialRenderTime = duration;
      } else {
        showError('教程内容为空');
      }
    } catch (error) {
      console.error('加载教程失败:', error);
      showError(error.message || '加载教程时出错');
    }
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
