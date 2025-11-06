require('dotenv').config();

module.exports = {
  server: {
    port: process.env.PORT || 3000
  },
  translation: {
    apiUrl: process.env.TRANSLATE_API_URL || 'https://libretranslate.com/translate',
    apiKey: process.env.TRANSLATE_API_KEY || ''
  },
  hackerNews: {
    apiUrl: process.env.HACKERNEWS_API_URL || 'https://hacker-news.firebaseio.com/v0',
    newsLimit: parseInt(process.env.NEWS_LIMIT) || 30
  },
  cron: {
    schedule: process.env.CRON_SCHEDULE || '0 * * * *' // 每小时执行一次
  }
};
