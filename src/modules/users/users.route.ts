import express from "express";
import { userControllers } from "./users.controller";
import auth from "../../middlewares/auth";

const router= express.Router(); 

router.post("/auth/signup", userControllers.createUser);

router.get("/users",auth("admin"), userControllers.getUsers); 

router.put("/users/:userId",auth("admin", "customer"), userControllers.updateUser); 

router.delete("/users/:userId",auth("admin"), userControllers.deleteUser); 

export const userRoutes=router;