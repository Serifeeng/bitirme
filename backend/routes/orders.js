import express from "express";
import { createOrder, getOrdersByUser } from "../controllers/orderCtrl.js";
import { auth } from "../middleware/auth.js";

const router = express.Router();

router.post("/", auth, createOrder);
router.get("/", auth, getOrdersByUser);

export default router;
