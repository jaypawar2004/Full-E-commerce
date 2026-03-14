import { Cart } from "../models/cart.model.js";
import { Product } from "../models/product.model.js";
import TryCatch from "../utils/TryCatch.js";

export const addToCart = TryCatch(async (req, res) => {
  const { product } = req.body;
  const cart = await Cart.findOne({
    product: product,
    user: req.user._id,
  }).populate("product");
  if (cart) {
    if (cart.product.stock === cart.quantity)
      return res.status(400).json({
        message: "Out of Stock",
      });

    cart.quantity = cart.quantity + 1;
    await cart.save();

    return res.json({
      message: " Added to cart",
    });
  }
  const cartProduct = await Product.findById(product);
  // if(!cartProduct)
  // return res.status(404).json({
  //     message:"Product not found",
  // })
  if (cartProduct.stock === 0)
    return res.status(400).json({
      message: "Out of Stock",
    });
  await Cart.create({
    quantity: 1,
    product: product,
    user: req.user._id,
  });
  res.json({
    message: "Added to cart",
  });
});

export const removeFromCart = TryCatch(async (req, res) => {
  const cart = await Cart.findById(req.params.id);
  await cart.deleteOne();
  res.json({
    message: "Removed from cart ",
  });
});

export const updateCart = TryCatch(async (req, res) => {
  const { action } = req.query;
  if (action === "increment") {
    const { id } = req.body;
    const cart = await Cart.findById(id).populate("product");
    if (cart.quantity < cart.product.stock) {
      cart.quantity++;
      await cart.save();
    } else {
      return res.status(400).json({
        message: "Out of Stock",
      });
    }

    res.json({
      message: "Cart updated",
    });
  }
  if (action === "decrement") {
    const { id } = req.body;
    const cart = await Cart.findById(id).populate("product");
    if (cart.quantity > 1) {
      cart.quantity--;
      await cart.save();
    } else {
      return res.status(400).json({
        message: "You have one item in cart",
      });
    }

    res.json({
      message: "Cart updated",
    });
  }
});

export const fetchCart = TryCatch(async (req, res) => {
  const cart = await Cart.find({ user: req.user._id }).populate("product");
  const sumOfQuantities = cart.reduce(
    (total, item) => total + item.quantity,
    0,
  );
  let subTotal = 0 ;
  cart.forEach((i)=>{
    const itemSubTotal = i.product.price * i.quantity;
    subTotal += itemSubTotal;
  })
  res.json({
    cart,   
    subTotal,
    sumOfQuantities
  })
});
