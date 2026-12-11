const mongoose = require('mongoose');
let userSchema = mongoose.Schema({
    name:{
        type:String,
        required:[true,"Please enter name"],
        minlength:[3,"Minimum 3 characters required"],
        maxlength:[20,"Maximum length 20 required"]
    },
    age:{
        type:Number,
        required:[true,"Age is required"],
        min:[16,"Age should be atleast 16 yrs old "]
    },
    email:{
        type:String,
        unique:[true," Email aldready registered"],
        required:[true," Kindly Pass  Email"]
    },
    password:{
        type:String,
        required:[true,"Password is required"],
        minlength:[8,"Minimum 8 characters required"]
    },
    height:{
        type:Number,
        required:[true,"Please enter your heigth "]
    },
    weight:{
        type:Number,
        required:[true,"Please enter your weight "]
    },
    role:{
        type:String,
        required:[true,"Role field is required"],
        enum:["User","admin"]
    }
},{timestamps:true})

let userModel = mongoose.model("users",userSchema);

module.exports = userModel;