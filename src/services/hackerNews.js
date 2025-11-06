const axios = require('axios');
const config = require('../config');

const API_BASE = config.hackerNews.apiUrl;

/**
 * 获取Hacker News热门故事ID列表
 */
const getTopStories = async () => {
  try {
    const response = await axios.get(`${API_BASE}/topstories.json`);
    return response.data;
  } catch (error) {
    console.error('获取热门故事失败:', error.message);
    throw error;
  }
};

/**
 * 获取最新故事ID列表
 */
const getNewStories = async () => {
  try {
    const response = await axios.get(`${API_BASE}/newstories.json`);
    return response.data;
  } catch (error) {
    console.error('获取最新故事失败:', error.message);
    throw error;
  }
};

/**
 * 获取最佳故事ID列表
 */
const getBestStories = async () => {
  try {
    const response = await axios.get(`${API_BASE}/beststories.json`);
    return response.data;
  } catch (error) {
    console.error('获取最佳故事失败:', error.message);
    throw error;
  }
};

/**
 * 根据ID获取故事详情
 */
const getStoryById = async (id) => {
  try {
    const response = await axios.get(`${API_BASE}/item/${id}.json`);
    return response.data;
  } catch (error) {
    console.error(`获取故事 ${id} 失败:`, error.message);
    return null;
  }
};

/**
 * 批量获取故事详情
 */
const getStoriesByIds = async (ids, limit = 30) => {
  const limitedIds = ids.slice(0, limit);
  const promises = limitedIds.map(id => getStoryById(id));

  const results = await Promise.allSettled(promises);

  return results
    .filter(result => result.status === 'fulfilled' && result.value !== null)
    .map(result => result.value);
};

/**
 * 获取热门新闻（包含详细信息）
 */
const fetchTopNews = async (limit = 30) => {
  try {
    console.log(`正在获取前 ${limit} 条热门新闻...`);
    const storyIds = await getTopStories();
    const stories = await getStoriesByIds(storyIds, limit);
    console.log(`成功获取 ${stories.length} 条新闻`);
    return stories;
  } catch (error) {
    console.error('获取热门新闻失败:', error.message);
    throw error;
  }
};

/**
 * 获取最新新闻（包含详细信息）
 */
const fetchNewNews = async (limit = 30) => {
  try {
    console.log(`正在获取前 ${limit} 条最新新闻...`);
    const storyIds = await getNewStories();
    const stories = await getStoriesByIds(storyIds, limit);
    console.log(`成功获取 ${stories.length} 条新闻`);
    return stories;
  } catch (error) {
    console.error('获取最新新闻失败:', error.message);
    throw error;
  }
};

/**
 * 获取最佳新闻（包含详细信息）
 */
const fetchBestNews = async (limit = 30) => {
  try {
    console.log(`正在获取前 ${limit} 条最佳新闻...`);
    const storyIds = await getBestStories();
    const stories = await getStoriesByIds(storyIds, limit);
    console.log(`成功获取 ${stories.length} 条新闻`);
    return stories;
  } catch (error) {
    console.error('获取最佳新闻失败:', error.message);
    throw error;
  }
};

module.exports = {
  getTopStories,
  getNewStories,
  getBestStories,
  getStoryById,
  getStoriesByIds,
  fetchTopNews,
  fetchNewNews,
  fetchBestNews
};
