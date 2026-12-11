const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userSchema')


const Register = async(req,res)=>{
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
}

const Login = async(req,res)=>{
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
}

const GetProfile = async (req, res) => {
    try {
        const user = await userModel.findById(req.user.id).select('-password');
        if (!user) {
            return res.status(404).send({ message: "User not found" });
        }
        return res.status(200).send(user);
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: "Failed to load profile" });
    }
};

const UpdateProfile = async (req, res) => {
    try {
        const body = req.body || {};
        const updates = {};

        if (body.role !== undefined || body.password !== undefined || body.email !== undefined) {
            return res.status(400).send({
                message: "Role, email, and password cannot be modified through profile update"
            });
        }

        if (body.name !== undefined) {
            if (typeof body.name !== 'string') {
                return res.status(400).send({ message: "Name must be a valid string" });
            }
            const trimmedName = body.name.trim();
            if (trimmedName.length < 3 || trimmedName.length > 20) {
                return res.status(400).send({ message: "Name must be between 3 and 20 characters" });
            }
            updates.name = trimmedName;
        }

        if (body.age !== undefined) {
            const ageNum = Number(body.age);
            if (!Number.isFinite(ageNum) || ageNum < 16) {
                return res.status(400).send({ message: "Age must be at least 16 years old" });
            }
            updates.age = ageNum;
        }

        if (body.height !== undefined) {
            const heightNum = Number(body.height);
            if (!Number.isFinite(heightNum) || heightNum <= 0) {
                return res.status(400).send({ message: "Height must be a positive number" });
            }
            updates.height = heightNum;
        }

        if (body.weight !== undefined) {
            const weightNum = Number(body.weight);
            if (!Number.isFinite(weightNum) || weightNum <= 0) {
                return res.status(400).send({ message: "Weight must be a positive number" });
            }
            updates.weight = weightNum;
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).send({
                message: "Provide at least one editable field: name, age, height, or weight"
            });
        }

        const updatedUser = await userModel
            .findByIdAndUpdate(
                req.user.id,
                { $set: updates },
                { new: true, runValidators: true }
            )
            .select('-password');

        if (!updatedUser) {
            return res.status(404).send({ message: "User not found" });
        }

        return res.status(200).send({
            message: "Profile updated successfully",
            user: updatedUser
        });
    } catch (err) {
        if (err && err.name === 'ValidationError') {
            const firstErr = Object.values(err.errors)[0];
            return res.status(400).send({
                message: firstErr ? firstErr.message : "Invalid profile data"
            });
        }
        console.log(err);
        return res.status(500).send({ message: "Failed to update profile" });
    }
};

const GetAllUsers = async (req, res) => {
    try {
        const users = await userModel
            .find()
            .select('name email role createdAt')
            .sort({ createdAt: -1 });
        return res.status(200).send(users);
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: "Failed to load users" });
    }
};

module.exports = {Login,Register,GetProfile,UpdateProfile,GetAllUsers};