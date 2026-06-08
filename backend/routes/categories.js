import express from "express";
import { getAllCategories, getCategoryProducts } from "../controllers/categoryCtrl.js";

const router = express.Router();

router.get("/", getAllCategories);

router.get("/:id/products", getCategoryProducts);

export default router;
