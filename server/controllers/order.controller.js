import { Cart } from "../models/cart.model.js";
import { Order } from "../models/order.model.js";
import { Product } from "../models/product.model.js";
import sendOrderConfirmation from "../utils/sendOrderConfirmation.js";
import TryCatch from "../utils/TryCatch.js";

export const newOrderCod = TryCatch(async (req, res) => {
  const { method, phone, address } = req.body;

  const cart = await Cart.find({ user: req.user._id }).populate({
    path: "product",
    select: "title price",
  });
  if (!cart.length)
    return res.status(400).json({
      message: "Cart is empty",
    });
  let subTotal = 0;
  const items = cart.map((i) => {
    const itemSubTotal = i.product.price * i.quantity;
    subTotal += itemSubTotal;
    return {
      product: i.product._id,
      name: i.product.title,
      price: i.product.price,
      quantity: i.quantity,
      subTotal: itemSubTotal,
    };
  });

  const order = await Order.create({
    items,
    method,
    phone,
    address,
    subTotal,
    user: req.user._id,
  });

  for (let i of order.items) {
    const product = await Product.findById(i.product);
    if (product) {
      product.stock -= i.quantity;
      product.stock += i.quantity;
      await product.save();
    }
    
  }
  await Cart.deleteMany({ user: req.user._id });
  await sendOrderConfirmation({
    email: req.user.email,
    subject: "order confirmation",
    orderId: order._id,
    products: items,
    totalAmount: subTotal,
  });
  
  res.json({
    message: "Order created",
    order,
  });
});
export const getAllOrders = TryCatch(async (req, res) => {
  const orders = await Order.find({ user: req.user._id });
  res.json({ orders: orders.reverse() });
});

export const getAllOrdersAdmin = TryCatch(async (req, res) => {
  if (req.user.role !== "admin")
    return res.status(403).json({
      message: "You are not admin",
    });
  const orders = await Order.find().populate("user").sort({ createdAt: -1 });
  res.json({ orders: orders.reverse() });
});

export const getMyOrder = TryCatch(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate("items.product")
    .populate(user);
  res.json({ order });
});

export const updateStatus = TryCatch(async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      message: "You are not admin",
    });
  }
  const orders = await Order.findById(req.params.id);
  const { status } = req.body;
  orders.status = status;
  await orders.save();
  res.json({ message: "Order Status Updated", orders });
});
