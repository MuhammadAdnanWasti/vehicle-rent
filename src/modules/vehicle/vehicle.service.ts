import { pool } from "../../config/db";

const createVehicle= async(payload:Record<string,unknown>)=>{
    const {vehicle_name, type, registration_number, daily_rent_price, availability_status}=payload

    const result=await pool.query(
            `INSERT INTO vehicles (vehicle_name, type, registration_number, daily_rent_price, availability_status) VALUES ($1, $2, $3, $4, $5) RETURNING *`,
            [vehicle_name, type, registration_number, daily_rent_price, availability_status || 'available']
        )
    return result;
}  

const getVehicles= async()=>{
    const result = await pool.query(
        `SELECT * FROM vehicles`
    )
    return result;
}

const getVehicleById= async(id:string)=>{
     const result = await pool.query(
        `SELECT * FROM vehicles WHERE id=$1`,
        [id]
    )
return result
}

const updateVehicle=async (id:string, payload:Record<string,unknown>)=>{
    const {vehicle_name, type, registration_number, daily_rent_price, availability_status}=payload
    const result=await pool.query(
        `UPDATE vehicles SET vehicle_name=$1, type=$2, registration_number=$3, daily_rent_price=$4, availability_status=$5 WHERE id=$6 RETURNING *`,
        [vehicle_name, type, registration_number, daily_rent_price, availability_status, id]
    )
    return result;
}

const deleteVehicle=async (id:string) => {
    // Check for active bookings
    const activeBookings = await pool.query(
        `SELECT COUNT(*) as count FROM bookings WHERE vehicle_id=$1 AND status='active'`,
        [id]
    )
    
    if (activeBookings.rows[0].count > 0) {
        return { 
            hasActiveBookings: true, 
            message: "Cannot delete vehicle with active bookings",
            rowCount: 0
        };
    }
    
    const request = await pool.query(
        `DELETE FROM vehicles WHERE id=$1 RETURNING *`,
        [id]
    )
    return { 
        hasActiveBookings: false, 
        rowCount: request.rowCount,
        rows: request.rows
    };
}


export const vehicleService={
    createVehicle,
    getVehicles,
    getVehicleById,
    updateVehicle,
    deleteVehicle
} 