import express from "express";
import {
  getCommentsByProduct,
  getCommentsByCafe,
  addComment,
  deleteComment
} from "../controllers/commentCtrl.js";
import { auth } from "../middleware/auth.js";

const router = express.Router();

// Spesifik route'lar önce gelmelİ - /cafe/:cafe_id, /:pro_id'den önce tanımlanmalı
// Aksi hâlde "cafe" kelimesi pro_id olarak parse edilir ve çakışma yaşanır
router.get("/cafe/:cafe_id", getCommentsByCafe);
router.get("/:pro_id", getCommentsByProduct);

router.post("/", auth, addComment);

router.delete("/:com_id", auth, deleteComment);

export default router;
