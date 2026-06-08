import express from "express";
import {
  getCommentsByProduct,
  getCommentsByCafe,
  addComment,
  deleteComment
} from "../controllers/commentCtrl.js";
import { auth } from "../middleware/auth.js";

const router = express.Router();

router.get("/:pro_id", getCommentsByProduct);
router.get("/cafe/:cafe_id", getCommentsByCafe);

router.post("/", auth, addComment);

router.delete("/:com_id", auth, deleteComment);

export default router;
