const express = require("express");
const app = express();
require("dotenv").config();
const {cloudinaryConnect} = require("./config/cloudinary");
const database = require("./config/database");

const courseRoutes = require("./routes/Course");
const userRoutes = require("./routes/User");
const profileRoutes = require("./routes/Profile");
const contactUsRoute = require("./routes/Contact");
const paymentsRoutes = require("./routes/Payments");

const cookieParser = require("cookie-parser");
const fileUpload = require("express-fileupload");
const cors = require("cors");

const PORT = process.env.PORT||4000;
database.connect();
cloudinaryConnect();

app.use(cors({ origin: 'https://studynotion-web-otv9.onrender.com', credentials: true }));

app.use(fileUpload({
    useTempFiles:true,
    tempFileDir:"/tmp",
}));
app.use(cookieParser());
app.use(express.json());
app.use("/api/v1/course",courseRoutes);
app.use("/api/v1/payment",paymentsRoutes);
app.use("/api/v1/profile",profileRoutes);
app.use("/api/v1/auth",userRoutes);
app.use("/api/v1/reach", contactUsRoute);



app.get("/",async(req,res)=>{
    res.json({
        success:true,
        message:"Your server is up and running ...",
    })
})

app.listen(PORT,()=>{
    console.log(`Server is started at ${PORT}`);
})