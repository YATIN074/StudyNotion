const RatingAndReview = require("../models/RatingAndReviews");
const Course = require("../models/Course");
const { default: mongoose } = require("mongoose");

exports.createRating = async(req,res)=>{
    try{
        // get user id
        const userId = req.user.id;

        // fetch data from body
        const {rating, review, courseId} = req.body;

        // check if user is enrolled in course or not
        const courseDetails = await Course.findOne({_id:courseId,
                                                    studentEnrolled:{$elemMatch : {$eq : userId}}
                                                    });
        if(!courseDetails){
            return res.status(404).json({
                success:false,
                message:"Student is not enrolled in course"
            })
        }
        // check if user reviewed or not
        const alreadyReviewed = await RatingAndReview.findOne({course:courseId,
                                                                user:userId
                                                                });
        if(alreadyReviewed){
            return res.status(400).json({
                success:false,
                message:"Course is already reviwed by this User"
            })
        }
        // create rating and review
        const ratingAndReview = await RatingAndReview.create({
            rating,
            review,
            course:courseId,
            user:userId
        });
        // update this rating and review
        const updatedCourse = await Course.findByIdAndUpdate({_id:courseId},
                                                            {
                                                                $push:{
                                                                    ratingAndReviews:ratingAndReview.id,
                                                                }
                                                            },
                                                            {new:true}
                                                            );
        // return response
        return res.status(200).json({
            success:true,
            message:"Course rated successfully"
        })
    }
    catch(e){
        res.status(500).json({
            success:false,
            message:e.message
        })
    }
}

exports.getAverageRating = async(req,res)=>{
    try{
        const {courseId} = req.body;

        const courseDetails = await Course.findOne({_id:courseId});

        const result = await RatingAndReview.aggregate([
            {
                $match:{
                    course: new mongoose.Types.ObjectId(courseId),
                },
            },
            {
                $group:{
                    _id:null,
                    averageRating:{$avg:"$rating"}
                }
            }
        ]);
        if(result.length()){
            return res.status(200).json({
                success:true,
                averageRating:result[0].averageRating,
            });
        }

        return res.status(200).json({
            success:true,
            message:"No ratings given till now",
            averageRating:0
        });

    }
    catch(e){
        res.status(500).json({
            success:false,
            message:e.message
        })
    }
}

exports.getAllRating = async (req, res) => {
    try{
            const allReviews = await RatingAndReview.find({})
                                    .sort({rating: "desc"})   //sorted in descending order
                                    .populate({
                                        path:"user",
                                        select:"firstName lastName email image",   //only give these values from populated user model
                                    })
                                    .populate({
                                        path:"course",
                                        select: "courseName",      //only give these values from populated course model
                                    })
                                    .exec();
            return res.status(200).json({
                success:true,
                message:"All reviews fetched successfully",
                data:allReviews,
            });
    }   
    catch(error) {
        console.log(error);
        return res.status(500).json({
            success:false,
            message:error.message,
        })
    } 
}