const User = require("../models/User");
const mailSender = require("../utils/mailSender");
const crypto = require("crypto");
const bcrypt = require("bcrypt")
exports.resetPasswordToken = async(req,res)=>{
    try{
        // get email from req body
        const {email,password} = req.body;
        
        // check user for this email,email validation
        const user = await User.findOne({email});
        if(!user){
            return res.status(401).json({
                success:false,
                message:"Your Email is not registered with us"
            })
        }

        // generate token
        const token = crypto.randomUUID();

        // update user by adding token and expiration time
        const updateDetails = await User.findOneAndUpdate(
                                {email:email},
                                {
                                    token:token,
                                    resetPasswordExpires:Date.now() + 5*60*1000
                                },
                                {new:true}
        );

        // create url
        const url = `http://localhost:3000/update-password/${token}`;

        // send mail containing the url
        await mailSender(email,
            "Password Reset Link",
            `Password Reset Link: ${url}`);

        return res.status(200).json({
            success:true,
            message:"Email sent successfuly. Please check email to reset password"
        })
    }
    catch(error){
        console.error(error);
        res.status(500).json({
            success:false,
            message:"Can't reset password , please try again"
        });
    }
}

exports.resetPassword = async(req,res)=>{
    try{
        // fetch data from req body
        const {password,confirmPassword,token} = req.body;

        // validate passwords
        if(password !== confirmPassword){
            return res.status(401).json({
                success:false,
                message:"Please enter same password in both fields"
            });
        }
        // check user details from db using token
        const userDetails = await User.findOne({token:token});
        if(!userDetails){
            return res.status(401).json({
                success:false,
                message:"Token is invalid"
            })
        }
        // check if token is expired
        if(userDetails.resetPasswordExpires < Date.now()){
            return res.status(401).json({
                success:false,
                message:"Token is Expired, please regenerate your token"
            })
        }
        // hash password
        const hashPassword = await bcrypt.hash(password,10);

        // update password in db
        await User.findOneAndUpdate(
            {token:token},
            {password:hashPassword},
            {new:true}
        )

        // return response
        return res.status(200).json(
            {
                success:true,
                message:"Password Reset Successfully"
            }
        )
    }
    catch(e){
        console.error(e);
        res.status(500).json({
            success:false,
            message:"Can't reset password , please try again"
        });
    }
}