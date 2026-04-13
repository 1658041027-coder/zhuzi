const routes = {
  '/': {
    title: 'Zen Jewelry Studio - Workshop',
    view: './views/workshop.html'
  },
  '/sandbox': {
    title: 'Zen Jewelry Studio - Sandbox',
    view: './views/sandbox.html'
  },
  '/inspiration': {
    title: 'Zen Jewelry Studio - Inspiration',
    view: './views/inspiration.html'
  },
  '/designs': {
    title: 'Zen Jewelry Studio - Designs',
    view: './views/designs.html'
  },
  '/cart': {
    title: 'Zen Jewelry Studio - Cart',
    view: './views/cart.html'
  },
  '/profile': {
    title: 'Zen Jewelry Studio - Profile',
    view: './views/profile.html'
  },
  '/login': {
    title: 'Zen Jewelry Studio - Login',
    view: './views/login.html'
  },
  '/register': {
    title: 'Zen Jewelry Studio - Register',
    view: './views/register.html'
  },
  '/auth': {
    title: 'Zen Jewelry Studio - Auth',
    view: './views/login.html'
  },
  '/tutorial-detail': {
    title: 'Zen Jewelry Studio - Tutorial Detail',
    view: './views/tutorial-detail.html'
  }
}

const app = document.getElementById('app')
let activeRenderRequestId = 0
window.__routeMetrics = {
  lastRouteStart: 0,
  lastRouteEnd: 0,
  lastRoutePath: '/'
}

/**
 * 规范化 hash 路径，统一将空路径回落到首页。
 * @returns {string} 当前路由路径。
 */
function getCurrentPath() {
  const rawHash = window.location.hash.replace(/^#/, '') || '/'
  const normalizedPath = rawHash.split('?')[0] || '/'
  return routes[normalizedPath] ? normalizedPath : '/'
}

/**
 * 更新地址栏，不触发刷新。
 * @param {string} path 目标 hash 路径。
 */
function navigate(path) {
  if (getCurrentPath() === path) {
    return
  }
  window.__routeMetrics.lastRouteStart = performance.now()
  window.__routeMetrics.lastRoutePath = path
  window.setTimeout(() => {
    window.location.hash = path
  }, 0)
}

/**
 * 渲染当前路由对应页面，并在渲染后重新绑定事件。
 */
async function renderRoute() {
  const renderStart = performance.now()
  const path = getCurrentPath()
  const route = routes[path]
  const previousPath = document.body.getAttribute('data-route') || window.__routeMetrics.lastRoutePath || '/'
  const requestId = ++activeRenderRequestId
  window.dispatchEvent(new CustomEvent('route:before-render', {
    detail: {
      path,
      previousPath,
      requestId
    }
  }))
  const response = await fetch(route.view)
  const html = await response.text()
  if (requestId !== activeRenderRequestId || getCurrentPath() !== path) {
    return
  }
  document.title = route.title
  app.innerHTML = html
  document.body.setAttribute('data-route', path)
  window.__routeMetrics.lastRoutePath = path
  window.__routeMetrics.lastRouteEnd = performance.now()
  if (window.__routeMetrics.lastRouteStart === 0) {
    window.__routeMetrics.lastRouteStart = renderStart
  }
  window.dispatchEvent(new CustomEvent('route:rendered', {
    detail: {
      path,
      previousPath,
      requestId,
      duration: window.__routeMetrics.lastRouteEnd - window.__routeMetrics.lastRouteStart
    }
  }))
}

app.addEventListener('click', (event) => {
  // 如果当前处于工坊展示模式，拦截所有导航点击，防止 nav 意外出现
  if (window.workshopShowcaseState && window.workshopShowcaseState.active) {
    const target = event.target.closest('[data-route]');
    if (target) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
  }

  const target = event.target.closest('[data-route]');
  if (!target) {
    return;
  }
  event.preventDefault();
  let path = target.getAttribute('data-route') || '/';
  let tutorialId = target.getAttribute('data-tutorial-id');
  if (path === '/tutorial-detail' && tutorialId) {
    // 移除 ID 中可能存在的干扰字符，仅保留数字
    tutorialId = tutorialId.replace(/\D/g, '');
    path = `/tutorial-detail?id=${tutorialId}`;
  }
  navigate(path);
});

window.addEventListener('hashchange', renderRoute)
window.addEventListener('DOMContentLoaded', () => {
  if (!window.location.hash) {
    window.location.hash = '/'
  }
  renderRoute()
})
