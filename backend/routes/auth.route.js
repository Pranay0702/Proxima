import {Router} from "express";
import {demoLogin, login, register} from "../controller/auth.controller.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.post("/demo", demoLogin);

export default router;