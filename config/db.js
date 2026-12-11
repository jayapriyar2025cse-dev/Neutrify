
const mongoose = require('mongoose');

//connecting to the database
const connectDb = async()=>{
    try{
           let data = await mongoose.connect(process.env.MONGO_URL)
           console.log("Connected To Database")
    }
   catch(err){
    console.log(err , " Failed to connect Mongodb")
    throw err;
   }
}

module.exports = connectDb;
