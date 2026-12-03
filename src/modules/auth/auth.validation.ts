import { z} from "zod"

export const signupValidationSchema = z.object({

  name:z.string().trim().min(1, "Name is required"),

  email:z.string().trim().email("invalid email address"),

  password:z.string().min(6, "password must be at least 6 characters"),

  role:z.enum(["attendee" , "organizer"]).optional().default("attendee"),

})


export const loginVaidationSchema = z.object({

    email: z.string().trim().email("Invalid email address"),

    password: z.string().min(1, "password is required"),
});