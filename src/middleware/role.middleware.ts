import { NextFunction, Request, Response } from "express";
import AppError from "../utils/AppError";

type UserRole = "attendee" | "organizer";

export const authorizeRoles = (...allowedRoles: UserRole[]) =>{
    return (
        req: Request,
        res: Response,
        next: NextFunction
    ) =>{
        if(!req.user) {
            return next (
                new AppError(401, "authentication required")
            );
        }

        if(!allowedRoles.includes(req.user.role)) {
            return next(
                new AppError(403, "you do not have permission to perform this action")
            );
        }
        next();
    }
}