import { NextFunction, Request, Response } from "express"

import { loginService, signupService } from "./auth.service"
import { loginVaidationSchema, signupValidationSchema } from "./auth.validation";

export const signupController = async (
    req: Request,
    res: Response,
    next: NextFunction
) =>{
    try {
        const  validatedData = signupValidationSchema.parse(req.body)

        const result = await signupService(validatedData);

        res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: result,
        });
    } catch (error) {
        next(error)
        
    }
};



export const loginController = async (
    req:Request,
    res:Response,
    next: NextFunction
) =>{
    try {
        // validate request body
        const validateData = loginVaidationSchema.parse(req.body);

        // login service
        const result = await loginService(validateData);

        // send response
        res.status(200).json({
            success:true,
            message: "login succesfull",
            data: result,
        })
    } catch (error) {
        next(error);
    }
}