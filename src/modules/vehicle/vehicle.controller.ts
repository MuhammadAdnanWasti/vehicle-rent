import { Request, Response } from "express"
import { vehicleService } from "./vehicle.service"


const createVehicle= async (req:Request, res:Response) => {
  // const {name}=req.body

  try {
    const request = await vehicleService.createVehicle(req.body)
    const vehicle= request.rows[0]
   res.status(201).json({  "success": true,
  "message": "Vehicle created successfully",
   "data": {
    "id": vehicle.id,
    "vehicle_name": vehicle.vehicle_name,
    "type": vehicle.type,
    "registration_number": vehicle.registration_number,
    "daily_rent_price": vehicle.daily_rent_price,
    "availability_status": vehicle.availability_status
  }})
  } catch (error: any) {
    res.status(500).json({
      "success": false,
      "message": "Registration failed",
      "errors": error.message
    });
  }
 
}

const getVehicles= async (req:Request, res:Response) => {
  

  try {
    const request = await vehicleService.getVehicles()

     if (request.rows.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No vehicles found",
        data: []
      });
    }

 res.status(200).json({
      success: true,
      message: "Vehicles retrieved successfully",
      data: request.rows
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve vehicles",
      error: error.message
    });
  }
 
}

const getVehicleById=async (req:Request, res:Response) => {
  

  try {
    const request = await vehicleService.getVehicleById(req.params.vehicleId as string) 
    if(request.rows.length===0){
        return res.status(404).json({ message: "Vehicle not found"})
    }else{
        res.status(201).json({
  "success": true,
  "message": "Vehicle retrieved successfully",
  "data":request.rows[0]
})  
        
    }

  
  } catch (error: any) {
     res.status(500).json({
      success: false,
      message: "Failed to retrieve vehicle",
      error: error.message
    });
  }
 
}

const updateVehicle= async (req:Request, res:Response) => {
  

  try {
    const request = await vehicleService.updateVehicle(req.params.vehicleId as string, req.body)
    if(request.rows.length===0){
        return res.status(404).json({ message: "Vehicle not found"})
    }else{
        res.status(201).json({
  "success": true,
  "message": "Vehicle updated successfully",
  "data":request.rows[0]
})  
        
    }


  } catch (error: any) {
     res.status(500).json({
      success: false,
      message: "Failed to update vehicle",
      error: error.message
    });
  }
 
}

const deleteVehicle= async (req:Request, res:Response) => {
  

  try {
    const result = await vehicleService.deleteVehicle(req.params.vehicleId as string)
    
    if(result.hasActiveBookings) {
        return res.status(409).json({ 
            success: false,
            message: result.message 
        });
    }
    
    if(result.rowCount===0){
        return res.status(404).json({ message: "Vehicle not found"})
    }else{
        res.status(200).json({
  "success": true,
  "message": "Vehicle deleted successfully"
})  
        
    }

  
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Failed to delete vehicle",
      error: error.message
    });
  }
 
}



export const vehicleControllers={
    createVehicle,
    getVehicles,
    getVehicleById,
    updateVehicle,
    deleteVehicle
}