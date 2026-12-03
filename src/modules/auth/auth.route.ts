import { Router } from "express";
import { loginController, signupController } from "./auth.controller";

const router = Router();
// signup
router.post("/signup", signupController);
// login
router.post("/login", loginController)

export default router;