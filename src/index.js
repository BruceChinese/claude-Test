const express = require('express');
const path = require('path');
const config = require('./config');
const { createTables } = require('./database/db');
const { startScheduler } = require('./services/scheduler');
const apiRouter = require('./routes/api');

const app = express();

// 初始化数据库
console.log('初始化数据库...');
createTables();

// 中间件
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 静态文件服务
app.use(express.static(path.join(__dirname, 'public')));

// API路由
app.use('/api', apiRouter);

// 主页路由
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error('服务器错误:', err);
  res.status(500).json({
    success: false,
    error: '服务器内部错误'
  });
});

// 启动服务器
const PORT = config.server.port;
app.listen(PORT, () => {
  console.log('=================================');
  console.log(`Hacker News 中文翻译站`);
  console.log(`服务器运行在: http://localhost:${PORT}`);
  console.log('=================================\n');

  // 启动定时任务
  startScheduler();
});

// 优雅关闭
process.on('SIGINT', () => {
  console.log('\n正在关闭服务器...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n正在关闭服务器...');
  process.exit(0);
});
