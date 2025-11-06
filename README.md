# Hacker News 中文翻译站

一个自动抓取Hacker News新闻并翻译成中文的Web应用。

## 功能特性

- 🚀 自动定时抓取Hacker News热门新闻
- 🌐 自动翻译新闻标题和内容为中文
- 📊 统计显示新闻数量和翻译进度
- 💾 使用SQLite数据库持久化存储
- ⏰ 支持自定义定时任务（默认每小时执行）
- 🎨 现代化响应式Web界面
- 🔄 支持手动触发抓取和翻译

## 技术栈

- **后端**: Node.js + Express
- **数据库**: SQLite (better-sqlite3)
- **爬虫**: Hacker News Official API
- **翻译**: LibreTranslate (免费开源翻译服务)
- **定时任务**: node-cron
- **前端**: 原生 HTML/CSS/JavaScript

## 项目结构

```
hackernews-translator/
├── src/
│   ├── config/           # 配置文件
│   ├── database/         # 数据库相关
│   │   ├── db.js        # 数据库操作
│   │   └── init.js      # 数据库初始化
│   ├── services/         # 业务服务
│   │   ├── hackerNews.js    # Hacker News爬虫
│   │   ├── translator.js    # 翻译服务
│   │   └── scheduler.js     # 定时任务
│   ├── routes/           # API路由
│   │   └── api.js
│   ├── public/           # 静态文件
│   │   ├── css/
│   │   ├── js/
│   │   └── index.html
│   └── index.js          # 主程序入口
├── .env                  # 环境变量配置
├── .env.example          # 环境变量示例
├── package.json
└── README.md
```

## 安装和使用

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 `.env.example` 为 `.env` 并根据需要修改配置：

```bash
cp .env.example .env
```

主要配置项：

- `PORT`: 服务器端口（默认3000）
- `TRANSLATE_API_URL`: 翻译API地址（默认使用公共LibreTranslate）
- `CRON_SCHEDULE`: 定时任务计划（默认每小时执行一次）
- `NEWS_LIMIT`: 每次获取的新闻数量（默认30条）

### 3. 初始化数据库（可选）

```bash
npm run init-db
```

或者直接启动服务器，会自动初始化。

### 4. 启动服务

```bash
# 生产环境
npm start

# 开发环境（需要安装nodemon）
npm run dev
```

### 5. 访问应用

打开浏览器访问：`http://localhost:3000`

## API接口

### 获取新闻列表

```
GET /api/news?limit=50&offset=0
```

### 获取统计信息

```
GET /api/stats
```

### 手动触发抓取

```
POST /api/fetch
```

### 手动触发翻译

```
POST /api/translate
```

### 健康检查

```
GET /api/health
```

## 定时任务

默认情况下，系统会按照配置的Cron表达式自动执行抓取和翻译任务。

默认配置 `0 * * * *` 表示每小时执行一次。

可以通过修改 `.env` 文件中的 `CRON_SCHEDULE` 来自定义执行计划。

### Cron表达式示例

- `0 * * * *` - 每小时执行一次
- `*/30 * * * *` - 每30分钟执行一次
- `0 */2 * * *` - 每2小时执行一次
- `0 9 * * *` - 每天上午9点执行

## 翻译服务

本项目默认使用公共的LibreTranslate服务进行翻译。如果需要更稳定的服务，建议：

1. 自行搭建LibreTranslate服务
2. 使用其他翻译API（需要修改 `src/services/translator.js`）

### 自建LibreTranslate

```bash
docker run -ti --rm -p 5000:5000 libretranslate/libretranslate
```

然后修改 `.env` 中的 `TRANSLATE_API_URL` 为 `http://localhost:5000/translate`

## 注意事项

1. **API限流**: 公共的LibreTranslate服务有请求限制，大量翻译可能会失败
2. **翻译质量**: 开源翻译服务质量可能不如商业服务
3. **数据库备份**: 定期备份 `hackernews.db` 文件
4. **网络问题**: 确保能够访问Hacker News API和翻译服务

## 开发建议

- 修改翻译延迟：调整 `src/services/translator.js` 中的 `delayMs` 参数
- 更换翻译服务：修改 `src/services/translator.js` 中的翻译逻辑
- 自定义新闻源：修改 `src/services/hackerNews.js` 切换到不同的新闻类型

## 故障排除

### 翻译失败

- 检查翻译API是否可用
- 考虑降低翻译频率（增加延迟时间）
- 查看控制台日志了解具体错误

### 数据库错误

- 确保有写权限
- 删除 `hackernews.db` 重新初始化

### 无法获取新闻

- 检查网络连接
- 确认Hacker News API是否可访问

## 许可证

MIT

## 贡献

欢迎提交Issue和Pull Request！
