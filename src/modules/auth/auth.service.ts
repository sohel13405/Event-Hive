import env from "../../config/env";
import jwt from "jsonwebtoken"
import AppError from "../../utils/AppError";
import { findUserByEmail, createUser } from "./auth.repository";
import bcrypt from "bcrypt"



export type SignupData = {
  name: string;
  email: string;
  password: string;
  role?: "attendee" | "organizer";
};

export type loginData = {
    email: string,
    password : string
}

export const signupService = async (userData: SignupData) =>{

    const name = userData.name.trim();
    const email = userData.email.trim().toLowerCase();
    const password = userData.password;
    const role = userData.role || "attendee";

    const existingUser = await findUserByEmail(email);

    if (existingUser) {
       throw new AppError(409, "email already registered")
    }

    // hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // create user
    try {
        const newUser = await createUser(
            name,
            email,
            hashedPassword,
            role
        );
        
        return newUser;

    } catch (error) {
        if(
            typeof error === "object" && error !== null && "code" in error && 
            error.code === "23505"
        ) {
            throw new AppError(409, "email already registered")
        }
        throw error;
    }

}


export const loginService = async(userData:loginData) =>{

    const email = userData.email.trim().toLowerCase();
    const password = userData.password;

    // find user by email
    const user= await findUserByEmail(email);

    if(!user) {
        throw new AppError(401, "invalid email or password")
    }

    // compare password
    const isPasswordMatched = await bcrypt.compare(
        password,
        user.password
    );

    if (!isPasswordMatched) {
        throw new AppError(401, "invalid email or password")
    }

    // generate jwt token
    const token = generateToken({
        id: user.id,
        role: user.role,
    }) ;

    return {
        token,
        user:{
            id: user.id,
            name:user.name,
            email: user.email,
            role: user.role,
        },
    };

    
};

const generateToken = (user: {id: number; role: "attendee" | "organizer"}) =>{
    return jwt.sign(
        {
            id:user.id,
            role:user.role,
        },
        env.jwtSecret,
        {
            expiresIn: env.jwtExpiresIn as jwt.SignOptions["expiresIn"]
        }
    )
}

