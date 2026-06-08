import express from "express";
import {
  getAllProducts,
  getProductById,
  searchProducts
} from "../controllers/productCtrl.js";

const router = express.Router();

router.get("/search", searchProducts);

router.get("/", getAllProducts);

router.get("/:id", getProductById);

export default router;
