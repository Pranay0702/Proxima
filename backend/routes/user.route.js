import { Router } from "express";
import { getUserList, getProfile, getUserById, updateUser } from "../controller/user.controller.js";
import { upload } from "../middleware/upload.middleware.js";
import { authMiddleware }from "../middleware/auth.middleware.js";

const router = Router();
router.get("/list", authMiddleware, getUserList);
router.get("/profile",authMiddleware, getProfile);
router.put("/upprofile", authMiddleware, upload.fields([
    {name:"profileImage", maxCount:1},
    {name:"coverImage", maxCount:1},]), updateUser);
router.get("/:id", authMiddleware, getUserById);

export default router;

