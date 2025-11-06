let currentOffset = 0;
const LIMIT_PER_PAGE = 30;
let isLoading = false;

// 页面加载时初始化
document.addEventListener('DOMContentLoaded', () => {
  loadNews();
  loadStats();
  // 每30秒更新一次统计信息
  setInterval(loadStats, 30000);
});

// 加载新闻
async function loadNews(reset = false) {
  if (isLoading) return;

  if (reset) {
    currentOffset = 0;
    document.getElementById('newsList').innerHTML = '';
  }

  isLoading = true;
  showLoading(true);
  hideError();

  try {
    const response = await fetch(`/api/news?limit=${LIMIT_PER_PAGE}&offset=${currentOffset}`);
    const result = await response.json();

    if (!result.success) {
      throw new Error(result.error || '获取新闻失败');
    }

    if (result.data.length === 0) {
      if (currentOffset === 0) {
        showError('暂无新闻数据，请点击"获取最新"按钮获取新闻');
      }
      return;
    }

    displayNews(result.data);
    currentOffset += result.data.length;
  } catch (error) {
    console.error('加载新闻失败:', error);
    showError('加载新闻失败: ' + error.message);
  } finally {
    isLoading = false;
    showLoading(false);
  }
}

// 显示新闻
function displayNews(newsList) {
  const newsListEl = document.getElementById('newsList');

  newsList.forEach(news => {
    const newsItem = createNewsItem(news);
    newsListEl.appendChild(newsItem);
  });
}

// 创建新闻项
function createNewsItem(news) {
  const item = document.createElement('div');
  item.className = 'news-item';

  const title = news.url
    ? `<a href="${escapeHtml(news.url)}" target="_blank" rel="noopener">${escapeHtml(news.title)}</a>`
    : escapeHtml(news.title);

  const titleZh = news.title_zh
    ? `<div class="news-title-zh">${escapeHtml(news.title_zh)}</div>`
    : '<div class="news-title-zh no-translation">暂无翻译</div>';

  const textSection = (news.text || news.text_zh) ? `
    <div class="news-text">
      ${news.text ? `<div class="news-text-original">${escapeHtml(news.text.substring(0, 200))}${news.text.length > 200 ? '...' : ''}</div>` : ''}
      ${news.text_zh ? `<div class="news-text-zh">${escapeHtml(news.text_zh)}</div>` : ''}
    </div>
  ` : '';

  const time = news.time ? new Date(news.time * 1000).toLocaleString('zh-CN') : '未知时间';

  item.innerHTML = `
    <div class="news-header">
      <div class="news-title">
        <h2>${title}</h2>
        ${titleZh}
      </div>
      <div class="news-score">🔥 ${news.score || 0}</div>
    </div>
    <div class="news-meta">
      <span>👤 ${escapeHtml(news.by || '匿名')}</span>
      <span>💬 ${news.descendants || 0} 评论</span>
      <span>⏰ ${time}</span>
    </div>
    ${textSection}
  `;

  return item;
}

// 加载统计信息
async function loadStats() {
  try {
    const response = await fetch('/api/stats');
    const result = await response.json();

    if (result.success) {
      document.getElementById('totalNews').textContent = result.data.total;
      document.getElementById('translatedNews').textContent = result.data.translated;
      document.getElementById('untranslatedNews').textContent = result.data.untranslated;
    }
  } catch (error) {
    console.error('加载统计信息失败:', error);
  }
}

// 刷新新闻
function refreshNews() {
  currentOffset = 0;
  loadNews(true);
  loadStats();
}

// 获取最新新闻
async function fetchNewNews() {
  if (isLoading) return;

  const button = event.target;
  button.disabled = true;
  button.textContent = '📡 获取中...';

  try {
    const response = await fetch('/api/fetch', { method: 'POST' });
    const result = await response.json();

    if (result.success) {
      showSuccess('正在后台获取最新新闻，请稍后刷新页面');
      // 10秒后自动刷新
      setTimeout(() => {
        refreshNews();
      }, 10000);
    } else {
      throw new Error(result.error || '获取失败');
    }
  } catch (error) {
    console.error('获取新闻失败:', error);
    showError('获取新闻失败: ' + error.message);
  } finally {
    button.disabled = false;
    button.textContent = '📡 获取最新';
  }
}

// 翻译新闻
async function translateNews() {
  if (isLoading) return;

  const button = event.target;
  button.disabled = true;
  button.textContent = '🌐 翻译中...';

  try {
    const response = await fetch('/api/translate', { method: 'POST' });
    const result = await response.json();

    if (result.success) {
      showSuccess('正在后台翻译新闻，请稍后刷新页面');
      // 15秒后自动刷新
      setTimeout(() => {
        refreshNews();
      }, 15000);
    } else {
      throw new Error(result.error || '翻译失败');
    }
  } catch (error) {
    console.error('翻译失败:', error);
    showError('翻译失败: ' + error.message);
  } finally {
    button.disabled = false;
    button.textContent = '🌐 补充翻译';
  }
}

// 加载更多
function loadMore() {
  loadNews();
}

// 显示/隐藏加载状态
function showLoading(show) {
  const loading = document.getElementById('loading');
  loading.style.display = show ? 'block' : 'none';
}

// 显示错误
function showError(message) {
  const error = document.getElementById('error');
  error.textContent = message;
  error.style.display = 'block';
  setTimeout(() => {
    error.style.display = 'none';
  }, 5000);
}

// 隐藏错误
function hideError() {
  document.getElementById('error').style.display = 'none';
}

// 显示成功消息
function showSuccess(message) {
  const error = document.getElementById('error');
  error.style.background = '#efe';
  error.style.color = '#3c3';
  error.style.borderLeft = '4px solid #3c3';
  error.textContent = message;
  error.style.display = 'block';
  setTimeout(() => {
    error.style.display = 'none';
    error.style.background = '#fee';
    error.style.color = '#c33';
    error.style.borderLeft = '4px solid #c33';
  }, 5000);
}

// HTML转义
function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
