const Database = require('better-sqlite3');
const path = require('path');

// 创建或打开数据库
const db = new Database(path.join(__dirname, '../../hackernews.db'));

// 启用WAL模式以提高性能
db.pragma('journal_mode = WAL');

// 创建表
const createTables = () => {
  // 新闻表
  db.exec(`
    CREATE TABLE IF NOT EXISTS news (
      id INTEGER PRIMARY KEY,
      title TEXT NOT NULL,
      title_zh TEXT,
      url TEXT,
      by TEXT,
      score INTEGER,
      time INTEGER,
      descendants INTEGER,
      text TEXT,
      text_zh TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 创建索引
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_news_time ON news(time DESC);
    CREATE INDEX IF NOT EXISTS idx_news_score ON news(score DESC);
  `);

  console.log('数据库表创建成功');
};

// 保存新闻
const saveNews = (newsItem) => {
  const stmt = db.prepare(`
    INSERT OR REPLACE INTO news (id, title, title_zh, url, by, score, time, descendants, text, text_zh, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
  `);

  return stmt.run(
    newsItem.id,
    newsItem.title,
    newsItem.title_zh || null,
    newsItem.url || null,
    newsItem.by || null,
    newsItem.score || 0,
    newsItem.time || 0,
    newsItem.descendants || 0,
    newsItem.text || null,
    newsItem.text_zh || null
  );
};

// 批量保存新闻
const saveMultipleNews = (newsItems) => {
  const insert = db.transaction((items) => {
    for (const item of items) {
      saveNews(item);
    }
  });

  return insert(newsItems);
};

// 获取所有新闻（按时间排序）
const getAllNews = (limit = 50, offset = 0) => {
  const stmt = db.prepare(`
    SELECT * FROM news
    ORDER BY time DESC
    LIMIT ? OFFSET ?
  `);
  return stmt.all(limit, offset);
};

// 获取需要翻译的新闻
const getNewsToTranslate = (limit = 10) => {
  const stmt = db.prepare(`
    SELECT * FROM news
    WHERE title_zh IS NULL OR title_zh = ''
    ORDER BY time DESC
    LIMIT ?
  `);
  return stmt.all(limit);
};

// 更新翻译
const updateTranslation = (id, title_zh, text_zh) => {
  const stmt = db.prepare(`
    UPDATE news
    SET title_zh = ?, text_zh = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `);
  return stmt.run(title_zh, text_zh, id);
};

// 获取统计信息
const getStats = () => {
  const totalStmt = db.prepare('SELECT COUNT(*) as total FROM news');
  const translatedStmt = db.prepare('SELECT COUNT(*) as translated FROM news WHERE title_zh IS NOT NULL AND title_zh != ""');

  const total = totalStmt.get().total;
  const translated = translatedStmt.get().translated;

  return {
    total,
    translated,
    untranslated: total - translated
  };
};

module.exports = {
  db,
  createTables,
  saveNews,
  saveMultipleNews,
  getAllNews,
  getNewsToTranslate,
  updateTranslation,
  getStats
};
