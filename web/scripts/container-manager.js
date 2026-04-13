/**
 * 功能：处理工坊页容器切换逻辑。
 * 说明：从后台 API 获取容器列表，点击按钮时轮询切换容器背景图。
 */
const ContainerManager = (function() {
  const STORAGE_KEY = 'zen-container-current-index';
  let containers = [];
  let currentIndex = parseInt(localStorage.getItem(STORAGE_KEY) || '0', 10);
  let isFetching = false;

  /**
   * 功能：从后端获取容器列表。
   * 返回：Promise<Array> 容器数据列表
   */
  async function fetchContainers() {
    if (isFetching) return containers;
    isFetching = true;
    try {
      // 兼容本地和后端分离端口
      const host = window.location.hostname;
      const port = window.location.port;
      const explicitApiBase = String(window.__ZHUZI_API_BASE__ || '').trim();
      const apiBase = explicitApiBase || ((port === '8123' || port === '5500') ? `http://${host}:8081` : '');
      const endpoint = apiBase
        ? `${apiBase.replace(/\/$/, '')}/api/public/containers`
        : '/api/public/containers';
          
      const response = await fetch(endpoint);
      if (!response.ok) throw new Error('Failed to fetch containers');
      const data = await response.json();
      if (Array.isArray(data)) {
        containers = data;
        // 确保 currentIndex 在合法范围内
        if (currentIndex >= containers.length) {
          currentIndex = 0;
          localStorage.setItem(STORAGE_KEY, '0');
        }
      }
    } catch (e) {
      console.warn("Failed to load containers:", e);
    } finally {
      isFetching = false;
    }
    return containers;
  }

  /**
   * 功能：应用指定的容器背景图到靶盘。
   * 参数：index number，容器在列表中的索引。如果为 -1，则恢复默认。
   */
  function applyContainer(index) {
    const targetPlate = document.getElementById('target-plate');
    if (!targetPlate) return;

    if (index === -1 || !containers[index] || !containers[index].imageUrl) {
      // 恢复默认背景
      targetPlate.style.backgroundImage = '';
      targetPlate.style.backgroundSize = '';
      targetPlate.style.width = '';
      targetPlate.style.height = '';
      targetPlate.style.maxWidth = '';
      targetPlate.style.maxHeight = '';
      targetPlate.classList.add('plate-gradient');
      targetPlate.classList.add('rounded-full');
      targetPlate.classList.add('border-[6px]', 'border-white/50');
    } else {
      // 应用容器图片
      const imageUrl = (typeof AuthCore !== 'undefined' && AuthCore.resolveAssetUrl) 
          ? AuthCore.resolveAssetUrl(containers[index].imageUrl)
          : containers[index].imageUrl;
      
      const img = new Image();
      img.onload = () => {
        targetPlate.classList.remove('plate-gradient');
        targetPlate.classList.remove('rounded-full');
        targetPlate.classList.remove('border-[6px]', 'border-white/50');
        targetPlate.style.backgroundImage = `url('${imageUrl}')`;
        // 根据要求统一容器显示尺寸为 348px，确保 1:1 比例
        targetPlate.style.width = '348px';
        targetPlate.style.height = '348px';
        targetPlate.style.maxWidth = '100%'; 
        targetPlate.style.maxHeight = '45vh'; 
        targetPlate.style.backgroundSize = 'contain';
        targetPlate.style.backgroundRepeat = 'no-repeat';
        targetPlate.style.backgroundPosition = 'center';
        
        // 强制触发一次重绘，确保物理引擎能拿到最新尺寸
        window.dispatchEvent(new Event('resize'));
      };
      img.src = imageUrl;
    }
  }

  /**
   * 功能：切换到下一个容器。
   */
  function switchToNextContainer() {
    if (containers.length === 0) return;
    
    currentIndex++;
    if (currentIndex >= containers.length) {
      // 轮循回到第一个容器图片
      currentIndex = 0;
    }
    
    localStorage.setItem(STORAGE_KEY, currentIndex.toString());
    applyContainer(currentIndex);
  }

  /**
   * 功能：初始化容器管理器。
   */
  async function init() {
    await fetchContainers();
    
    // 如果有获取到容器数据，默认展示上一次选择的或第一个
    if (containers.length > 0) {
      applyContainer(currentIndex);
    }
    
    // 绑定事件（使用事件委托或直接绑定，因为这在全局 index.html 运行）
    document.body.addEventListener('click', (e) => {
      const changeBtn = e.target.closest('#btn-change-container');
      if (changeBtn) {
        switchToNextContainer();
      }
    });

    // 每次路由渲染后重新应用当前容器样式
    window.addEventListener('route:rendered', () => {
      applyContainer(currentIndex);
    });
  }

  /**
   * 功能：获取当前容器索引。
   */
  function getCurrentIndex() {
    return currentIndex;
  }

  /**
   * 功能：设置当前容器索引并应用。
   */
  function setCurrentIndex(index) {
    if (index >= -1 && index < containers.length) {
      currentIndex = index;
      localStorage.setItem(STORAGE_KEY, currentIndex.toString());
      applyContainer(currentIndex);
    }
  }

  return {
    init,
    fetchContainers,
    applyContainer,
    getCurrentIndex,
    setCurrentIndex
  };
})();

// 在页面加载后初始化
if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', () => {
    ContainerManager.init();
  });
}
