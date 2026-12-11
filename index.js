const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const helmet = require('helmet')
const limiter = require('express-rate-limit')
const cors = require('cors')
const userModel = require('./models/userSchema')
const foodModel = require('./models/foodSchema')
const trackModel = require('./models/trackSchema')
require('dotenv').config();  //config() to configure all the data available in env file


// creating a server
const app = express();
app.use(express.json()) // built in  middleware provided by express itself
app.use(helmet())
app.use(cors())

const rateLimit = limiter.rateLimit({
    windowMs:5*60*1000,
    limit:5,
    message:"Please try after 5 mins"
})
app.use("/login",rateLimit)
app.use("/register",rateLimit)


//middleware
function middleware(req,res,next){
   let auth = req.headers.authorization;
    if(!auth){
        res.status(401).send({"message":"Unauthorized user"})
    }
    else{
        let token = auth.split(" ")[1]
       if(!token){
        res.status(401).send({"message":"Unauthorized User"})
       }
       else{
        jwt.verify(token,process.env.secret_Key,(err,success)=>{
            if(success){
                req.user = success;
                console.log(success)
                next()
            }
            else{
                res.status(401).send({"message":"Invalid token "})
            }
        })
       }
    }
}

//auth middleware
function Authmiddleware(req,res,next){
      if(req.user.role !="admin"){
        res.status(401).send("Only Admins Are Allowed")
      }
      else{
        next()
         console.log(req.user.role)
      }
}
// Register endpoint
app.post("/register",rateLimit, async(req,res)=>{
    let userCred = req.body;
    try{
       bcrypt.hash(userCred.password,10,async(err,hashPassword)=>{
        if(hashPassword){
            userCred.password = hashPassword;
            let data = await userModel.create(userCred)
            res.status(201).send({message:"User registered successfully"})
        }
       })
    }
    catch(err){
        console.log(err)
    }
})
//await definition - A keyword in JavaScript used to wait for a Promise to resolve then return the result.
//  It can only be used inside an async function. When the await keyword is used, the execution of the async function is paused until the Promise is resolved or rejected.
//  Once the Promise is resolved, the value is returned and assigned to a variable, allowing for easier handling of asynchronous operations without using callbacks or chaining .then() methods.
 
 //login endpoint
app.post("/login",async(req,res)=>{
    let userCred = req.body;
    try{
        let data = await userModel.findOne({email:userCred.email})
      if(data){
        bcrypt.compare(userCred.password,data.password,(err,success)=>{
            if(success){
               jwt.sign({id:data._id,role:data.role,email:data.email},process.env.secret_Key,(err,token)=>{
                if(token){
                    res.send({"message":"User login success",
                        "Token":token})
                }
                else{
                    res.send({"message":"Token generation failed"})
                }
               })
            }

            else{
                res.send({"message":"Incorrect password"})
            }
        })
    }
    else{
        res.send({"message":"User not found"})
    }
}
    catch(err){
        console.log(err)
    }
})

//add foods by admin
app.post("/addNewfood",middleware,Authmiddleware,async(req,res)=>{
     let addDish = req.body;
     try{
        let data = await foodModel.create(addDish)
        res.status(201).send({"message":"New food added successfully"})
     }
     catch(err){
    res.status(500).send({"message":"Server failed to load"})
    console.log(err)
   }
})

//Foods endpoint
app.get("/foods",middleware,async(req,res)=>{
   try{
    let data = await foodModel.find()
    res.send(data)
   }
   catch(err){
    console.log(err)
   }
})

//searching a specific food  item
app.get("/foods/:name",middleware,async(req,res)=>{
   let item =  req.params.name
   try{
     let data = await foodModel.find({name:{$regex:item,$options:'i'}})  //option is responsible to ignore case sensitivity
     if(data){
     res.status(200).send(data)
     }
     else{
        res.status(404).send({"message":"Food item not found"})
     }
   }
   catch(err){
    res.status(500).send({"message":"Server failed to load"})
    console.log(err)
   }

})


//user adding food to track
app.post("/addFoodToTrack",middleware,async(req,res)=>{
    let userData =  req.body;
    try{
             let data = await trackModel.create(userData)
             res.status(201).send({"message":"Food item added to the track successfully"})
    }
    catch(err){
    res.status(500).send({"message":"Server failed to load"})
    console.log(err)
   }
})

//track a data using id
app.get("/mytrack/:id",middleware,async(req,res)=>{
   let id = req.params.id;
   try{
     let data = await trackModel.find({userId:id})
     res.status(200).send(data)
   }
   catch(err){
    res.status(500).send({"message":"Server failed to load"})
    console.log(err)
   }
})

//track a data using date
app.get("/mytrack/:id/:date",middleware,async(req,res)=>{
    let id = req.params.id;
   let userdate = new Date(req.params.date)
   let stringDate = userdate.getDate()+"/"+(userdate.getMonth()+1)+"/"+userdate.getFullYear()
   try{
    let data = await trackModel.find({userId:id,date:stringDate}).populate('userId').populate('foodId')
    res.status(200).send(data) 
   }
   catch(err){
    res.status(500).send({"message":"Server failed to load"})
    console.log(err)
   }
})

//users endpoint
app.get("/users",middleware,Authmiddleware,async(req,res)=>{
   try{
    let data = await userModel.find()
    res.status(200).send(data)
   } catch(err){
    res.status(500).send({"message":"Server failed to load"})
    console.log(err)
   }

})



app.get("/profile", middleware, async (req, res) => {
    try {
        let data = await userModel.findById(req.user.id)
            .select("-password");

        if (!data) {
            return res.status(404).send({
                message: "User not found"
            });
        }

        res.status(200).send(data);
    }
    catch (error) {
        res.status(500).send({
            message: "Internal server error"
        });
    }
});

//connecting to the database
mongoose.connect(process.env.MONGO_URL)
.then(()=>console.log("Connected to the database"))
.catch((err)=>console.log(err));


//assigning the port number
app.listen(process.env.port,()=>{
    console.log("Server is running on port 3000");
})