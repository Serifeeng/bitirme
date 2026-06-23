import express from "express";
import {
  addRating,
  getProductRatings,
  updateRating,
  getProductRatingSummary,
  getCafeRatingSummary,
  deleteRating
} from "../controllers/ratingCtrl.js";
import { auth } from "../middleware/auth.js";

const router = express.Router();

router.get("/product/:pro_id/summary", getProductRatingSummary);
router.get("/cafe/:cafe_id/summary", getCafeRatingSummary);

router.get("/:pro_id", getProductRatings);

router.post("/", auth, addRating);

router.put("/", auth, updateRating);

router.delete("/:rate_id", auth, deleteRating);

export default router;
