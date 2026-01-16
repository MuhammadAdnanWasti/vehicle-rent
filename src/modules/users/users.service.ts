import { pool } from "../../config/db";
import bcrypt from 'bcryptjs'
const createUser= async(payload:Record<string,unknown>)=>{
    const {name, email, password, phone , role}=payload
    const emailLower = (email as string).toLowerCase();

    const hasedPass=await bcrypt.hash(password as string, 10)
    const result=await pool.query(
            `INSERT INTO users (name, email, password, phone, role) VALUES ($1, $2, $3, $4, $5) RETURNING *`,
            [name, emailLower, hasedPass, phone, role]
        )
    return result;
}  

const getUsers=async()=>{
    const result = await pool.query(
        `SELECT * FROM users`
    )
    return result;
}

const updateUser=async (id:string, payload:Record<string,unknown>)=>{
    const {name, email, phone , role}=payload
    const emailLower = (email as string).toLowerCase();     
    const result=await pool.query(
        `UPDATE users SET name=$1, email=$2, phone=$3, role=$4 WHERE id=$5 RETURNING *`,
        [name, emailLower, phone, role, id]
    )
    return result;
}

const deleteUser=async (id:string) => {
    // Check for active bookings
    const activeBookings = await pool.query(
        `SELECT COUNT(*) as count FROM bookings WHERE customer_id=$1 AND status='active'`,
        [id]
    )
    
    if (activeBookings.rows[0].count > 0) {
        return { 
            hasActiveBookings: true, 
            message: "Cannot delete user with active bookings",
            rowCount: 0
        };
    }
    
    const request = await pool.query(
        `DELETE FROM users WHERE id=$1 RETURNING *`,
        [id]
    )
    return { 
        hasActiveBookings: false, 
        rowCount: request.rowCount,
        rows: request.rows
    };
}
export const userService={
    createUser,
    getUsers,
    updateUser,
    deleteUser
    
} 



