import { OTP } from "../models/otp.model.js";
import sendOtp from "../utils/sendOtp.js";
import TryCatch from "../utils/TryCatch.js";
import User from "../models/user.model.js";
import jwt from "jsonwebtoken";

export const loginUser = TryCatch(async (req, res, next) => {
  const { email } = req.body;
  const subject = "OTP Verification";
  const otp = Math.floor(100000 + Math.random() * 1000000);
  const prevOtp = await OTP.findOne({ email });

  if (prevOtp) {
    await prevOtp.deleteOne();
  }
  await sendOtp({ email, subject, otp });
  await OTP.create({ email, otp });
  res.json({
    message: "Otp send to your mail",
  });
});

export const verifyUser = TryCatch(async (req, res, next) => {
  const { email, otp } = req.body;
  const haveOtp = await OTP.findOne({
    email,
    otp,
  });
  if (!haveOtp)
    return res.status(400).json({
      message: "Invalid Otp",
    });
  let user = await User.findOne({ email });
  if (user) {
    const token = jwt.sign(
      {
        _id: user._id,
      },
      process.env.JWT_SECRETS,
      {
        expiresIn: "15d",
      },
    );
    await haveOtp.deleteOne();
    res.json({
      message: "user LoggedIn",
      token,
      user,
    });
  } else {
    user = await User.create({
      email,
    });
     await haveOtp.deleteOne();
    res.json({
      message: "user LoggedIn",
      token,
      user,
    });
  }

});



export const getUser = TryCatch(async (req, res) => {
  const user = await User.findById(req.user._id);
res.json(user)

})

