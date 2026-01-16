import express, { Request, Response } from 'express'
import { Pool} from 'pg'
import initDB from './config/db'
import { userRoutes } from './modules/users/users.route'
import { sign } from 'jsonwebtoken'
import { signinRoutes } from './modules/signin/signin.route'
import { vehicleRoutes } from './modules/vehicle/vehicle.route'
import { bookingsRoutes } from './modules/bookings/bookings.route'

const app = express()





app.use(express.json())
// app.use(express.urlencoded())

initDB()    



app.get('/', (req:Request, res:Response) => {
  res.send('Hello World! 9')
})
// sign up crud

app.use("/api/v1",userRoutes)

// sign in crud
app.use("/api/v1/auth/signin",signinRoutes)

// vehicle crud
app.use("/api/v1/vehicles",vehicleRoutes)

// bookings crud

app.use("/api/v1/bookings",bookingsRoutes)

  
app.use((req:Request,res:Response)=>{
    res.status(404).json({message:"Route Not Found"})
}
)


export default app