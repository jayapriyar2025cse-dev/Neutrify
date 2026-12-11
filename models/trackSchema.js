const mongoose = require('mongoose')
let trackSchema  = mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"users",
        required:[true,"Mention the userId"]
    },
    foodId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"foods",
        required:[true,"Mention the foodId"]
    },
    date:{
        type:String,
        default:new Date().toLocaleDateString()
    },
    quantity:{
        type:Number,
        required:[true,"Mention the quantity"]
    }
},{timestamps:true})

let trackModel = mongoose.model("tracks",trackSchema)
module.exports = trackModel
