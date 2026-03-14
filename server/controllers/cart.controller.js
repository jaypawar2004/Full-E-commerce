import { Cart } from "../models/cart.model";
import { Product } from "../models/product.model";
import TryCatch from "../utils/TryCatch";

export const addToCart = TryCatch(async(req, res)=>{
    const {product} = req.body;
    const cart = await Cart.findOne({
        product:product,
        user: req.user._id,
    
    }).populate("product");
if(cart){

    if(cart.product.stock === cart.quantity)
        return res.status(400).json({
message:"Out of Stock",
    })

    cart.quantity = cart.quantity + 1;
    await cart.save()

    return res.json({
        message:" Added to cart"
    })
}
const cartProduct = await Product.findById(product);
// if(!cartProduct)
// return res.status(404).json({
//     message:"Product not found",
// })
if(cartProduct.stock === 0 )
    return res.status(400).json({
        message:"Out of Stock",
    })
})