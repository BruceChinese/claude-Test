const express = require('express');
const router = express.Router();
const { getAllNews, getStats } = require('../database/db');
const { triggerManually, translateUntranslatedNews } = require('../services/scheduler');

/**
 * 获取新闻列表
 * GET /api/news?limit=50&offset=0
 */
router.get('/news', (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const offset = parseInt(req.query.offset) || 0;

    const news = getAllNews(limit, offset);

    res.json({
      success: true,
      data: news,
      count: news.length,
      limit,
      offset
    });
  } catch (error) {
    console.error('获取新闻失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * 获取统计信息
 * GET /api/stats
 */
router.get('/stats', (req, res) => {
  try {
    const stats = getStats();

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('获取统计信息失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * 手动触发新闻抓取和翻译
 * POST /api/fetch
 */
router.post('/fetch', async (req, res) => {
  try {
    // 异步执行，不阻塞响应
    triggerManually().catch(err => {
      console.error('手动触发任务失败:', err);
    });

    res.json({
      success: true,
      message: '任务已触发，正在后台执行'
    });
  } catch (error) {
    console.error('触发任务失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * 翻译未翻译的新闻
 * POST /api/translate
 */
router.post('/translate', async (req, res) => {
  try {
    // 异步执行，不阻塞响应
    translateUntranslatedNews().catch(err => {
      console.error('补充翻译失败:', err);
    });

    res.json({
      success: true,
      message: '翻译任务已触发，正在后台执行'
    });
  } catch (error) {
    console.error('触发翻译任务失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * 健康检查
 * GET /api/health
 */
router.get('/health', (req, res) => {
  res.json({
    success: true,
    status: 'running',
    timestamp: new Date().toISOString()
  });
});

module.exports = router;
