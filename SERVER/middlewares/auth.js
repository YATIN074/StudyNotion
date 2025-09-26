const jwt = require("jsonwebtoken");
require("dotenv").config();

exports.auth = async (req,res,next)=>{
    try{
        const token = req.body?.token || req.cookies?.token || req.header("Authorization").replace("Bearer ","");
        
        if(!token){
            return res.status(400).json({
                success:false,
                message:"token is missing"
            })
        }

        try{
            const decode = jwt.verify(token,process.env.JWT_SECRET);
            console.log(decode);
            req.user = decode;
        }
        catch(e){
            console.log(e);
            return res.status(401).json({
                success:false,
                message:"invalid token"
            })
        }
        next();

    }
    catch(e){
        console.log(e);
        return res.status(401).json({
            success:false,
            message:"something went wrong while verifying the token"
        })
    }
}

exports.isStudent = (req,res,next)=>{
    try{
        if(req.user.accountType !== "Student"){
            return res.status(401).json({
                success:false,
                message:"This is protected route for Students only"
            })
        }
        next();
    } catch(e){
        return res.status(500).json({
            success:false,
            message:"User role cannot be verified,please try again"
        })
    }
}

exports.isInstructor = (req,res,next)=>{
    try{
        if(req.user.accountType !== "Instructor"){
            return res.status(401).json({
                success:false,
                message:"This is protected route for Instructor only"
            })
        } 
        next();
    } catch(e){
        return res.status(500).json({
            success:false,
            message:"User role cannot be verified,please try again"
        })
    }
}

exports.isAdmin = (req,res,next)=>{
    try{
        if(req.user.accountType !== "Admin"){
            console.log(req.user.accountType);
            return res.status(401).json({
                success:false,
                message:"This is protected route for Admin only"
            })
        } 
        next();
    } catch(e){
        return res.status(500).json({
            success:false,
            message:"User role cannot be verified,please try again"
        })
    }
}
