import express from "express";
import { signinController } from "./signin.controller";
const router= express.Router(); 

router.post("/",signinController.loginUser)

export const signinRoutes=router;