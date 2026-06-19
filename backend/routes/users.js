import express from "express";
import { getUsers, deleteUser, registerUser, loginUser, getUserProfile } from "../controllers/userCtrl.js";
import { auth} from "../middleware/auth.js";

const router= express.Router();

router.get("/", getUsers);
router.delete("/:id",deleteUser);
router.post("/register",registerUser);
router.post("/login",loginUser);
router.get("/profile", auth, getUserProfile);

export default router;