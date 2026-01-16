import { Request, Response } from "express";
import { bookingsService } from "./bookings.service";
import { pool } from "../../config/db";

const createBooking= async (req:Request, res:Response) => {
  try {
    const request = await bookingsService.createBooking(req.body)
    const booking = request.rows[0]

   
    const vehicleResult = await pool.query(
        `SELECT vehicle_name, daily_rent_price FROM vehicles WHERE id = $1`,
        [booking.vehicle_id]
    );
    const vehicle = vehicleResult.rows[0];

    res.status(201).json({
      "success": true,
      "message": "Booking created successfully",
      "data": {
        "id": booking.id,
        "customer_id": booking.customer_id,
        "vehicle_id": booking.vehicle_id,
        "rent_start_date": booking.rent_start_date,
        "rent_end_date": booking.rent_end_date,
        "total_price": booking.total_price,
        "status": booking.status,
        "vehicle": {
          "vehicle_name": vehicle.vehicle_name,
          "daily_rent_price": vehicle.daily_rent_price
        }
      }
    })
  } catch (error: any) {
    res.status(500).json({
      "success": false,
      "message": "Booking creation failed",
      "errors": error.message
    });
  }
}

const getBookings = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id as number;
    const role = req.user?.role as string;

    if (!userId || !role) {
      return res.status(401).json({
        "success": false,
        "message": "Unauthorized: Missing user information"
      });
    }

    const result = await bookingsService.getBookings(userId, role);

    const message = role === 'admin' 
      ? "Bookings retrieved successfully" 
      : "Your bookings retrieved successfully";

    res.status(200).json({
      "success": true,
      "message": message,
      "data": result.rows
    });
  } catch (error: any) {
    res.status(500).json({
      "success": false,
      "message": "Failed to retrieve bookings",
      "errors": error.message
    });
  }
}

const updateBooking = async (req: Request, res: Response) => {
  try {
    const { bookingId } = req.params;
    const { status } = req.body;
    const userId = req.user?.id as number;
    const role = req.user?.role as string;

    if (!bookingId || typeof bookingId !== 'string') {
      return res.status(400).json({
        "success": false,
        "message": "Invalid booking ID"
      });
    }

    if (!userId || !role) {
      return res.status(401).json({
        "success": false,
        "message": "Unauthorized: Missing user information"
      });
    }

    if (!status) {
      return res.status(400).json({
        "success": false,
        "message": "Status is required"
      });
    }

    const result = await bookingsService.updateBooking(bookingId, status, userId, role);

    let message = "";
    let responseData: any = {
      "id": result.booking.id,
      "customer_id": result.booking.customer_id,
      "vehicle_id": result.booking.vehicle_id,
      "rent_start_date": result.booking.rent_start_date,
      "rent_end_date": result.booking.rent_end_date,
      "total_price": result.booking.total_price,
      "status": result.booking.status
    };

    if (status === 'cancelled') {
      message = "Booking cancelled successfully";
    } else if (status === 'returned') {
      message = "Booking marked as returned. Vehicle is now available";
      responseData.vehicle = {
        "availability_status": result.vehicle?.availability_status
      };
    }

    res.status(200).json({
      "success": true,
      "message": message,
      "data": responseData
    });
  } catch (error: any) {
    const statusCode = error.message.includes("not found") ? 404 : 
                       error.message.includes("Unauthorized") ? 403 : 
                       error.message.includes("can only") ? 403 : 500;
    
    res.status(statusCode).json({
      "success": false,
      "message": error.message
    });
  }
}

export const bookingsControllers={
    createBooking,
    getBookings,
    updateBooking
}