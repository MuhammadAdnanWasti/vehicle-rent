import { pool } from "../../config/db";

const createBooking = async (payload: Record<string, unknown>) => {
    const { customer_id, vehicle_id, rent_start_date, rent_end_date } = payload;

    
    const vehicleResult = await pool.query(
        `SELECT daily_rent_price FROM vehicles WHERE id = $1`,
        [vehicle_id]
    );

    if (vehicleResult.rows.length === 0) {
        throw new Error("Vehicle not found");
    }

    const daily_rent_price = vehicleResult.rows[0].daily_rent_price;

   
    const startDate = new Date(rent_start_date as string);
    const endDate = new Date(rent_end_date as string);
    const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    const total_price = days * daily_rent_price;


    const client = await pool.connect();
    try {
        await client.query('BEGIN');

     
        const bookingResult = await client.query(
            `INSERT INTO bookings (customer_id, vehicle_id, rent_start_date, rent_end_date, total_price, status) 
             VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
            [customer_id, vehicle_id, rent_start_date, rent_end_date, total_price, 'active']
        );

        
        await client.query(
            `UPDATE vehicles SET availability_status = $1 WHERE id = $2`,
            ['booked', vehicle_id]
        );

        await client.query('COMMIT');
        return bookingResult;
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
};

const getBookings = async (userId: number, role: string) => {
    let query: string;
    let params: any[];

    if (role === 'admin') {
        
        query = `
            SELECT 
                b.id, b.customer_id, b.vehicle_id, b.rent_start_date, b.rent_end_date, b.total_price, b.status,
                json_build_object('name', u.name, 'email', u.email) as customer,
                json_build_object('vehicle_name', v.vehicle_name, 'registration_number', v.registration_number) as vehicle
            FROM bookings b
            JOIN users u ON b.customer_id = u.id
            JOIN vehicles v ON b.vehicle_id = v.id
            ORDER BY b.created_at DESC
        `;
        params = [];
    } else {
        
        query = `
            SELECT 
                b.id, b.vehicle_id, b.rent_start_date, b.rent_end_date, b.total_price, b.status,
                json_build_object('vehicle_name', v.vehicle_name, 'registration_number', v.registration_number, 'type', v.type) as vehicle
            FROM bookings b
            JOIN vehicles v ON b.vehicle_id = v.id
            WHERE b.customer_id = $1
            ORDER BY b.created_at DESC
        `;
        params = [userId];
    }

    const result = await pool.query(query, params);
    return result;
};

const updateBooking = async (bookingId: string, status: string, userId: number, role: string) => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        // Check if booking exists and get details
        const bookingCheck = await client.query(
            `SELECT * FROM bookings WHERE id = $1`,
            [bookingId]
        );

        if (bookingCheck.rows.length === 0) {
            throw new Error("Booking not found");
        }

        const booking = bookingCheck.rows[0];

        // Authorization check: customers can only update their own bookings
        if (role !== 'admin' && booking.customer_id !== userId) {
            throw new Error("Unauthorized: You can only update your own bookings");
        }

        // Role-based status update validation
        if (role === 'admin') {
            // Admin can mark as 'returned'
            if (status === 'returned') {
                // Update booking status
                const result = await client.query(
                    `UPDATE bookings SET status = $1 WHERE id = $2 RETURNING *`,
                    [status, bookingId]
                );

                // Update vehicle availability
                await client.query(
                    `UPDATE vehicles SET availability_status = $1 WHERE id = $2`,
                    ['available', booking.vehicle_id]
                );

                await client.query('COMMIT');
                
                // Get vehicle status for response
                const vehicleResult = await pool.query(
                    `SELECT availability_status FROM vehicles WHERE id = $1`,
                    [booking.vehicle_id]
                );

                return {
                    booking: result.rows[0],
                    vehicle: {
                        availability_status: vehicleResult.rows[0].availability_status
                    }
                };
            } else {
                throw new Error("Admin can only mark bookings as 'returned'");
            }
        } else {
            // Customer can only cancel bookings
            if (status === 'cancelled') {
                // Check if booking is active
                if (booking.status !== 'active') {
                    throw new Error("Only active bookings can be cancelled");
                }

                // Update booking status
                const result = await client.query(
                    `UPDATE bookings SET status = $1 WHERE id = $2 RETURNING *`,
                    [status, bookingId]
                );

                // Update vehicle availability back to available
                await client.query(
                    `UPDATE vehicles SET availability_status = $1 WHERE id = $2`,
                    ['available', booking.vehicle_id]
                );

                await client.query('COMMIT');
                return { booking: result.rows[0] };
            } else {
                throw new Error("Customers can only cancel bookings");
            }
        }
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
};


export const bookingsService = {
    createBooking,
    getBookings,
    updateBooking
} 