import { Product } from "../models/product.model.js";
import bufferGenerator from "../utils/bufferGenerator.js";
import TryCatch from "../utils/TryCatch.js";
import cloudinary from "cloudinary";

export const createProduct = TryCatch(async (req, res) => {
  if (req.user.role !== "admin")
    return res.status(403).json({
      message: " You are not authorized(Admin)",
    });

  const { title, description, stock, price, category } = req.body;

  const files = req.files;
  if (!files || files.length === 0)
    return res.status(400).json({
      message: "no files to upload",
    });
  const imageUploadPromises = files.map(async (files) => {
    const fileBuffer = bufferGenerator(files);
    const result = await cloudinary.v2.uploader.upload(fileBuffer.content);
    return {
      id: result.public_id,
      url: result.secure_url,
    };
  });
  const uploadedImages = await Promise.all(imageUploadPromises);
  const product = await Product.create({
    title,
    description,
    stock,
    price,
    category,
    images: uploadedImages,
    createdBy: req.user._id,
  });
  res.json({
    message: "product created",
    product,
  });
});

export const getAllProducts = TryCatch(async (req, res) => {
  const { search, category, page, shortByPrice } = req.query;
  const filter = {};
  if (search) {
    filter.title = { $regex: search, $options: "i" };
  }
  if (category) {
    filter.category = category;
  }
  const limit = 8;
  const skip = (page - 1) * limit;
  let sortOption = { createAt: -1 };
  if (shortByPrice) {
    if (shortByPrice === "lowToHigh") {
      sortOption = { price: 1 };
    } else if (shortByPrice === "highToLow") {
      sortOption = { price: -1 };
    }
  }

  const products = await Product.find(filter)
    .sort(sortOption)
    .limit(limit)
    .skip(skip);

  const categories = await Product.distinct("category");
  const newProduct = await Product.find().sort("-createdAt").limit(4);
  const countProduct = await Product.countDocuments();

  const totalPages = Math.ceil(countProduct / limit);

  res.json({ products, categories, newProduct, totalPages });
});

export const getSingleProduct = TryCatch(async (req, res) => {
  const product = await Product.findById(req.params.id);
  const relatedProducts = await Product.find({
    category: product.category,
    _id: { $ne: product._id },
  }).limit(4);
  res.json({ product, relatedProducts });
});

export const updateProduct = TryCatch(async (req, res) => {
  if (req.user.role !== "admin")
    return res.status(403).json({
      message: " You are not authorized(Admin)",
    });

  const { title, description, stock, price, category } = req.body;

  const updateFields = {};
  if (title) updateFields.title = title;
  if (description) updateFields.description = description;
  if (stock) updateFields.stock = stock;
  if (price) updateFields.price = price;
  if (category) updateFields.category = category;

  const updateProduct = await Product.findByIdAndUpdate(
    req.params.id,
    updateFields,
    { new: true, runValidators: true },
  );
  if (!updateProduct)
    return res.status(404).json({ message: "product not found" });
  res.json({
    message: "product updated",
    updateProduct,
  });
});

export const updateProductImage = TryCatch(async (req, res) => {
  if (req.user.role !== "admin")
    return res.status(403).json({
      message: " You are not authorized(Admin)",
    });

  const { id } = req.params;
  const files = req.files;

  if (!files || files.length === 0)
    return res.status(400).json({
      message: "no files to upload",
    });
  const product = await Product.findById(id);
  if (!updateProduct)
    return res.status(404).json(
  { message: "product not found" });

  const oldImages = product.images;
  for(const img of oldImages)
{
  await cloudinary.v2.uploader.destroy(img.id);
}  
 const imageUploadPromises = files.map(async (files) => {
    const fileBuffer = bufferGenerator(files);
    const result = await cloudinary.v2.uploader.upload(fileBuffer.content);
    return {
      id: result.public_id,
      url: result.secure_url,
    };
  });
   const uploadedImages = await Promise.all(imageUploadPromises);
   product.images = uploadedImages

await product.save()
res.status(200).json({
  message:"Image updated successfully",
  product,
})
});

export default createProduct;
m