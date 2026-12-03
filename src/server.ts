import app from "./app";
import pool from "./config/db"
import env from "./config/env";

const startServer = async () =>{
    try {
        // test database connection
       await pool.query("SELECT NOW()");
       
       console.log("Database connected successfully")

    //    start express server
    app.listen(env.port, () =>{
        console.log(`EventHive server running on port ${env.port}`)
    })
    } catch (error) {
        console.log("Failed to start server:", error);
    }
}

startServer()