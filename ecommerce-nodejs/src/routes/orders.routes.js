const express = require('express');
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const { defineModels } = require('../models');
const nodemailer = require('nodemailer');
const { sequelize } = require('../config/database');

const { Order, OrderDetail, Product } = defineModels();
const router = express.Router();

function buildTransport() {
  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 587;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) return null;
  return nodemailer.createTransport({ host, port, secure: port === 465, auth: { user, pass } });
}

function formatCurrency(v){
  try { return Number(v).toLocaleString('vi-VN') + ' đ'; } catch { return String(v); }
}

function buildOrderEmailHtml(order, items){
  const rows = items.map(it => {
    const lineTotal = (Number(it.price)||0) * (Number(it.quantity)||1);
    return `<tr><td style="padding:6px 8px;border:1px solid #ddd;">${it.product_id}</td><td style="padding:6px 8px;border:1px solid #ddd;">${it.quantity}</td><td style="padding:6px 8px;border:1px solid #ddd;">${formatCurrency(it.price)}</td><td style="padding:6px 8px;border:1px solid #ddd;">${formatCurrency(lineTotal)}</td></tr>`;
  }).join('');
  return `
    <div style="font-family:Arial,sans-serif;font-size:14px;color:#111">
      <h2 style="font-size:18px">Đặt hàng thành công</h2>
      <p>Mã đơn: <strong>${order.order_id}</strong></p>
      <p>Phương thức: <strong>${order.payment_method}</strong></p>
      <table style="border-collapse:collapse;border:1px solid #ddd">
        <thead>
          <tr>
            <th style="padding:6px 8px;border:1px solid #ddd;">Sản phẩm (ID)</th>
            <th style="padding:6px 8px;border:1px solid #ddd;">SL</th>
            <th style="padding:6px 8px;border:1px solid #ddd;">Giá</th>
            <th style="padding:6px 8px;border:1px solid #ddd;">Thành tiền</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
        <tfoot>
          <tr>
            <td colspan="3" style="padding:6px 8px;border:1px solid #ddd;text-align:right"><strong>Tổng</strong></td>
            <td style="padding:6px 8px;border:1px solid #ddd;"><strong>${formatCurrency(order.total_price)}</strong></td>
          </tr>
        </tfoot>
      </table>
      <p style="margin-top:10px">Cảm ơn bạn đã mua sắm tại Web Mobile!</p>
    </div>`;
}

router.post('/', authenticate, async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { items, payment_method } = req.body; // items: [{product_id, quantity, price}]
    if (!Array.isArray(items) || items.length === 0) {
      await t.rollback();
      return res.status(400).json({ message: 'No items' });
    }

    // Normalize and validate input
    const normalized = items.map(it => ({
      product_id: Number(it.product_id),
      quantity: Math.max(1, Number(it.quantity)||0),
      price: Number(it.price)
    }));

    // Check stock and reserve (row-level lock)
    for (const it of normalized) {
      const product = await Product.findByPk(it.product_id, { transaction: t, lock: t.LOCK.UPDATE });
      if (!product) {
        await t.rollback();
        return res.status(400).json({ message: 'Product not found', product_id: it.product_id });
      }
      const currentStock = Number(product.stock)||0;
      if (currentStock < it.quantity) {
        await t.rollback();
        return res.status(409).json({ message: 'Insufficient stock', product_id: it.product_id, available: currentStock, requested: it.quantity });
      }
      await product.update({ stock: currentStock - it.quantity }, { transaction: t });
    }

    const total = normalized.reduce((s, it) => s + Number(it.price) * Number(it.quantity), 0);
    const order = await Order.create({ user_id: req.user.user_id, total_price: total, payment_method }, { transaction: t });
    for (const it of normalized) {
      await OrderDetail.create({ order_id: order.order_id, product_id: it.product_id, quantity: it.quantity, price: it.price }, { transaction: t });
    }

    await t.commit();

    // send email (best-effort, after commit)
    try {
      const transporter = buildTransport();
      const to = req.user.email;
      const from = process.env.SMTP_FROM || process.env.SMTP_USER;
      if (transporter && to && from) {
        await transporter.sendMail({ from, to, subject: `Xác nhận đơn hàng #${order.order_id}`, html: buildOrderEmailHtml(order, normalized) });
      }
    } catch (e) { console.error('Send order email failed:', e.message); }

    return res.status(201).json(order);
  } catch (err) {
    try { await t.rollback(); } catch {}
    return res.status(500).json({ message: 'Server error' });
  }
});

router.get('/:id', authenticate, async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id, { include: [{ model: OrderDetail, include: [Product] }] });
    if (!order) return res.status(404).json({ message: 'Not found' });
    if (req.user.role !== 'admin' && order.user_id !== req.user.user_id) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    return res.json(order);
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
});

router.get('/user/:id', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && Number(req.params.id) !== req.user.user_id) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    const orders = await Order.findAll({ where: { user_id: req.params.id }, include: [{ model: OrderDetail, include: [Product] }] });
    return res.json(orders);
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
});

router.put('/:id', authenticate, authorizeAdmin, async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id);
    if (!order) return res.status(404).json({ message: 'Not found' });
    await order.update({ status: req.body.status });
    return res.json(order);
  } catch (err) {
    return res.status(400).json({ message: 'Invalid data' });
  }
});

module.exports = router;


