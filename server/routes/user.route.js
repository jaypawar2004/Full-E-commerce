import express from "express";
import { getUser, loginUser, verifyUser } from "../controllers/user.controller.js";
import { isAuth } from "../middlewares/isAuth.js";

const router = express.Router();

router.post('/user/login', loginUser)
router.post('/user/verify', verifyUser)
router.get('/user/me', isAuth, getUser)
export default router;