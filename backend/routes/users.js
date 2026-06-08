import express from "express";
import { getUsers, deleteUser, registerUser, loginUser } from "../controllers/userCtrl.js";
import { auth} from "../middleware/auth.js";

const router= express.Router();

router.get("/", getUsers);
router.delete("/:id",deleteUser);
router.post("/register",registerUser);
router.post("/login",loginUser);
router.get("/profile", auth, (req, res) => {
  res.json({
    message: "Token dogrulandi",
    user: req.user
  });
});

export default router;