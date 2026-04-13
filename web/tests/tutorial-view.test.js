/**
 * 自动化测试脚本：验证“查看教程”功能
 * 验证点：
 * 1. 点击按钮后 500ms 内完成渲染
 * 2. 教程标题正确展示
 * 3. 教程内容非空且已过滤 XSS
 * 4. 图片已应用懒加载 (loading="lazy")
 */

async function runTutorialViewTest(tutorialId = '1') {
  console.group('开始自动化测试：查看教程功能');
  const results = {
    pass: true,
    errors: []
  };

  try {
    // 1. 模拟点击 profile 页面的按钮
    const profileBtn = document.querySelector(`button[data-tutorial-id="${tutorialId}"]`);
    if (!profileBtn) {
      throw new Error(`未找到 ID 为 ${tutorialId} 的查看教程按钮`);
    }

    console.log('模拟点击按钮...');
    const startTime = performance.now();
    profileBtn.click();

    // 2. 等待路由切换与内容渲染
    await new Promise(resolve => setTimeout(resolve, 600)); // 等待 600ms 以便观察 500ms 阈值

    const renderTime = window.__lastTutorialRenderTime || (performance.now() - startTime);
    console.log(`渲染耗时: ${renderTime.toFixed(2)}ms`);

    // 验证 500ms 内渲染
    if (renderTime > 500) {
      results.pass = false;
      results.errors.push(`性能不达标：渲染耗时 ${renderTime.toFixed(2)}ms，超过 500ms`);
    } else {
      console.log('✅ 性能验证：500ms 内完成渲染');
    }

    // 3. 验证 DOM 渲染状态
    const contentEl = document.getElementById('tutorial-content');
    const titleEl = document.getElementById('tutorial-detail-title');

    if (contentEl.classList.contains('hidden')) {
      results.pass = false;
      results.errors.push('渲染错误：内容区域仍然隐藏');
    }

    if (!titleEl.textContent || titleEl.textContent === '教程详情') {
      results.pass = false;
      results.errors.push('内容错误：教程标题未更新');
    } else {
      console.log(`✅ 内容验证：标题 [${titleEl.textContent}] 已正确加载`);
    }

    if (contentEl.innerHTML.length < 50) {
      results.pass = false;
      results.errors.push('内容错误：渲染的 HTML 内容过短或为空');
    }

    // 4. 验证 XSS 过滤（确保没有 script 标签）
    if (contentEl.querySelector('script')) {
      results.pass = false;
      results.errors.push('安全风险：检测到未被过滤的 <script> 标签');
    } else {
      console.log('✅ 安全验证：已成功过滤 XSS 危险标签');
    }

    // 5. 验证图片特性
    const imgs = contentEl.querySelectorAll('img');
    const allLazy = Array.from(imgs).every(img => img.getAttribute('loading') === 'lazy');
    if (imgs.length > 0 && !allLazy) {
      results.pass = false;
      results.errors.push('性能优化：部分图片未应用懒加载属性');
    } else if (imgs.length > 0) {
      console.log(`✅ 性能验证：${imgs.length} 张图片均已开启懒加载`);
    }

  } catch (err) {
    results.pass = false;
    results.errors.push(`测试运行中断：${err.message}`);
  }

  if (results.pass) {
    console.log('%c 所有测试项已通过！ ', 'background: #222; color: #bada55; font-size: 20px;');
  } else {
    console.error('测试未通过：', results.errors);
  }
  console.groupEnd();
  return results;
}

// 暴露到全局以便手动触发
window.runTutorialViewTest = runTutorialViewTest;
