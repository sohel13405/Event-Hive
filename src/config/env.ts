import dotenv from "dotenv";

dotenv.config();

const env = {
  port: Number(process.env.PORT) || 5003,
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET as string,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
};

if (!env.databaseUrl) {
  throw new Error("DATABASE_URL is missing");
}

if (!env.jwtSecret) {
  throw new Error("JWT_SECRET is missing");
}

export default env;