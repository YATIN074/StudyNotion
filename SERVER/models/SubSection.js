const mongoose = require("mongoose");

const subSectionSchema = new mongoose.Schema({
    timeDuration:{
        type:String
    },
    title:{
        type:String
    },
    description:{
        type:String
    },
    videoUrl:{
        type:String
    }
})
module.exports = mongoose.model("SubSection",subSectionSchema);