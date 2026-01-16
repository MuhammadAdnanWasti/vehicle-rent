import { Request, Response } from "express"
import { userService } from "./users.service"

const createUser= async (req:Request, res:Response) => {
  // const {name}=req.body

  try {
    const request = await userService.createUser(req.body)
    const user= request.rows[0]
   res.status(201).json({  "success": true,
  "message": "User registered successfully",
   "data": {
    "id": user.id,
    "name": user.name,
    "email": user.email,
    "phone": user.phone,
    "role": user.role
  }})
  } catch (error: any) {
    res.status(500).json({
      "success": false,
      "message": "Registration failed",
      "errors": error.message
    });
  }
 
}

const getUsers= async (req:Request, res:Response) => {
  

  try {
    const request = await userService.getUsers()

   res.status(201).json({
  "success": true,
  "message": "Users retrieved successfully",
  "data": request.rows
})
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve users",
      error: error.message
    });
  }
 
}

const updateUser= async (req:Request, res:Response) => {
  
  try {
    const userId = req.params.userId as string;
    const requestingUser = req.user;

    // Check authorization: Admin can update anyone, Customer can update only themselves
    if (requestingUser?.role !== 'admin' && requestingUser?.id !== parseInt(userId)) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: You can only update your own profile"
      });
    }

    const request = await userService.updateUser(userId, req.body)
    if(request.rows.length===0){
        return res.status(404).json({ message: "User not found"})
    }else{
        res.status(200).json({
  "success": true,
  "message": "User updated successfully",
  "data":request.rows[0]
})  
        
    }


  } catch (error: any) {
     res.status(500).json({
      success: false,
      message: "Failed to update user",
      error: error.message
    });
  }
 
}

const deleteUser= async (req:Request, res:Response) => {
  

  try {
    const result = await userService.deleteUser(req.params.userId as string)
    
    if(result.hasActiveBookings) {
        return res.status(409).json({ 
            success: false,
            message: result.message 
        });
    }
    
    if(result.rowCount===0){
        return res.status(404).json({ message: "User not found"})
    }else{
        res.status(200).json({
  "success": true,
  "message": "User deleted successfully"
})  
        
    }

  
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Failed to delete user",
      error: error.message
    });
  }
 
}
export const userControllers={
    createUser,
    getUsers,
    updateUser,
    deleteUser
}