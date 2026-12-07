/**
 * controllers/sjs_admin.controller.js —— 后台三实体 CRUD 与仪表盘
 * 姓名：sjs | 学号：24001011009 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 */
'use strict';

const model = require('../models/sjs_admin.model');
const { ok } = require('../utils/response');

/** 统一包装：把 model 抛出的错误转成响应 */
function wrap(handler) {
  return async (req, res, next) => {
    try {
      await handler(req, res);
    } catch (error) {
      if (error.notFound) {
        return res.status(404).json({ code: 404, msg: error.message, data: null });
      }
      return res.status(400).json({ code: 400, msg: error.message, data: null });
    }
  };
}

/* ---------------- 车次 ---------------- */

const listTrains = wrap(async (req, res) => {
  ok(res, await model.listTrains(req.query));
});

const createTrain = wrap(async (req, res) => {
  ok(res, await model.createTrain(req.body), '新增成功');
});

const updateTrain = wrap(async (req, res) => {
  ok(res, await model.updateTrain(req.params.no, req.body), '保存成功');
});

const deleteTrain = wrap(async (req, res) => {
  ok(res, await model.deleteTrain(req.params.no), '删除成功');
});

/* ---------------- 订单 ---------------- */

const listOrders = wrap(async (req, res) => {
  ok(res, await model.listOrders(req.query));
});

const createOrder = wrap(async (req, res) => {
  ok(res, await model.createOrder(req.body), '新增成功');
});

const updateOrder = wrap(async (req, res) => {
  ok(res, await model.updateOrder(req.params.id, req.body), '保存成功');
});

const deleteOrder = wrap(async (req, res) => {
  ok(res, await model.deleteOrder(req.params.id), '删除成功');
});

/* ---------------- 资讯 ---------------- */

const listNews = wrap(async (req, res) => {
  ok(res, await model.listNews(req.query));
});

const createNews = wrap(async (req, res) => {
  ok(res, await model.createNews(req.body), '新增成功');
});

const updateNews = wrap(async (req, res) => {
  ok(res, await model.updateNews(req.params.id, req.body), '保存成功');
});

const deleteNews = wrap(async (req, res) => {
  ok(res, await model.deleteNews(req.params.id), '删除成功');
});

/* ---------------- 仪表盘 ---------------- */

const dashboard = wrap(async (req, res) => {
  ok(res, await model.dashboard());
});

module.exports = {
  listTrains, createTrain, updateTrain, deleteTrain,
  listOrders, createOrder, updateOrder, deleteOrder,
  listNews, createNews, updateNews, deleteNews,
  dashboard
};
