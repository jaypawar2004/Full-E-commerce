import express from "express"
import dotenv from"dotenv";
import connectDb from "./utils/db.js";
import  cloudinary  from 'cloudinary'
import productRoute from "./routes/product.route.js";

// const dotenv = require("dotenv").config()
dotenv.config()
cloudinary.v2.config({ 
  cloud_name: process.env.CLOUDINARY_NAME, 
  api_key: process.env.CLOUDINARY_API_KEY, 
  api_secret: process.env.CLOUDINARY_API_SECRET,
});


const app = express();
connectDb();
const port = process.env.PORT

app.use(express.json())

// Users
import userRoutes  from "./routes/user.route.js"
app.use("/api", userRoutes)
app.use("/api", productRoute)


app.listen(port, ()=>{
    console.log(`Server running on ${port}...`)
})