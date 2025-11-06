const cron = require('node-cron');
const config = require('../config');
const { fetchTopNews } = require('./hackerNews');
const { translateNewsList } = require('./translator');
const { saveMultipleNews, getNewsToTranslate, updateTranslation } = require('../database/db');

let scheduledTask = null;

/**
 * 获取并保存新闻
 */
const fetchAndSaveNews = async () => {
  try {
    console.log('===== 开始获取Hacker News新闻 =====');
    console.log('时间:', new Date().toLocaleString('zh-CN'));

    // 1. 获取热门新闻
    const news = await fetchTopNews(config.hackerNews.newsLimit);

    if (news.length === 0) {
      console.log('没有获取到新闻');
      return;
    }

    // 2. 保存原始新闻到数据库
    console.log(`保存 ${news.length} 条新闻到数据库...`);
    saveMultipleNews(news);

    // 3. 翻译新闻
    console.log('开始翻译新闻...');
    const translatedNews = await translateNewsList(news);

    // 4. 更新翻译到数据库
    console.log('更新翻译到数据库...');
    for (const item of translatedNews) {
      updateTranslation(item.id, item.title_zh, item.text_zh);
    }

    console.log('===== 任务完成 =====\n');
  } catch (error) {
    console.error('获取和翻译新闻失败:', error.message);
  }
};

/**
 * 翻译未翻译的新闻（补充翻译）
 */
const translateUntranslatedNews = async () => {
  try {
    console.log('===== 检查未翻译的新闻 =====');

    const untranslatedNews = getNewsToTranslate(10);

    if (untranslatedNews.length === 0) {
      console.log('所有新闻已翻译完成');
      return;
    }

    console.log(`发现 ${untranslatedNews.length} 条未翻译的新闻`);

    const translatedNews = await translateNewsList(untranslatedNews);

    for (const item of translatedNews) {
      updateTranslation(item.id, item.title_zh, item.text_zh);
    }

    console.log('===== 补充翻译完成 =====\n');
  } catch (error) {
    console.error('补充翻译失败:', error.message);
  }
};

/**
 * 启动定时任务
 */
const startScheduler = () => {
  const cronSchedule = config.cron.schedule;

  if (scheduledTask) {
    console.log('定时任务已在运行中');
    return;
  }

  // 验证cron表达式
  if (!cron.validate(cronSchedule)) {
    console.error('无效的cron表达式:', cronSchedule);
    return;
  }

  console.log(`启动定时任务，执行计划: ${cronSchedule}`);

  // 创建定时任务
  scheduledTask = cron.schedule(cronSchedule, async () => {
    await fetchAndSaveNews();
  });

  console.log('定时任务已启动');

  // 启动时立即执行一次
  console.log('执行初始数据获取...');
  fetchAndSaveNews();
};

/**
 * 停止定时任务
 */
const stopScheduler = () => {
  if (scheduledTask) {
    scheduledTask.stop();
    scheduledTask = null;
    console.log('定时任务已停止');
  }
};

/**
 * 手动触发任务
 */
const triggerManually = async () => {
  console.log('手动触发任务...');
  await fetchAndSaveNews();
};

module.exports = {
  startScheduler,
  stopScheduler,
  triggerManually,
  fetchAndSaveNews,
  translateUntranslatedNews
};
