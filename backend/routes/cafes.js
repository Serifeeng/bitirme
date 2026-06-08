import express from "express";
import { getAllCafes, getCafeById } from "../controllers/cafeCtrl.js";

const router = express.Router();

router.get("/", getAllCafes);

router.get("/:id", getCafeById);

export default router;
