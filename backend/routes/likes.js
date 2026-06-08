import express from "express";
import {
  addLike,
  removeLike,
  getLikesByProduct,
  getUserLikedProducts
} from "../controllers/likeCtrl.js";
import { auth } from "../middleware/auth.js";

const router = express.Router();

router.get("/product/:pro_id", getLikesByProduct);

router.get("/user", auth, getUserLikedProducts);

router.post("/", auth, addLike);

router.delete("/", auth, removeLike);

export default router;
