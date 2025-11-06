const { createTables } = require('./db');

console.log('正在初始化数据库...');
createTables();
console.log('数据库初始化完成！');
process.exit(0);
