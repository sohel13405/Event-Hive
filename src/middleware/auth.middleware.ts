import { NextFunction, Request, Response } from "express";
import AppError from "../utils/AppError";
import env from "../config/env";
import  jwt  from "jsonwebtoken";

type JwtPayload = {
    id: number,
    role: "attendee" | "organizer";
}

export const authMiddleware = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        // get authorization header
        const authHeader = req.headers.authorization;

        if(!authHeader) {
            throw new AppError(401, "authentication token is required")
        }
        // extract token from authorization header
        const [scheme, token] = authHeader.trim().split(/\s+/, 2);

        if(scheme?.toLowerCase() !== "bearer" || !token) {
            throw new AppError(401, "authentication token is required")
        }
        // verify jwt token
          const decoded = jwt.verify(token, env.jwtSecret)

          if(
            typeof decoded === "string" || typeof decoded.id !== "number" 
            || !["attendee", "organizer"].includes(decoded.role as string)
           ) {
            throw new AppError(401, "invalid authentication token")
          }
          const user = decoded as JwtPayload;

          req.user = user;

          next()

    
    } catch(error){
        if (error instanceof jwt.JsonWebTokenError) {
            return next(
                new AppError(401, "invalid or expired authentication token")
            );
        }
        next(error)
    }
}
