import { NextFunction, Request, Response } from "express"
import jwt, { JwtPayload } from 'jsonwebtoken';
import config from "../config";

const auth =(...roles:string[])=>{
    return async (req:Request, res:Response, next:NextFunction) => {    
       try {
         const authHeader = req.headers.authorization;
        // console.log(authHeader)
        if (!authHeader) {
            return res.status(401).json({ message: "No token provided" });
        }
        // Extract token from "Bearer <token>"
        const token = authHeader.startsWith('Bearer ') 
            ? authHeader.slice(7) 
            : authHeader;
        
        const decoded= jwt.verify(token, config.jwt_secret as string) as JwtPayload;
        // console.log(decoded)
        req.user= decoded;
        if(roles.length>0 && !roles.includes(decoded.role as string)){
            return res.status(403).json({ message: "Forbidden: You don't have enough permissions"});
        }
next();
       } catch (error:any) {
        res.status(500).json({ message: error.message});
       }
    }
}
export default auth;