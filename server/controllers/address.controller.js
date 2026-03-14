import { Address } from "../models/address.model.js";
import TryCatch from "../utils/TryCatch.js";

export const addAddress = TryCatch(async (req, res) => {
  const { address, phone } = req.body;
  await Address.create({
    address,
    phone,
    user: req.user._id,
  });
  res.status(201).json({
    message: "Address added",
  });
});

export const getAllAddress = TryCatch(async (req, res) => {
  const allAddress = await Address.find({
    user: req.user._id,
  });
  res.status(200).json({
    allAddress: allAddress,
    message: "Address fetched successfully",
  });
});

export const getSingleAddress = TryCatch(async (req, res) => {
  const singleAddress = await Address.findById(req.params.id);
  res.status(200).json({
    Address: singleAddress,
    message: "Address fetched successfully",
  });
});

export const deleteAddress = TryCatch(async (req, res) => {
  const address = await Address.findOne({
      _id: req.params.id,
    user: req.user._id,
  });
  await address.deleteOne();
  res.status(200).json({
    Address: address,
    message: "Address deleted successfully",
  });
});
