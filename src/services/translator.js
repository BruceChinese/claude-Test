const axios = require('axios');
const config = require('../config');

/**
 * 使用LibreTranslate翻译文本
 */
const translateText = async (text, sourceLang = 'en', targetLang = 'zh') => {
  if (!text || text.trim() === '') {
    return '';
  }

  try {
    const payload = {
      q: text,
      source: sourceLang,
      target: targetLang,
      format: 'text'
    };

    // 如果有API密钥，添加到请求中
    if (config.translation.apiKey) {
      payload.api_key = config.translation.apiKey;
    }

    const response = await axios.post(config.translation.apiUrl, payload, {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 10000 // 10秒超时
    });

    return response.data.translatedText;
  } catch (error) {
    console.error('翻译失败:', error.message);
    // 如果翻译失败，返回原文
    return text;
  }
};

/**
 * 批量翻译（带延迟以避免API限流）
 */
const translateBatch = async (texts, sourceLang = 'en', targetLang = 'zh', delayMs = 500) => {
  const results = [];

  for (const text of texts) {
    const translated = await translateText(text, sourceLang, targetLang);
    results.push(translated);

    // 添加延迟以避免API限流
    if (delayMs > 0) {
      await new Promise(resolve => setTimeout(resolve, delayMs));
    }
  }

  return results;
};

/**
 * 翻译新闻项
 */
const translateNewsItem = async (newsItem) => {
  const titleZh = await translateText(newsItem.title);

  let textZh = '';
  if (newsItem.text && newsItem.text.trim() !== '') {
    // 移除HTML标签
    const cleanText = newsItem.text.replace(/<[^>]*>/g, ' ').trim();
    if (cleanText.length > 0) {
      textZh = await translateText(cleanText);
    }
  }

  return {
    ...newsItem,
    title_zh: titleZh,
    text_zh: textZh
  };
};

/**
 * 批量翻译新闻（带进度显示）
 */
const translateNewsList = async (newsList) => {
  console.log(`开始翻译 ${newsList.length} 条新闻...`);
  const translatedNews = [];

  for (let i = 0; i < newsList.length; i++) {
    const newsItem = newsList[i];
    console.log(`翻译进度: ${i + 1}/${newsList.length} - ${newsItem.title.substring(0, 50)}...`);

    const translated = await translateNewsItem(newsItem);
    translatedNews.push(translated);

    // 添加延迟以避免API限流
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  console.log('翻译完成！');
  return translatedNews;
};

module.exports = {
  translateText,
  translateBatch,
  translateNewsItem,
  translateNewsList
};
