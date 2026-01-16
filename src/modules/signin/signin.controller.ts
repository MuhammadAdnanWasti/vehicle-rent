import { Request, Response } from "express";
import { signinService } from "./signin.service";


const loginUser= async (req:Request, res:Response) => {


    try {
        const result = await signinService.loginUser(req.body.email as string, req.body.password as string)
  if (!result || !result.token || !result.user) {
            return res.status(401).json({
                success: false,
                message: result?.message || "Invalid credentials"
            });
        }
  const { token, user } = result;
       res.status(201).json({
      success: true,
      message: "Login successful",
      data: {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role
        }
      }
    })
      } catch (error: any) {
       res.status(500).json({
      "success": false,
      "message": 'Login failed',
      "error": error.message
    });
      }
  
}

export const signinController={
    loginUser
}